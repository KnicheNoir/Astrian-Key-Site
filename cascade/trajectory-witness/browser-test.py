"""Run with Playwright plus local Chromium. URL defaults to local HTTP server."""
from playwright.sync_api import sync_playwright
import json, os, sys
base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8774/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['CHROMIUM'],args=['--no-sandbox'])
 for w,h in [(1440,900),(390,844),(844,390)]:
  c=b.new_context(viewport={'width':w,'height':h},has_touch=w<900,accept_downloads=True)
  page=c.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(base+'traversal-lab.html');page.get_by_role('link',name='Explore the actual 88-constellation Path Witness instrument').click()
  page.wait_for_function("document.getElementById('valid').textContent.includes('/')",timeout=10000)
  assert page.locator('#identity').inner_text()=='5' and page.locator('#physical').inner_text()=='5'
  assert 'NO LIFT' in page.locator('#routeResult').inner_text()
  page.locator('#serpens').click();assert page.locator('#identity').inner_text()=='0' and page.locator('#physical').inner_text()=='2'
  page.locator('#exclude').check();assert page.locator('#physical').inner_text()=='3'
  page.locator('#percas').click();assert page.locator('#physical').inner_text()=='1'
  page.locator('#audit').click();assert 'mixed: 408' in page.locator('#auditResult').inner_text() and 'invalid: 1,355' in page.locator('#auditResult').inner_text()
  with page.expect_download() as d:page.locator('#export').click()
  r=json.load(open(d.value.path()));assert r['observation']['physicalDistance']==1 and r['observation']['physical']==['PER','CAS']
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(w,page.evaluate('document.documentElement.scrollWidth'))
  assert not errors,errors
  c.close();print(w,h,'passed all control checks')
 print('Chromium',b.version);b.close()
