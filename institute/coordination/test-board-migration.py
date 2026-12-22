"""Native migration regression suite. Run: python institute/coordination/test-board-migration.py"""
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest

root=Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location("assignment_store",root/"assignment-store.py")
module=importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
Coordinator,Conflict=module.Coordinator,module.Conflict

class MigrationTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.path=str(Path(self.tmp.name)/"coord.sqlite")
        self.board=json.loads((root.parent/"workboard.json").read_text())
        self.a=Coordinator(self.path,self.board)
        self.b=Coordinator(self.path,self.board)
        self.parent=self.board["tasks"][0]
        fingerprint="a"*64
        self.id="reflection-"+fingerprint[:40]
        self.proposal={"test":{"fingerprint":fingerprint},"parent":{"finishHash":"b"*64},"question":"Investigate holdout","uncertainty":"Generalization unknown","changedCondition":"Independent holdout","acceptance":"Retain controls"}
        self.admission={"fingerprint":fingerprint,"parentTask":self.parent["id"],"task":self.id,"proposal":self.proposal,"review":{"status":"APPROVED_FOR_PLANNING","fingerprint":fingerprint,"parentFinish":"b"*64,"author":"worker","reviewer":"reviewer"}}
        self.next=json.loads(json.dumps(self.board))
        self.next["tasks"].append({"id":self.id,"lab":self.parent["lab"],"title":self.proposal["question"],"objective":self.proposal["uncertainty"]+" Changed condition: "+self.proposal["changedCondition"],"acceptance":self.proposal["acceptance"],"dependsOn":[self.parent["id"]],"outputs":[self.id+"-receipt"],"status":"PROPOSED","authority":"read-only-or-isolated-branch","budget":{"paidCompute":False,"productionWrites":False}})
    def tearDown(self):
        self.a.close()
        self.b.close()
        self.tmp.cleanup()
    def migrate(self):
        return self.a.migrate(self.next,self.a.pin,self.admission,"operator")
    def test_claim_survives_and_stale_writer_rejected(self):
        t=self.parent["id"]
        token=self.a.claim(t,"worker")
        self.migrate()
        with self.assertRaises(Conflict): self.b.submit(t,"worker",token,b"result")
        with self.assertRaises(Conflict): self.b.status()
        digest=self.a.submit(t,"worker",token,b"result")
        self.assertEqual(self.a.artifact_bytes(digest),b"result")
    def test_accepted_dependency_survives(self):
        t=self.parent["id"]
        token=self.a.claim(t,"worker")
        self.a.submit(t,"worker",token,b"result")
        self.a.review(t,"reviewer",b"result",True,"Criteria met")
        self.migrate()
        self.assertEqual(self.a.status()[t],"ACCEPTED")
        self.assertTrue(self.a.claim(self.id,"worker"))
    def test_new_dependency_blocked(self):
        self.migrate()
        with self.assertRaises(Conflict): self.a.claim(self.id,"worker")
    def test_restart(self):
        pin=self.migrate()
        with self.assertRaises(Conflict): Coordinator(self.path,self.board)
        c=Coordinator(self.path,self.next)
        try:
            self.assertEqual(c.pin,pin)
            self.assertEqual(c.db.execute("SELECT COUNT(*) FROM board_revisions").fetchone()[0],2)
        finally: c.close()
    def test_rewrite_rejected(self):
        self.next["tasks"][0]["title"]="Changed"
        with self.assertRaises(Conflict): self.migrate()
        self.assertEqual(self.a.pin,self.b.pin)
    def test_self_review_rejected(self):
        self.admission["review"]["reviewer"]="worker"
        with self.assertRaises(Conflict): self.migrate()
    def test_policy_rejected(self):
        self.next["tasks"][-1]["budget"]["paidCompute"]=True
        with self.assertRaises(Conflict): self.migrate()
    def test_second_migration_rejected(self):
        old=self.a.pin
        self.migrate()
        with self.assertRaises(Conflict): self.b.migrate(self.next,old,self.admission,"operator")
        self.assertEqual(self.a.db.execute("SELECT COUNT(*) FROM board_revisions").fetchone()[0],2)
    def test_admission_tampering_rejected(self):
        self.next["tasks"][-1]["acceptance"]="Different criteria"
        with self.assertRaises(Conflict): self.migrate()
    def test_transaction_rollback(self):
        self.a.db.execute("CREATE TRIGGER reject_migration BEFORE INSERT ON events WHEN NEW.action='BOARD_MIGRATED' BEGIN SELECT RAISE(ABORT,'injected fault'); END")
        import sqlite3
        with self.assertRaises(sqlite3.IntegrityError): self.migrate()
        self.assertEqual(self.a.db.execute("SELECT COUNT(*) FROM board_revisions").fetchone()[0],1)
        self.assertEqual(self.a.pin,self.b.pin)
        self.assertEqual(self.b.status(),{})

if __name__=="__main__": unittest.main()
