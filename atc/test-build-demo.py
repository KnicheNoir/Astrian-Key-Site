import runpy
import hashlib
import io
import zipfile
import unittest
from pathlib import Path
from copy import deepcopy

build = runpy.run_path(str(Path(__file__).with_name("build-demo.py")))["build"]

class BuilderTests(unittest.TestCase):
    def setUp(self):
        self.data = {p: p.encode() for p in ("atc/index.html", "atc/founding-preview.html", "atc/sources.html")}
        self.m = {"schema":"aes.atc.demo-allowlist/1","sourceCommit":"a"*40,"files":[{"path":p,"size":len(b),"sha":hashlib.sha1(b"blob "+str(len(b)).encode()+b"\0"+b).hexdigest()} for p,b in self.data.items()]}
    def read(self, pin, path):
        return self.data[path]
    def test_exact(self):
        a = build(self.m,self.read)
        with zipfile.ZipFile(io.BytesIO(a)) as z:
            self.assertEqual(set(z.namelist()),set(self.data))
            for p,b in self.data.items():
                self.assertEqual(z.read(p),b)
    def test_repeat(self):
        self.assertEqual(build(self.m,self.read),build(self.m,self.read))
    def test_reordered(self):
        a=build(self.m,self.read)
        self.m["files"].reverse()
        self.assertEqual(a,build(self.m,self.read))
    def test_corrupt(self):
        self.data["atc/index.html"]=b"x"*len(self.data["atc/index.html"])
        with self.assertRaises(ValueError): build(self.m,self.read)
    def test_missing(self):
        self.m["files"].pop()
        with self.assertRaises(ValueError): build(self.m,self.read)
    def test_duplicate(self):
        self.m["files"].append(self.m["files"][0])
        with self.assertRaises(ValueError): build(self.m,self.read)
    def test_traversal(self):
        self.m["files"][0]["path"]="atc/../escape"
        with self.assertRaises(ValueError): build(self.m,self.read)
    def test_schema(self):
        self.m["schema"]="wrong"
        with self.assertRaises(ValueError): build(self.m,self.read)
    def test_pin(self):
        self.m["sourceCommit"]="main"
        with self.assertRaises(ValueError): build(self.m,self.read)

if __name__=="__main__": unittest.main()
