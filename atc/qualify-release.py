"""Build and qualify the pinned ATC distribution locally; never deploy or charge.
Python standard library + Node. Optional --browser requires Playwright/Chromium.
Results are local evidence, not a production release authorization.
"""
import argparse
import hashlib
import json
import subprocess
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

def digest(data):
    return hashlib.sha256(data).hexdigest()

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("output",type=Path,help="New evidence directory (must not exist)")
    p.add_argument("--browser",action="store_true",help="Run real browser suites against extracted distribution")
    p.add_argument("--chromium",help="Optional Chromium executable")
    args=p.parse_args()
    out=args.output.resolve()
    out.mkdir(parents=True,exist_ok=False)
    revision=subprocess.check_output(["git","rev-parse","HEAD"],cwd=ROOT,text=True).strip()
    dirty=subprocess.check_output(["git","status","--porcelain","--untracked-files=no"],cwd=ROOT,text=True)
    report={"schema":"aes.atc.release-qualification/1","revision":revision,"status":"FAIL","steps":[],
            "browser":"NOT_RUN","physical_microphone":"NOT_RUN","live_billing":"NOT_RUN",
            "scope":"local evidence; no production certification"}
    def run(name,cmd):
        print("===",name,"===",flush=True)
        log=out/(name+".log")
        with log.open("wb") as f:
            r=subprocess.run(cmd,cwd=ROOT,stdout=f,stderr=subprocess.STDOUT)
        record={"name":name,"exit":r.returncode,"log":log.name,"sha256":digest(log.read_bytes())}
        report["steps"].append(record)
        if r.returncode:raise RuntimeError(name+" failed; see "+str(log))
    try:
        if dirty:raise RuntimeError("Tracked source changes present; use isolated clean checkout")
        manifest=json.loads((ROOT/"atc/demo-allowlist.json").read_text())
        contract=json.loads((ROOT/"atc/demo-release-contract.json").read_text())
        report["runtime_pin"]=manifest["sourceCommit"]
        report["runtime_files"]=len(manifest["files"])
        report["runtime_bytes"]=contract["totalBytes"]
        run("builder-controls",[sys.executable,"atc/test-build-demo.py"])
        run("command-loyalty-entitlement-controls",["node","--test","atc/premium-polish.test.cjs","atc/loyalty-kernel.test.cjs","atc/entitlement-kernel.test.cjs","atc/spatial-launcher.test.cjs","atc/traversal-compass.test.cjs","atc/articulation.test.cjs","atc/gap-discovery.test.cjs","atc/coupled-traversal.test.cjs","atc/research-command.test.cjs","atc/contextual-apprentice.test.cjs","atc/lexical-evidence-integrity.test.cjs"])
        run("corpus-regression",["node","atc/phase1-full.test.cjs"])
        package=out/"ATC-January.zip"
        run("build-release",[sys.executable,"atc/build-demo.py",str(package)])
        runtime=out/"runtime"
        expected={f["path"]:f for f in manifest["files"]}
        with zipfile.ZipFile(package) as z:
            names=z.namelist()
            if len(names)!=len(set(names)) or set(names)!=set(expected):raise RuntimeError("Package inventory differs from manifest")
            if z.testzip() is not None:raise RuntimeError("ZIP CRC failure")
            for name in names:
                data=z.read(name)
                rec=expected[name]
                sha=hashlib.sha1(b"blob "+str(len(data)).encode()+b"\x00"+data).hexdigest()
                if sha!=rec["sha"] or len(data)!=rec["size"]:raise RuntimeError("Packaged file differs: "+name)
            z.extractall(runtime)
        report["package_sha256"]=digest(package.read_bytes())
        report["package_verified_files"]=len(expected)
        report["status"]="COMPUTATIONAL_PASS_BROWSER_PENDING"
        if args.browser:
            report["browser"]="FAIL"
            for name,file in [("browser-regression","browser-regression.py"),("browser-session","browser-session-acceptance.py"),("browser-premium","browser-premium-acceptance.py")]:
                target=out/(name+".json")
                cmd=[sys.executable,"atc/"+file,"--runtime-root",str(runtime/"atc"),"--report",str(target)]
                if args.chromium:cmd+=["--chromium",args.chromium]
                run(name,cmd)
                result=json.loads(target.read_text())
                expected_runs=3 if name=="browser-premium" else 2
                if result.get("status")!="PASS" or len(result.get("runs",[]))!=expected_runs or any(r.get("status")!="PASS" for r in result["runs"]):
                    raise RuntimeError("Browser evidence incomplete: "+name)
            report["browser"]="PASS"
            report["status"]="LOCAL_PACKAGE_AND_BROWSER_PASS"
    except Exception as exc:
        report["status"]="FAIL"
        report["error"]=str(exc)
        raise
    finally:
        path=out/"qualification.json"
        path.write_text(json.dumps(report,indent=2)+"\n",encoding="utf-8")
        print("STATUS="+report["status"])
        print("EVIDENCE="+str(path))
        print("REPORT_SHA256="+digest(path.read_bytes()))
if __name__=="__main__":main()
