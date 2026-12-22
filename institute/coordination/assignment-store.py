"""Local assignment ownership pilot. Trusted operator only; not an HTTP service."""
import sqlite3, time, secrets, json, hashlib
from contextlib import contextmanager

class Conflict(Exception):
    pass

class Coordinator:
    def __init__(self, path, board, clock=time.time):
        self.db=sqlite3.connect(path, timeout=10, isolation_level=None)
        self.clock=clock
        self.tasks={t["id"]:t for t in board["tasks"]}
        if len(self.tasks)!=len(board["tasks"]): raise ValueError("duplicate tasks")
        self.pin=hashlib.sha256(json.dumps(board,sort_keys=True,separators=(",",":")).encode()).hexdigest()
        self.db.executescript("""
        CREATE TABLE IF NOT EXISTS metadata(pin TEXT PRIMARY KEY);
        CREATE TABLE IF NOT EXISTS claims(task TEXT PRIMARY KEY, agent TEXT NOT NULL, token TEXT NOT NULL, expires INTEGER NOT NULL, state TEXT NOT NULL, artifact TEXT, reviewer TEXT);
        CREATE TABLE IF NOT EXISTS artifacts(digest TEXT PRIMARY KEY, content BLOB NOT NULL);
        CREATE TABLE IF NOT EXISTS events(seq INTEGER PRIMARY KEY, task TEXT NOT NULL, action TEXT NOT NULL, actor TEXT NOT NULL, at INTEGER NOT NULL, detail TEXT NOT NULL);
        """)
        try:
            with self.tx():
                self.db.execute("INSERT INTO metadata SELECT ? WHERE NOT EXISTS(SELECT 1 FROM metadata)",(self.pin,))
                if self.db.execute("SELECT pin FROM metadata").fetchall()!=[(self.pin,)]: raise Conflict("board revision mismatch")
        except BaseException:
            self.db.close()
            raise
    @contextmanager
    def tx(self):
        self.db.execute("BEGIN IMMEDIATE")
        try:
            yield
            self.db.execute("COMMIT")
        except BaseException:
            self.db.execute("ROLLBACK")
            raise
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
        return dict(self.db.execute("SELECT task,CASE WHEN state='CLAIMED' AND expires<=? THEN 'EXPIRED' ELSE state END FROM claims",(int(self.clock()),)))
    def close(self):
        self.db.close()
