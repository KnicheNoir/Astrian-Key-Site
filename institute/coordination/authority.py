"""Trusted service boundary pilot; credentials provisioned out of band.
Never expose the raw Coordinator or this module directly to untrusted code.
"""
import hashlib, hmac, re
from types import MappingProxyType

class Denied(Exception):
    pass

class Authority:
    def __init__(self, records):
        # records are administrator-controlled, not supplied by clients.
        # Each credential is a SHA-256 digest of a random 256-bit secret.
        self.records={}
        for identity, record in records.items():
            if not re.fullmatch(r"[a-z0-9-]{1,80}",identity): raise ValueError("identity")
            digest=record["digest"]
            roles=frozenset(record["roles"])
            labs=frozenset(record["labs"])
            if not re.fullmatch(r"[a-f0-9]{64}",digest) or not roles or not roles<= {"worker","reviewer","observer"} or not labs: raise ValueError("credential record")
            if any(r[0]==digest for r in self.records.values()): raise ValueError("duplicate credential")
            self.records[identity]=(digest,roles,labs)
        self.records=MappingProxyType(self.records)
    def authorize(self, identity, secret, role, lab):
        if not isinstance(identity,str) or not isinstance(secret,str) or not re.fullmatch(r"[a-f0-9]{64}",secret): raise Denied("access denied")
        record=self.records.get(identity)
        digest=hashlib.sha256(secret.encode("ascii")).hexdigest()
        expected=record[0] if record else "0"*64
        valid=hmac.compare_digest(digest,expected)
        if not valid or not record or role not in record[1] or lab not in record[2]: raise Denied("access denied")
        return identity

class Service:
    def __init__(self, coordinator, authority):
        self._store=coordinator
        self._authority=authority
    def _actor(self, identity, secret, role, task):
        if not isinstance(task,str) or task not in self._store.tasks: raise Denied("access denied")
        return self._authority.authorize(identity,secret,role,self._store.tasks[task]["lab"])
    def claim(self, identity, secret, task, ttl=900):
        actor=self._actor(identity,secret,"worker",task)
        return self._store.claim(task,actor,ttl)
    def submit(self, identity, secret, task, token, artifact):
        actor=self._actor(identity,secret,"worker",task)
        return self._store.submit(task,actor,token,artifact)
    def review(self, identity, secret, task, artifact, accept, reason):
        actor=self._actor(identity,secret,"reviewer",task)
        return self._store.review(task,actor,artifact,accept,reason)
    def status(self, identity, secret, task):
        self._actor(identity,secret,"observer",task)
        return self._store.status().get(task,"UNCLAIMED")
