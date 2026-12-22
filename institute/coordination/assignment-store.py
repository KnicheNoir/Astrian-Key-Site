"""Local assignment ownership pilot. Trusted operator only; not an HTTP service."""
import sqlite3, time, secrets, json, hashlib
from contextlib import contextmanager

class Conflict(Exception):
    pass

class Coordinator:
    def __init__(self, path, board, clock=time.time):
        self.db=sqlite3.connect(path, timeout=10, isolation_level=None)
        self.clock=clock
        self.board=json.loads(json.dumps(board))
        self.tasks={t["id"]:t for t in self.board["tasks"]}
        if len(self.tasks)!=len(board["tasks"]): raise ValueError("duplicate tasks")
        self.pin=hashlib.sha256(json.dumps(board,sort_keys=True,separators=(",",":")).encode()).hexdigest()
        self.db.executescript("""
        CREATE TABLE IF NOT EXISTS metadata(pin TEXT PRIMARY KEY);
        CREATE TABLE IF NOT EXISTS board_revisions(pin TEXT PRIMARY KEY, prior TEXT, board TEXT NOT NULL, admission TEXT);
        CREATE TABLE IF NOT EXISTS claims(task TEXT PRIMARY KEY, agent TEXT NOT NULL, token TEXT NOT NULL, expires INTEGER NOT NULL, state TEXT NOT NULL, artifact TEXT, reviewer TEXT);
        CREATE TABLE IF NOT EXISTS artifacts(digest TEXT PRIMARY KEY, content BLOB NOT NULL);
        CREATE TABLE IF NOT EXISTS events(seq INTEGER PRIMARY KEY, task TEXT NOT NULL, action TEXT NOT NULL, actor TEXT NOT NULL, at INTEGER NOT NULL, detail TEXT NOT NULL);
        """)
        try:
            with self.tx(check_pin=False):
                self.db.execute("INSERT INTO metadata SELECT ? WHERE NOT EXISTS(SELECT 1 FROM metadata)",(self.pin,))
                if self.db.execute("SELECT pin FROM metadata").fetchall()!=[(self.pin,)]: raise Conflict("board revision mismatch")
                self.db.execute("INSERT OR IGNORE INTO board_revisions VALUES(?,?,?,?)",(self.pin,None,json.dumps(self.board,sort_keys=True),None))
        except BaseException:
            self.db.close()
            raise
    @contextmanager
    def tx(self,check_pin=True):
        self.db.execute("BEGIN IMMEDIATE")
        try:
            if check_pin and self.db.execute("SELECT pin FROM metadata").fetchall()!=[(self.pin,)]: raise Conflict("stale coordinator revision")
            yield
            self.db.execute("COMMIT")
        except BaseException:
            self.db.execute("ROLLBACK")
            raise
    def migrate(self,next_board,expected_pin,admission,operator):
        """Trusted operator only. Authenticate review and parent evidence externally."""
        import re
        if expected_pin!=self.pin: raise Conflict("wrong base revision")
        next_board=json.loads(json.dumps(next_board))
        old,new=self.board["tasks"],next_board["tasks"]
        if len(new)!=len(old)+1 or len(new)>500 or new[:-1]!=old or {k:v for k,v in next_board.items() if k!="tasks"}!={k:v for k,v in self.board.items() if k!="tasks"}: raise Conflict("append-only migration required")
        t=new[-1]
        fingerprint=admission["fingerprint"]
        parent=admission["parentTask"]
        review,proposal=admission["review"],admission["proposal"]
        if not re.fullmatch(r"[a-f0-9]{64}",fingerprint) or t["id"]!="reflection-"+fingerprint[:40] or t["id"] in self.tasks or admission["task"]!=t["id"] or parent not in self.tasks or t["dependsOn"]!=[parent] or t["lab"]!=self.tasks[parent]["lab"]: raise Conflict("admission mismatch")
        if t["status"]!="PROPOSED" or t["authority"]!="read-only-or-isolated-branch" or t["budget"]!={"paidCompute":False,"productionWrites":False} or t["outputs"]!=[t["id"]+"-receipt"] or any(o in prior["outputs"] for prior in old for o in t["outputs"]): raise Conflict("task policy mismatch")
        if t["title"]!=proposal["question"] or t["objective"]!=proposal["uncertainty"]+" Changed condition: "+proposal["changedCondition"] or t["acceptance"]!=proposal["acceptance"]: raise Conflict("task differs from proposal")
        if proposal["test"]["fingerprint"]!=fingerprint or review["fingerprint"]!=fingerprint or review["parentFinish"]!=proposal["parent"]["finishHash"] or review["status"]!="APPROVED_FOR_PLANNING" or not review["author"] or not review["reviewer"] or review["author"]==review["reviewer"]: raise Conflict("review mismatch")
        if not isinstance(operator,str) or not operator.strip() or len(operator)>100: raise ValueError("operator")
        next_pin=hashlib.sha256(json.dumps(next_board,sort_keys=True,separators=(",",":")).encode()).hexdigest()
        with self.tx():
            self.db.execute("INSERT INTO board_revisions VALUES(?,?,?,?)",(next_pin,self.pin,json.dumps(next_board,sort_keys=True),json.dumps(admission,sort_keys=True)))
            self.db.execute("UPDATE metadata SET pin=? WHERE pin=?",(next_pin,self.pin))
            admission_hash=hashlib.sha256(json.dumps(admission,sort_keys=True,separators=(",",":")).encode()).hexdigest()
            self.event(t["id"],"BOARD_MIGRATED",operator,next_pin+":"+admission_hash)
        self.pin=next_pin
        self.board=next_board
        self.tasks={t["id"]:t for t in new}
        return next_pin
    def event(self,task,action,actor,detail=""):
        self.db.execute("INSERT INTO events(task,action,actor,at,detail) VALUES(?,?,?,?,?)",(task,action,actor,int(self.clock()),detail))
    def row(self,task):
        return self.db.execute("SELECT agent,token,expires,state,artifact,reviewer FROM claims WHERE task=?",(task,)).fetchone()
    def claim(self,task,agent,ttl=900):
        if task not in self.tasks or not isinstance(agent,str) or not agent.strip() or len(agent)>100 or type(ttl) is not int or not 1<=ttl<=3600: raise ValueError("invalid claim")
        with self.tx():
            now=int(self.clock())
            for dep in self.tasks[task]["dependsOn"]:
                r=self.row(dep)
                if not r or r[3]!="ACCEPTED": raise Conflict("dependency not accepted")
            old=self.row(task)
            if old and (old[3] in ("SUBMITTED","ACCEPTED") or old[3]=="CLAIMED" and old[2]>now): raise Conflict("assignment unavailable")
            token=secrets.token_hex(32)
            self.db.execute("INSERT OR REPLACE INTO claims VALUES(?,?,?,?,?,?,?)",(task,agent,token,now+ttl,"CLAIMED",None,None))
            self.event(task,"CLAIMED",agent,str(now+ttl))
            return token
    def submit(self,task,agent,token,artifact):
        if not isinstance(artifact,bytes) or not artifact or len(artifact)>1048576: raise ValueError("artifact size")
        digest=hashlib.sha256(artifact).hexdigest()
        with self.tx():
            r=self.row(task)
            if not r or r[:2]!=(agent,token) or r[3]!="CLAIMED" or r[2]<=int(self.clock()): raise Conflict("invalid or expired claim")
            self.db.execute("INSERT OR IGNORE INTO artifacts VALUES(?,?)",(digest,artifact))
            if self.artifact_bytes(digest)!=artifact: raise Conflict("artifact collision or corruption")
            self.db.execute("UPDATE claims SET state='SUBMITTED',artifact=? WHERE task=?",(digest,task))
            self.event(task,"SUBMITTED",agent,digest)
        return digest
    def review(self,task,reviewer,artifact,accept,reason):
        # Trusted caller must authenticate reviewer and evaluate acceptance criteria.
        # Hash equality only proves the reviewed bytes match the submitted bytes.
        if not isinstance(reviewer,str) or not reviewer.strip() or len(reviewer)>100 or not isinstance(artifact,bytes) or not artifact or len(artifact)>1048576 or type(accept) is not bool or not isinstance(reason,str) or not reason.strip() or len(reason)>2000: raise ValueError("invalid review")
        digest=hashlib.sha256(artifact).hexdigest()
        with self.tx():
            r=self.row(task)
            if not r or r[3]!="SUBMITTED" or r[0]==reviewer or r[4]!=digest: raise Conflict("review mismatch")
            if self.artifact_bytes(digest)!=artifact: raise Conflict("artifact mismatch")
            state="ACCEPTED" if accept else "REJECTED"
            self.db.execute("UPDATE claims SET state=?,reviewer=? WHERE task=?",(state,reviewer,task))
            self.event(task,state,reviewer,reason)
        return state
    def artifact_bytes(self,digest):
        row=self.db.execute("SELECT content FROM artifacts WHERE digest=?",(digest,)).fetchone()
        if not row or hashlib.sha256(row[0]).hexdigest()!=digest: raise Conflict("missing or corrupted artifact")
        return row[0]
    def status(self):
        with self.tx():
            return dict(self.db.execute("SELECT task,CASE WHEN state='CLAIMED' AND expires<=? THEN 'EXPIRED' ELSE state END FROM claims",(int(self.clock()),)))
    def close(self):
        self.db.close()
