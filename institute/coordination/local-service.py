"""Local service composition. Host controls credentials, capability receipts and database.
No HTTP listener, no public access, no command execution. One connection per request.
"""
import hashlib, json, re, sqlite3
from pathlib import Path
from contextlib import contextmanager
from importlib.util import spec_from_file_location, module_from_spec
from authority import Authority, Service, Denied

spec=spec_from_file_location("assignment_store",Path(__file__).with_name("assignment-store.py"))
store=module_from_spec(spec)
spec.loader.exec_module(store)
Conflict=store.Conflict

def pin(board):
    return hashlib.sha256(json.dumps(board,sort_keys=True,separators=(",",":")).encode()).hexdigest()

def recover(path, genesis):
    """Recover an append-only chain rooted in the trusted initial workboard."""
    db=sqlite3.connect(path,timeout=10,isolation_level=None)
    try:
        db.execute("BEGIN")
        tables={r[0] for r in db.execute("SELECT name FROM sqlite_master WHERE type='table'")}
        if "metadata" not in tables:
            if tables: raise Conflict("unexpected database")
            return genesis, []
        heads=db.execute("SELECT pin FROM metadata").fetchall()
        if len(heads)!=1: raise Conflict("invalid revision head")
        head=heads[0][0]
        if "board_revisions" not in tables:
            if head!=pin(genesis): raise Conflict("unknown legacy revision")
            return genesis,[]
        rows=db.execute("SELECT pin,prior,board,admission FROM board_revisions").fetchall()
        by_pin={r[0]:r for r in rows}
        visited=set()
        chain=[]
        while head is not None:
            if head in visited or head not in by_pin: raise Conflict("broken revision chain")
            visited.add(head)
            digest,prior,raw,admission=by_pin[head]
            board=json.loads(raw)
            if pin(board)!=digest: raise Conflict("corrupt revision")
            a=json.loads(admission) if admission else None
            if prior is not None:
                if not isinstance(a,dict): raise Conflict("missing admission")
                receipt=digest+":"+pin(a)
                events=db.execute("SELECT detail FROM events WHERE task=? AND action='BOARD_MIGRATED'",(a.get("task"),)).fetchall()
                if events!=[(receipt,)]: raise Conflict("admission integrity mismatch")
            chain.append((board,a))
            head=prior
        chain.reverse()
        if len(visited)!=len(rows) or chain[0]!=(genesis,None): raise Conflict("unexpected revision root or fork")
        for (old,_),(new,a) in zip(chain,chain[1:]):
            if not a or len(new["tasks"])!=len(old["tasks"])+1 or new["tasks"][:-1]!=old["tasks"] or new["tasks"][-1]["id"]!=a["task"]: raise Conflict("invalid append history")
            if {k:v for k,v in old.items() if k!="tasks"}!={k:v for k,v in new.items() if k!="tasks"}: raise Conflict("changed board metadata")
        return chain[-1][0],[a for _,a in chain[1:]]
    finally:
        db.close()

class CapabilityService(Service):
    def __init__(self,coordinator,authority,requirements,receipts):
        super().__init__(coordinator,authority)
        if set(requirements)!=set(coordinator.tasks): raise Denied("capability coverage mismatch")
        self.requirements=json.loads(json.dumps(requirements))
        self.receipts=json.loads(json.dumps(receipts))
        for needs in self.requirements.values():
            if not isinstance(needs,list) or not needs or any(not isinstance(n,str) or not re.fullmatch(r"[a-z0-9-]{1,80}",n) for n in needs): raise Denied("invalid capability requirements")
    def claim(self,identity,secret,task,ttl=900):
        actor=self._actor(identity,secret,"worker",task)
        if type(ttl) is not int or not 1<=ttl<=3600: raise Denied("invalid lease")
        now=int(self._store.clock())
        valid=set()
        for r in self.receipts.get(actor,[]):
            if isinstance(r,dict) and isinstance(r.get("capability"),str) and isinstance(r.get("digest"),str) and re.fullmatch(r"[a-f0-9]{64}",r["digest"]) and type(r.get("expires")) is int and r["expires"]>=now+ttl:
                valid.add(r["capability"])
        if not set(self.requirements[task])<=valid: raise Denied("capability missing or expires before lease")
        return self._store.claim(task,actor,ttl)

@contextmanager
def open_service(path,genesis,genesis_requirements,credential_records,verified_receipts):
    # These inputs are trusted operator configuration, never request fields.
    board,history=recover(path,genesis)
    needs=json.loads(json.dumps(genesis_requirements))
    if set(needs)!= {t["id"] for t in genesis["tasks"]}: raise Denied("genesis capability coverage")
    for a in history:
        if a["task"] in needs: raise Conflict("duplicate admission")
        needs[a["task"]]=a["proposal"]["capabilities"]
    coordinator=store.Coordinator(path,board)
    try:
        yield CapabilityService(coordinator,Authority(credential_records),needs,verified_receipts)
    finally:
        coordinator.close()
