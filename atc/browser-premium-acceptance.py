"""Real Chromium acceptance of the actual ATC distribution. No microphone capture.
Test desktop, phone portrait and phone landscape. No external requests allowed.
"""
import argparse
import json
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

def qualify(browser, base, width, height, mobile):
    ctx = browser.new_context(viewport={"width":width,"height":height},
        is_mobile=mobile, has_touch=mobile, reduced_motion="reduce")
    page = ctx.new_page()
    errors, outside, checks = [], [], []
    page.on("pageerror", lambda e:errors.append(str(e)))
    def route(r):
        if r.request.url.startswith(base+"/"):
            r.continue_()
        else:
            outside.append(r.request.url)
            r.abort()
    page.route("**/*",route)
    page.set_default_timeout(60000)
    loc=lambda id:page.locator("#"+id)
    def command(text):
        loc("atcCommandOpen").click()
        expect(loc("atcCommandPanel")).to_be_visible()
        expect(loc("atcVoiceRemote")).not_to_be_checked()
        loc("atcCommand").fill(text)
        expect(loc("atcApplyCommand")).to_be_enabled()
        loc("atcApplyCommand").click()
        expect(loc("atcCommandPanel")).not_to_be_visible()
    try:
        page.goto(base+"/index.html")
        expect(loc("atcCurrentScope")).to_contain_text("Gen.1.1")
        expect(loc("welcomeGuide")).to_be_visible()
        expect(loc("sequenceCartography")).not_to_be_visible()
        expect(loc("atcSpatial")).to_be_visible()
        assert page.evaluate("document.querySelector('#atcSpatial').open && !document.querySelector('#atcSpatial').matches(':modal')")
        assert not page.evaluate("document.querySelector('#atcOptionalGuide').open")
        loc("atcHomeSearch").fill("light")
        expect(loc("atcHomeSearchResults")).to_contain_text("Word meanings")
        loc("atcHomeSearch").fill("")
        loc("atcOptionalGuide").locator("summary").click()
        loc("atcLightLesson").locator("summary").click()
        for i in range(3):
            loc("atcLightLesson").locator(f'[data-letter-index="{i}"]').click()
        expect(loc("atcLightTotal")).to_contain_text("Total: 207")
        loc("atcLightReset").click()
        expect(loc("atcLightTotal")).to_contain_text("total: 0")
        checks.append("Guided first discovery and reset")
        command("Open Genesis 1:31-2:2")
        expect(loc("atcCurrentScope")).to_contain_text("Gen.1.31")
        expect(loc("atcCurrentScope")).to_contain_text("Gen.2.2")
        expect(loc("atcCurrentScope")).to_contain_text("3 verses loaded")
        expect(loc("territory")).to_be_visible()
        checks.append("Confirmed typed command loads exact cross-chapter range")
        command("Search light with skip 1")
        expect(loc("sequenceCartography")).to_be_visible()
        expect(loc("target")).to_have_value("אור")
        expect(loc("stride")).to_have_value("1")
        expect(loc("export")).to_be_disabled()
        expect(page.locator("html")).to_have_attribute("data-atc-atmosphere","bioluminescence")
        checks.append("Prepare pattern without running or exporting stale evidence")
        loc("atcCommandOpen").click()
        loc("atcCommand").fill("delete journal")
        expect(loc("atcApplyCommand")).to_be_disabled()
        loc("atcCommandClose").click()
        checks.append("Unsupported action refused")
        loc("aesHandle").focus()
        page.keyboard.press("Enter")
        expect(loc("atcSpatial")).to_be_visible()
        expect(loc("atcSpatialStage")).to_have_attribute("data-view","fan")
        if not mobile:
            loc("atcSpatialStage").locator('[data-item="f-read"]').click()
            source=loc("atcSpatialStage").locator('[data-item="t-subject"]')
            target=loc("atcSpatialStage").locator('[data-item="t-territory"]')
            loc("atcSpatialStage").scroll_into_view_if_needed()
            a,b=source.bounding_box(),target.bounding_box()
            page.mouse.move(a["x"]+a["width"]/2,a["y"]+a["height"]/2)
            page.mouse.down()
            page.wait_for_timeout(480)
            page.mouse.move(b["x"]+b["width"]/2,b["y"]+b["height"]/2,steps=12)
            page.mouse.up()
            expect(loc("atcSpatialStage")).to_contain_text("New folder")
            loc("atcSpatialUndo").click()
            expect(loc("atcSpatialStage").locator('[data-item="t-territory"]')).to_be_visible()
            expect(loc("atcSpatialStage").locator('[data-item="t-subject"]')).to_be_visible()
            loc("atcSpatialUp").click()
            checks.append("Desktop direct long-press grouping and undo")
        loc("atcSpatialStage").locator('[data-item="f-analyze"]').click()
        expect(loc("atcSpatialTitle")).to_have_text("Investigate")
        loc("atcSpatialStage").locator('[data-item="f-pattern"]').click()
        expect(loc("atcSpatialTitle")).to_have_text("Letter paths")
        loc("atcSpatialArrange").click()
        loc("atcSpatialName").fill("Synthetic test folder")
        loc("atcSpatialAddFolder").click()
        expect(loc("atcSpatialArrangeList")).to_contain_text("Synthetic test folder")
        loc("atcSpatialArrangeList").locator("button").filter(has_text="Synthetic test folder").click()
        loc("atcSpatialArrangeList").get_by_role("button",name="Move Synthetic test folder earlier",exact=True).click()
        loc("atcSpatialArrange").click()
        loc("atcSpatialView").click()
        expect(loc("atcSpatialStage")).to_have_attribute("data-view","grid")
        loc("atcSpatialUp").click()
        expect(loc("atcSpatialTitle")).to_have_text("Investigate")
        loc("atcStylePanel").locator("summary").click()
        loc("atcStylebackdrop").select_option("violet")
        loc("atcStyleicons").select_option("jade")
        expect(loc("atcSpatial")).to_have_attribute("data-backdrop","violet")
        expect(loc("atcSpatial")).to_have_attribute("data-icons","jade")
        loc("atcSpatialUndo").click()
        expect(loc("atcSpatial")).to_have_attribute("data-icons","pearl")
        expect(loc("atcSpatial")).to_have_attribute("data-backdrop","violet")
        loc("atcSpatialLegacy").click()
        expect(loc("atcSpatial")).to_be_visible()
        checks.append("Nonmodal home, optional help, search, nested folders, create, reorder, style mixing, undo and legacy controls")
        expect(loc("aesHandle")).to_have_attribute("aria-expanded","true")
        expect(loc("aesPanel")).to_be_visible()
        box=loc("aesHandle").bounding_box()
        assert box and box["width"]>=44 and box["height"]>=44,box
        assert box["x"]>=-1 and box["y"]>=-1 and box["x"]+box["width"]<=width+1 and box["y"]+box["height"]<=height+1,box
        assert loc("aesHandle").locator("i").count()==8
        loc("aesClose").click()
        expect(loc("aesPanel")).not_to_be_visible()
        command("Open Genesis 1:1")
        expect(loc("status")).to_have_text("Loaded 1 verses.")
        loc("reader").locator(".wordInspect").first.click()
        expect(loc("atcContextApprentice")).to_be_visible()
        loc("atcContextApprentice").locator("summary").click()
        expect(loc("atcContextValue")).to_contain_text("913")
        loc("atcContextActions").get_by_role("button",name="Follow these letters",exact=True).click()
        expect(loc("atcContextPlan")).to_contain_text("No search runs automatically")
        loc("atcContextCancel").click()
        expect(loc("atcContextReview")).not_to_be_visible()
        loc("atcContextActions").get_by_role("button",name="Follow these letters",exact=True).click()
        loc("atcContextApply").click()
        expect(loc("sequenceCartography")).to_be_visible()
        expect(loc("target")).to_have_value("בראשית")
        expect(loc("stride")).to_have_value("1")
        expect(loc("export")).to_be_disabled()
        expect(loc("atcCurrentScope")).to_contain_text("Gen.1.1")
        checks.append("Optional Apprentice review, cancel and source-bound preparation without search")
        loc("atcTraceOpen").click()
        expect(loc("atcTraceCoordinate")).to_contain_text("Gen.1.1 · word 1")
        loc("atcTracePad").locator('[data-direction="4"]').click()
        expect(loc("atcTraceResults")).to_contain_text("913")
        loc("atcTracePad").locator('[data-direction="0"]').click()
        expect(loc("atcTraceRoute")).to_have_text("S → N")
        loc("atcTraceUndo").click()
        expect(loc("atcTraceRoute")).to_have_text("S")
        loc("atcTraceReset").click()
        expect(loc("atcTraceRoute")).to_have_text("At the origin")
        if not mobile:
            loc("atcTraceSVG").scroll_into_view_if_needed()
            b=loc("atcTraceSVG").bounding_box()
            x,y=b["x"]+b["width"]/2,b["y"]+b["height"]/2
            page.mouse.move(x,y)
            page.mouse.down()
            page.mouse.move(x,y-b["height"]*100/320,steps=8)
            page.mouse.move(x,y,steps=8)
            page.mouse.move(x+b["width"]*100/320,y,steps=8)
            page.mouse.up()
            expect(loc("atcTraceRoute")).to_have_text("N → E")
        loc("atcTraceClose").click()
        checks.append("Source-bound directional word observations, ordered route and undo; desktop pointer trace")
        loc("atcCalm").check()
        expect(page.locator("html")).to_have_attribute("data-atc-calm","true")
        checks.append("Compass keyboard operation, viewport fit and quiet atmosphere")
        assert not errors,errors
        assert not outside,outside
        return {"status":"PASS","viewport":[width,height],"checks":checks}
    finally:
        ctx.close()

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--runtime-root",required=True,type=Path)
    p.add_argument("--report",required=True,type=Path)
    p.add_argument("--chromium")
    a=p.parse_args()
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(a.runtime_root.resolve())))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    report={"schema":"aes.atc.premium-browser-acceptance/1","status":"FAIL","runs":[],"microphone":"not exercised"}
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=a.chromium)
            try:
                report["browser"]=browser.version
                for w,h,m in [(1280,900,False),(390,844,True),(844,390,True)]:
                    report["runs"].append(qualify(browser,f"http://127.0.0.1:{server.server_port}",w,h,m))
                report["status"]="PASS"
            finally:
                browser.close()
    except Exception as exc:
        report["error"]=repr(exc)
        raise
    finally:
        server.shutdown()
        server.server_close()
        a.report.write_text(json.dumps(report,indent=2)+"\n",encoding="utf-8")
if __name__=="__main__":main()
