"""Native tests for the composed service; no network or production credentials."""
import hashlib, importlib.util, json, tempfile, unittest
from pathlib import Path
root=Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location("local_service",root/"local-service.py")
m=importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)

class ServiceTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.path=str(Path(self.tmp.name)/"local.sqlite")
        self.board=json.loads((root.parent/"workboard.json").read_text())
        self.needs=json.loads((root/"capability-requirements.json").read_text())["requirements"]
        self.secret="a"*64
        self.records={"worker":{"digest":hashlib.sha256(self.secret.encode()).hexdigest(),"roles":["worker","observer"],"labs":["hemisync"]}}
        self.receipts={"worker":[{"capability":c,"digest":"b"*64,"expires":4102444800} for c in self.needs["cf07-export"]]}
    def tearDown(self): self.tmp.cleanup()
    def service(self):
        return m.open_service(self.path,self.board,self.needs,self.records,self.receipts)
    def test_claim(self):
        with self.service() as s:
            token=s.claim("worker",self.secret,"cf07-export")
            self.assertEqual(len(token),64)
        with self.service() as s: self.assertEqual(s.status("worker",self.secret,"cf07-export"),"CLAIMED")
    def test_wrong_secret(self):
        with self.service() as s:
            with self.assertRaises(m.Denied): s.claim("worker","c"*64,"cf07-export")
    def test_wrong_lab(self):
        with self.service() as s:
            with self.assertRaises(m.Denied): s.claim("worker",self.secret,"atc-browser")
    def test_missing_capability(self):
        self.receipts["worker"].pop()
        with self.service() as s:
            with self.assertRaises(m.Denied): s.claim("worker",self.secret,"cf07-export")
    def test_expiry(self):
        import time
        self.receipts["worker"][0]["expires"]=int(time.time())+30
        with self.service() as s:
            with self.assertRaises(m.Denied): s.claim("worker",self.secret,"cf07-export",ttl=900)
    def test_no_reviewer_role(self):
        with self.service() as s:
            token=s.claim("worker",self.secret,"cf07-export")
            s.submit("worker",self.secret,"cf07-export",token,b"result")
            with self.assertRaises(m.Denied): s.review("worker",self.secret,"cf07-export",b"result",True,"test")
    def test_corrupt_revision(self):
        with self.service(): pass
        import sqlite3
        with sqlite3.connect(self.path) as db: db.execute("UPDATE board_revisions SET board='{}'")
        with self.assertRaises(m.Conflict):
            with self.service(): pass
    def test_missing_requirements(self):
        del self.needs["cf07-export"]
        with self.assertRaises(m.Denied):
            with self.service(): pass
if __name__=="__main__": unittest.main()
