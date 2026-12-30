"""ATC January candidate: real-browser session boundary acceptance.
Synthetic data only. Loopback requests only. No deployment or payment actions.
Run with Python + Playwright and a working Chromium installation.
"""
import argparse
import hashlib
import json
import subprocess
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parent
KEY = "aes.atc.research-journal.v1"
TITLE = "Synthetic acceptance investigation"
OLD = "Synthetic prior-session investigation"

def qualify(browser, base, mobile):
    context = browser.new_context(
        viewport={"width": 390 if mobile else 1280,
                  "height": 844 if mobile else 900},
        is_mobile=mobile, has_touch=mobile, accept_downloads=True)
    page = context.new_page()
    errors, outbound, checks = [], [], []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    def route_request(route):
        if route.request.url.startswith(base + "/"):
            route.continue_()
        else:
            outbound.append(route.request.url)
            route.abort()
    page.route("**/*", route_request)
    page.set_default_timeout(60000)
    def loc(key):
        return page.locator("#" + key)
    def ready():
        expect(loc("status")).to_have_text("Loaded 1 verses.")
        expect(loc("stats")).to_contain_text("gematria 2701")
        assert page.evaluate("ATCPrivateStore.mode") == "temporary"
    def journal():
        assert page.evaluate("ATCRevealInstrument('researchJournal')")
        expect(loc("journalEntries")).to_be_visible()
    def empty():
        journal()
        expect(loc("journalCount")).to_contain_text("0 /")
        expect(loc("journalEntries")).not_to_contain_text(OLD)
        expect(loc("journalEntries")).not_to_contain_text(TITLE)
    try:
        page.goto(base + "/index.html")
        ready()
        empty()
        loc("journalTitle").fill(TITLE)
        loc("journalNote").fill("Synthetic note; no personal information.")
        loc("journalAdd").click()
        expect(loc("journalEntries")).to_contain_text(TITLE)
        loc("journalSave").click()
        expect(loc("journalStatus")).to_contain_text("page memory")
        loc("journalOpen").click()
        expect(loc("journalStatus")).to_contain_text("opened and merged")
        expect(loc("journalCount")).to_contain_text("1 /")
        assert page.evaluate("(key) => localStorage.getItem(key)", KEY) is None
        checks.append("Journal checkpoint and reopen are page-memory only")
        with TemporaryDirectory() as tmp:
            with page.expect_download() as pending:
                loc("journalExport").click()
            backup = Path(tmp) / "journal.json"
            pending.value.save_as(backup)
            raw = backup.read_bytes()
            data = json.loads(raw)
            assert data["schema"] == "atc.research-journal/1"
            assert len(data["entries"]) == 1
            assert data["entries"][0]["title"] == TITLE
            checks.append("Explicit journal backup download")
            data["entries"][0]["title"] = OLD
            prior = json.dumps(data)
            page.evaluate("([key,value]) => localStorage.setItem(key,value)", [KEY, prior])
            page.reload()
            ready()
            empty()
            loc("journalOpen").click()
            expect(loc("journalStatus")).to_contain_text("No stored session checkpoint")
            assert page.evaluate("(key) => localStorage.getItem(key)", KEY) == prior
            checks.append("Reload does not read or alter previous browser journal")
            loc("journalBackup").set_input_files(str(backup))
            loc("journalImport").click()
            expect(loc("journalEntries")).to_contain_text(TITLE)
            expect(loc("journalCount")).to_contain_text("1 /")
            expect(loc("journalEntries")).not_to_contain_text(OLD)
            checks.append("Explicit backup import restores only selected journal")
            page.once("dialog", lambda dialog: dialog.accept())
            with page.expect_navigation(wait_until="load"):
                loc("atcEndSession").click()
            ready()
            empty()
            assert page.evaluate("(key) => localStorage.getItem(key)", KEY) == prior
            checks.append("End exploration clears session but preserves prior storage")
            assert not errors, errors
            assert not outbound, outbound
            return {"viewport": "mobile" if mobile else "desktop",
                    "status": "PASS", "checks": checks,
                    "synthetic_backup_sha256": hashlib.sha256(raw).hexdigest()}
    finally:
        context.close()

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--chromium", help="Optional Chromium executable")
    parser.add_argument("--runtime-root", type=Path, default=ROOT, help="Extracted distribution atc directory")
    parser.add_argument("--report", type=Path, default=Path("atc-session-report.json"))
    args = parser.parse_args()
    server = ThreadingHTTPServer(("127.0.0.1", 0),
        partial(SimpleHTTPRequestHandler, directory=str(args.runtime_root.resolve())))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    report = {"schema": "aes.atc.browser-session-acceptance/1", "status": "FAIL",
              "revision": subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip(),
              "runs": []}
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=args.chromium)
            try:
                report["browser"] = browser.version
                for mobile in (False, True):
                    report["runs"].append(qualify(browser, f"http://127.0.0.1:{server.server_port}", mobile))
                report["status"] = "PASS"
            finally:
                browser.close()
    except Exception as exc:
        report["error"] = repr(exc)
        raise
    finally:
        server.shutdown()
        server.server_close()
        args.report.write_text(json.dumps(report, indent=2) + "\n")

if __name__ == "__main__":
    main()
