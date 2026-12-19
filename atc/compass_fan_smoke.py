"""Run with Python Playwright and Chromium. Set AES_CHROMIUM for a system binary."""
import os
from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('AES_CHROMIUM'),args=['--no-sandbox'])
 for width,height in [(320,568),(390,844),(1366,768)]:
  p=b.new_page(viewport=dict(width=width,height=height),has_touch=True,reduced_motion='reduce' if width==390 else 'no-preference')
  p.set_default_timeout(2000)
  errors=[]
  p.on('pageerror',lambda error: errors.append(error))
  p.goto(Path(__file__).resolve().with_name('index.html').as_uri())
  L=p.locator
  h=L('#aesHandle')
  h.tap()
  L('#aesFan').wait_for()
  print(width,L('#aesFan').inner_text(),L('#aesPanel').bounding_box())
  for group in ['Explore','Analyze','Create']:
   L('#aesFan').get_by_text(group).click()
   print(L('#aesFan').inner_text())
   L('#aesFanBack').click()
  L('#aesFan').get_by_text('Explore').click()
  L('#aesFan').get_by_text('Read').click()
  assert p.url.endswith('#territory'),p.url
  p.wait_for_timeout(400)
  h.click(delay=600)
  assert L('#aesPanel').is_visible()
  p.keyboard.press('Escape')
  L('#aesPanel').wait_for(state='hidden')
  h.dblclick()
  assert L('#aesDock').get_attribute('data-compact')=='true'
  h.press('Enter')
  L('#aesHelpOpen').click()
  L('#aesHelpDialog').wait_for()
  p.keyboard.press('Escape')
  p.keyboard.press('Escape')
  box=h.bounding_box()
  p.mouse.move(box['x']+15,box['y']+15);p.mouse.down();p.mouse.move(32,32,steps=8);p.mouse.up()
  assert h.bounding_box()['x']<40
  h.tap();L('#aesPanel').wait_for();p.wait_for_timeout(350)
  for selector in ['#aesPanel','#aesFan button','#aesClose']:
   for el in L(selector).all():
    r=el.bounding_box();assert r['x']>=0 and r['y']>=0 and r['x']+r['width']<=width and r['y']+r['height']<=height,r
  assert not errors,errors
  print('PASS')
  p.close()
