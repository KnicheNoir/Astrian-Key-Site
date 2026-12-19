from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as engine:
    browser=engine.chromium.launch(executable_path=os.getenv('AES_CHROMIUM'),args=['--no-sandbox'])
    for reduced in ['no-preference','reduce']:
        page=browser.new_page(viewport={'width':390,'height':844},reduced_motion=reduced)
        page.goto(Path(__file__).resolve().with_name('index.html').as_uri())
        handle=page.locator('#aesHandle')
        assert handle.locator('i').count()==8
        handle.press('Enter')
        page.wait_for_timeout(450)
        page.locator('#aesHelpOpen').click()
        page.wait_for_timeout(450)
        for selector in ['#aesHelpDialog','#aesPanel']:
            page.keyboard.press('Escape')
            el=page.locator(selector)
            state=el.evaluate("""e=>{let s=getComputedStyle(e);return [s.display,s.animationName,s.maskImage,s.pointerEvents]}""")
            print(reduced,selector,state)
            if reduced=="reduce":
                assert state[:2]==["none","none"]
            else:
                assert state[1]=="ahqiCamouflage" and "gradient" in state[2] and state[3]=="none"
            page.wait_for_timeout(430)
            assert not el.is_visible()
        handle.press('Enter')
        page.wait_for_timeout(400)
        page.locator('#aesClose').click()
        handle.press('Enter')
        page.wait_for_timeout(430)
        assert page.locator('#aesPanel').is_visible()
        assert not page.locator('#aesPanel').evaluate('e=>e.inert')
        page.close()
