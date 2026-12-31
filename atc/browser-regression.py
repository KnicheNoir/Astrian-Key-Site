"""Browser regression runner; run from any directory with Python + playwright.
Uses the checked-out corpus, a loopback HTTP server and real browser downloads.
No production deployment, user data, or external lexicon requests by default.
"""
import argparse
import hashlib
import json
import re
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parent

def run(browser, base, mobile=False):
    context = browser.new_context(viewport={"width": 390 if mobile else 1280,
                                           "height": 844 if mobile else 900},
                                  is_mobile=mobile, has_touch=mobile,
                                  accept_downloads=True)
    page = context.new_page()
    errors, failures, checks, exports = [], [], [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("requestfailed", lambda req: failures.append(req.url))
    # Never silently substitute a mock response for a real source.
    page.route("**/*", lambda route: route.continue_()
               if route.request.url.startswith(base + "/")
               else route.abort())
    page.set_default_timeout(60000)
    def loc(name):
        return page.locator("#" + name)
    def load(count):
        loc("load").click()
        expect(loc("status")).to_have_text(f"Loaded {count} verses.")
    def receipt(button):
        expect(loc(button)).to_be_enabled()
        with page.expect_download() as d:
            loc(button).click()
        with TemporaryDirectory() as tmp:
            path = Path(tmp) / d.value.suggested_filename
            d.value.save_as(path)
            raw = path.read_bytes()
            value = json.loads(raw)
            exports.append({"name": path.name, "sha256": hashlib.sha256(raw).hexdigest(),
                            "bytes": len(raw)})
            return value
    try:
        page.goto(base + "/index.html")
        # The launch candidate defaults to guided mode; explicitly enter full workspace.
        loc("atcOptionalGuide").locator("summary").click()
        loc("guideAll").click()
        expect(loc("status")).to_have_text("Loaded 1 verses.")
        expect(loc("stats")).to_contain_text("28 letters")
        expect(loc("stats")).to_contain_text("gematria 2701")
        page.locator("#reader .wordInspect").first.click()
        expect(loc("wordEvidence")).to_contain_text("Gen.1.1")
        expect(loc("wordEvidence")).to_contain_text("2701")
        checks.append("Genesis 1:1 + word inspection")
        loc("scope").select_option("range")
        loc("first").fill("31")
        loc("lastChapter").fill("2")
        loc("last").fill("2")
        load(3)
        expect(loc("reader")).to_contain_text("Gen.1.31")
        expect(loc("reader")).to_contain_text("Gen.2.2")
        checks.append("cross-chapter selection")
        loc("scope").select_option("verse")
        loc("chapter").fill("1")
        loc("first").fill("3")
        load(1)
        loc("target").fill("אור")
        loc("stride").fill("1")
        loc("scan").click()
        legacy = receipt("export")
        assert len(legacy["hits"]) == 2
        loc("sweepMin").fill("1")
        loc("sweepMax").fill("2")
        loc("sweepRun").click()
        sweep = receipt("sweepExport")
        assert next(c["count"] for c in sweep["counts"] if c["step"] == 1) == 2
        loc("relPattern").fill("אור")
        loc("relRun").click()
        relational = receipt("relExport")
        assert relational["matches"] == 2
        loc("target").fill("זהב")
        expect(loc("sweepExport")).to_be_disabled()
        expect(loc("export")).to_be_disabled()
        checks.append("ELS + relational traversal + download + invalidation")
        loc("distanceRun").click()
        distance = receipt("distanceExport")
        assert "counts" in distance
        loc("distanceOrigin").fill("216")
        expect(loc("distanceExport")).to_be_disabled()
        checks.append("lexical distance + download + invalidation")
        loc("tripletLoad").click()
        expect(loc("tripletGrid").locator("button")).to_have_count(72)
        loc("tripletGrid").locator("button").first.click()
        expect(loc("tripletEvidence")).to_contain_text("והו")
        triplets = receipt("tripletExport")
        audit = json.loads((ROOT / "audit/exodus-triplets-v05.json").read_text())
        for key in ("schema", "method", "verses", "columns"):
            assert triplets[key] == audit[key], key
        assert len({(x["verse"], x["letter"]) for c in triplets["columns"]
                    for x in c["occupants"]}) == 216
        checks.append("72 triplets + all 216 coordinates vs stored audit")
        loc("book").select_option("Tanakh")
        expect(loc("relExport")).to_be_disabled()
        load(23213)
        expect(loc("stats")).to_contain_text("1197042 letters")
        expect(loc("stats")).to_contain_text("78091408")
        loc("nextPage").click()
        expect(loc("pageInfo")).to_contain_text("101")
        loc("prevPage").click()
        expect(loc("pageInfo")).to_contain_text("1–100")
        loc("target").fill("תורה")
        loc("stride").fill("50")
        loc("scan").click()
        assert len(receipt("export")["hits"]) == 42
        checks.append("full corpus + pagination + fixed skip against audit")
        loc("drawArt").click()
        expect(loc("artStatus")).to_contain_text("Synthetic interference")
        checks.append("existing art instrument")
        assert not errors, errors
        assert not failures, failures
        return {"viewport": "mobile" if mobile else "desktop", "status": "PASS",
                "checks": checks, "exports": exports}
    finally:
        context.close()

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--chromium", help="Optional local Chromium executable")
    parser.add_argument("--runtime-root", type=Path, default=ROOT, help="Extracted distribution atc directory; audit fixtures remain in source checkout")
    parser.add_argument("--report", type=Path, default=Path("atc-browser-report.json"))
    args = parser.parse_args()
    server = ThreadingHTTPServer(("127.0.0.1", 0),
                                 partial(SimpleHTTPRequestHandler, directory=str(args.runtime_root.resolve())))
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    report = {"schema": "atc.browser-regression/1", "runs": [], "status": "FAIL"}
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=args.chromium)
            try:
                report["browser"] = browser.version
                for mobile in (False, True):
                    report["runs"].append(run(browser, f"http://127.0.0.1:{server.server_port}", mobile))
                report["status"] = "PASS"
            finally:
                browser.close()
    except Exception as exc:
        report["error"] = repr(exc)
        raise
    finally:
        server.shutdown()
        server.server_close()
        args.report.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")

if __name__ == "__main__":
    main()
