"""Build an ATC demo ZIP from a local checkout; never deploys."""
import argparse
import hashlib
import io
import json
import re
import subprocess
import zipfile
from pathlib import Path

def build(manifest, read_blob):
    if manifest.get("schema") != "aes.atc.demo-allowlist/1":
        raise ValueError("Unsupported manifest")
    pin = manifest["sourceCommit"]
    if not re.fullmatch(r"[0-9a-f]{40}", pin):
        raise ValueError("Invalid commit")
    seen = set()
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w", compression=zipfile.ZIP_DEFLATED) as z:
        for f in sorted(manifest["files"], key=lambda f: f["path"]):
            p = f["path"]
            if not re.fullmatch(r"atc/(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_.-]+", p) or any(x in (".", "..") for x in p.split("/")) or p in seen:
                raise ValueError("Invalid or duplicate path: " + p)
            seen.add(p)
            b = read_blob(pin, p)
            digest = hashlib.sha1(b"blob " + str(len(b)).encode() + b"\0" + b).hexdigest()
            if len(b) != f["size"] or digest != f["sha"]:
                raise ValueError("Source mismatch: " + p)
            info = zipfile.ZipInfo(p, (1980, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o100644 << 16
            z.writestr(info, b)
    if not {"atc/index.html", "atc/founding-preview.html", "atc/sources.html"} <= seen:
        raise ValueError("Missing entry point")
    return out.getvalue()

def validate_contract(manifest, contract):
    if contract.get("schema") != "aes.atc.release-contract/1":
        raise ValueError("Unsupported release contract")
    if manifest["sourceCommit"] != contract["sourceCommit"]:
        raise ValueError("Release commit mismatch")
    paths = sorted(f["path"] for f in manifest["files"])
    if paths != sorted(contract["files"]) or len(paths) != len(set(paths)):
        raise ValueError("Release inventory mismatch")
    if sum(f["size"] for f in manifest["files"]) != contract["totalBytes"]:
        raise ValueError("Release size mismatch")

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("output", type=Path)
    args = p.parse_args()
    root = Path(__file__).resolve().parent.parent
    manifest = json.loads((root / "atc/demo-allowlist.json").read_text(encoding="utf-8"))
    contract = json.loads((root / "atc/demo-release-contract.json").read_text(encoding="utf-8"))
    validate_contract(manifest, contract)
    def read_blob(pin, path):
        return subprocess.check_output(["git", "show", pin + ":" + path], cwd=root)
    data = build(manifest, read_blob)
    with args.output.open("xb") as f:
        f.write(data)
    print("SHA256", hashlib.sha256(data).hexdigest())
    print("ZIP_BYTES", len(data))
    print("FILES", len(manifest["files"]))

if __name__ == "__main__":
    main()
