"""Offline synthetic reservation lifecycle model. Not a web service."""
import sqlite3

class Reservations:
    def __init__(self, db):
        self.db = db
        db.execute("""CREATE TABLE IF NOT EXISTS reservations(
            identity TEXT PRIMARY KEY,
            interest TEXT NOT NULL CHECK(interest IN ('atc','arg','both')),
            state TEXT NOT NULL CHECK(state IN ('pending','confirmed','cancelled','expired')),
            consent_version TEXT NOT NULL,
            created INTEGER NOT NULL,
            expires INTEGER NOT NULL)""")

    def request(self, identity, interest, consent_version, now, ttl=86400):
        if not identity.startswith("synthetic:") or not consent_version or ttl <= 0:
            raise ValueError("Synthetic identity, consent and positive TTL required")
        with self.db:
            self.db.execute("INSERT OR IGNORE INTO reservations VALUES(?,?,'pending',?,?,?)",
                            (identity,interest,consent_version,now,now+ttl))
        return self.state(identity)

    def state(self, identity):
        row=self.db.execute("SELECT state FROM reservations WHERE identity=?",(identity,)).fetchone()
        return row[0] if row else None

    def expire(self, now):
        with self.db:
            self.db.execute("UPDATE reservations SET state='expired' WHERE state='pending' AND expires<=?",(now,))

    def confirm(self, identity, now):
        # Simulated verified identity only; no actual email verification.
        with self.db:
            self.db.execute("UPDATE reservations SET state='expired' WHERE identity=? AND state='pending' AND expires<=?",(identity,now))
            self.db.execute("UPDATE reservations SET state='confirmed' WHERE identity=? AND state='pending' AND expires>?",(identity,now))
        return self.state(identity)

    def cancel(self, identity):
        with self.db:
            self.db.execute("UPDATE reservations SET state='cancelled' WHERE identity=? AND state IN ('pending','confirmed')",(identity,))
        return self.state(identity)

    def counts(self):
        d=dict(self.db.execute("SELECT interest,count(*) FROM reservations WHERE state='confirmed' GROUP BY interest"))
        a,b,c=(d.get(k,0) for k in ('atc','arg','both'))
        return {"people":a+b+c,"atc_interest":a+c,"arg_interest":b+c,"both":c}

def selftest():
    r=Reservations(sqlite3.connect(":memory:"))
    for i,k in enumerate(("atc","arg","both")):
        key="synthetic:"+str(i)
        assert r.request(key,k,"v1",0)=="pending"
        assert r.confirm(key,1)=="confirmed"
        assert r.confirm(key,2)=="confirmed"
    assert r.counts()=={"people":3,"atc_interest":2,"arg_interest":2,"both":1}
    assert r.request("synthetic:0","both","v1",3)=="confirmed"
    assert r.cancel("synthetic:2")=="cancelled"
    assert r.cancel("synthetic:2")=="cancelled"
    assert r.confirm("synthetic:2",4)=="cancelled"
    assert r.counts()=={"people":2,"atc_interest":1,"arg_interest":1,"both":0}
    assert r.request("synthetic:3","both","v1",0,1)=="pending"
    assert r.confirm("synthetic:3",1)=="expired"
    print("PASS: synthetic lifecycle and aggregate accounting")

if __name__=="__main__": selftest()
