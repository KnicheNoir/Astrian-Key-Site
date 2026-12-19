from playwright.sync_api import sync_playwright
from pathlib import Path
import os
root=Path(__file__).resolve().parent
with sync_playwright() as engine:
    browser=engine.chromium.launch(executable_path=os.getenv('AES_CHROMIUM'),args=['--no-sandbox'])
    for width in [320,1366]:
        p=browser.new_page(viewport=dict(width=width,height=720))
        errors=[]
        p.on('pageerror',lambda e:errors.append(e))
        p.set_default_timeout(3000)
        p.route('**/data/Gen.json',lambda route:route.fulfill(path=os.getenv('AES_GENESIS',str(root/'data/Gen.json')),content_type='application/json'))
        p.route("http://atc.test/*",lambda r:r.fulfill(path=str(root/r.request.url.split("/")[-1])))
        p.goto("http://atc.test/index.html")
        p.wait_for_function("!document.getElementById('load').disabled")
        L=p.locator
        p.evaluate("""()=>{document.getElementById('book').value='Gen';document.getElementById('scope').value='chapter';document.getElementById('load').click()}""")
        p.wait_for_function("document.querySelectorAll('#reader .wordInspect').length>7")
        word=L('#reader .wordInspect').nth(1)
        L("#aesHandle").press("Enter")
        L("#aesFan").get_by_text("Explore").click()
        L("#aesFan").get_by_text("Read").click()
        word.click()
        L('#aesHandle').press('Enter')
        L('#ahqiStudy > summary').click()
        out=L('#ahqiFinding')
        for j,expected in enumerate(['7–9','ברא','H1254','HVqp3ms','203','28 letters','No other','3 ·']):
            L('#ahqiChoices button').nth(j).click()
            result=out.inner_text()
            print(width,j,result)
            assert expected in result and '2701' in result and 'word 2 ' in result
            assert L('#aesHandle i').nth(j).get_attribute('data-active') is not None
        L('#ahqiVerse').select_option('Gen.1.3')
        L('#ahqiWord').select_option('3')
        L('#ahqiChoices button').nth(6).click()
        print(out.inner_text())
        assert 'positions 6' in out.inner_text()
        p.wait_for_function("ahqiProgress.textContent.includes('8 of 8')")
        panel=L('#ahqiCompare')
        assert 'Identical lexical IDs — supported within verse' in panel.text_content()
        assert 'Matching annotations' in panel.inner_text()
        panel.locator('summary').click()
        assert 'Source spelling different' in panel.inner_text()
        links=L('#ahqiElsewhere')
        assert '0 matches' in links.inner_text()
        assert len(p.workers)==2
        assert L('#aesHandle i[data-result=match]').count()==1
        p.evaluate("""()=>{for(const i of [3,5,3,5,0]){
          ahqiWord.selectedIndex=i;ahqiWord.dispatchEvent(new Event('change'))
        }}""")
        p.wait_for_function("ahqiProgress.textContent.includes('8 of 8')")
        assert 'word 1 ·' in out.inner_text() and 'No other' in out.inner_text()
        assert L('#aesHandle i[data-result=match]').count()==0
        assert panel.is_hidden()
        L('#ahqiVerse').select_option('Gen.1.29')
        L('#ahqiWord').select_option('8')
        panel.locator('summary').click()
        assert '2 with differing annotations' in panel.inner_text()
        assert panel.inner_text().count('Grammar code different')==2
        assert 'H2232' in panel.inner_text() and 'H2233' in panel.inner_text()
        import json
        assert 'Identical lexical IDs — contradicted' in panel.inner_text(),panel.inner_text()
        with p.expect_download() as download:
            panel.get_by_text('Export comparison').click()
        record=json.loads(download.value.path().read_text())
        assert record['verseGematria']==6158 and len(record['occurrences'])==4
        panel.get_by_text('Inspect word 10' ,exact=True).click()
        p.wait_for_function("ahqiProgress.textContent.includes('8 of 8')")
        assert 'word 10 ·' in out.inner_text() and 'positions 9, 23, 24' in out.inner_text()
        panel.locator('summary').click()
        for change in ['none','source','position','verdict']:
            candidate=json.loads(json.dumps(record))
            if change=='source':candidate['source']['blob']='0'*40
            if change=='position':candidate['occurrences'][0]['word']=8
            if change=='verdict':candidate['sameMorphology']='supported within verse'
            panel.locator('input').set_input_files(dict(name='check.json',mimeType='application/json',buffer=json.dumps(candidate,sort_keys=True).encode()))
            panel.get_by_text('Verified against' if change=='none' else 'Rejected.').wait_for()
        links.locator('summary').click()
        assert '2 matches' in links.inner_text()
        assert links.inner_text().count('Lexical IDs same')==2
        assert '5165' in links.inner_text() and '4335' in links.inner_text()
        links.get_by_text('Gen.1.11 · word 8').click()
        p.wait_for_function("ahqiProgress.textContent.includes('8 of 8')")
        assert 'No other' in out.inner_text() and '5165' in out.inner_text()
        assert panel.is_hidden()
        links.locator('summary').click()
        assert '5 matches' in links.inner_text()
        assert links.inner_text().count('Lexical IDs different')==2
        links.get_by_text('Gen.1.29 · word 9').click()
        p.wait_for_function("ahqiProgress.textContent.includes('8 of 8')")
        assert 'Gen.1.29 · word 9' in out.inner_text()
        assert '2 with differing annotations' in panel.inner_text()
        p.keyboard.press('Escape')
        p.evaluate("document.getElementById('chapter').dispatchEvent(new Event('change'))")
        p.wait_for_function("document.querySelector('#ahqiFinding').textContent.includes('Load a passage')")
        if not os.getenv('AES_GENESIS'):
            p.route('**/data/*.json',lambda r:r.fulfill(path=str(root/'data'/r.request.url.split('/')[-1]),content_type='application/json'))
            p.evaluate("""()=>{book.value='Torah';scope.value='all';document.getElementById('load').click()}""")
            p.wait_for_function("document.getElementById('pageInfo').textContent.includes('5853')",timeout=15000)
            L('#aesHandle').press('Enter')
            L('#ahqiVerse').select_option('Gen.1.29')
            L('#ahqiWord').select_option('8')
            links.get_by_text('27 matches in other verses').click(timeout=10000)
            links.locator('select').select_option('Exod')
            assert 'No matches' in links.inner_text()
            links.locator('select').select_option('Deut')
            links.get_by_text('Deut.28.38 · word 1').click()
            p.wait_for_function("ahqiProgress.textContent.includes('8 of 8')")
            print(out.inner_text())
            assert 'Deut.28.38 · word 1' in out.inner_text()
            assert L('#ahqiVerse').input_value()=='Deut.28.38'
            links.locator('summary').click()
            links.locator('select').select_option('Gen')
            links.get_by_text('Gen.1.29 · word 9').click()
            p.wait_for_function("ahqiFinding.textContent.includes('Gen.1.29 · word 9')")
            # Independent reference over source word tokens, excluding only the active verse.
            import re
            expected={}
            verses=set()
            for path in sorted((root/'data').glob('*.json')):
                if not re.fullmatch(r'[A-Za-z0-9]+',path.stem):
                    continue
                data=json.loads(path.read_text(encoding='utf8'))
                if not isinstance(data,dict) or 'rows' not in data:
                    continue
                hits=[]
                for ref,words in data['rows']:
                    assert ref.startswith(path.stem+'.') and ref not in verses
                    verses.add(ref)
                    for ordinal,item in enumerate(words,1):
                        if ref!='Gen.1.29' and re.sub('[^א-ת]','',item[0])=='זרע':
                            hits.append(f'{ref} · word {ordinal} · {item[0]}')
                expected[path.stem]=hits
            assert len(expected)==39
            total=sum(map(len,expected.values()))
            print(width,len(verses),total,{k:len(v) for k,v in expected.items()})
            p.evaluate("""()=>{book.value='Tanakh';scope.value='all';document.getElementById('load').click()}""")
            p.wait_for_function("n=>!document.getElementById('load').disabled && rows.length===n",arg=len(verses),timeout=45000)
            L('#ahqiVerse').select_option('Gen.1.29')
            L('#ahqiWord').select_option('8')
            links.get_by_text(f'{total} matches in other verses').click(timeout=30000)
            picker=links.locator('select')
            assert picker.locator('option').count()==40
            for key,hits in expected.items():
                picker.select_option(key)
                assert picker.locator('option:checked').inner_text()==f'{key} · {len(hits)}'
                more=links.get_by_text('Show more matches',exact=True)
                while more.count():
                    more.click()
                assert links.locator('article button').all_text_contents()==hits,key
                if not hits:
                    assert 'No matches' in links.inner_text()
            last=next(h for h in expected['1Sam'] if h.startswith('1Sam.2.31 · word 8 ·'))
            picker.select_option(last.split('.')[0])
            while links.get_by_text('Show more matches',exact=True).count():
                links.get_by_text('Show more matches',exact=True).click()
            links.get_by_text(last,exact=True).click()
            p.wait_for_function("ref=>ahqiVerse.value===ref && ahqiProgress.textContent.includes('8 of 8')",arg=last.split()[0])
            assert 'word 8 ·' in out.inner_text() and '3585' in out.inner_text()
            L('#ahqiChoices button').nth(2).click()
            assert 'H2220' in out.inner_text()
            print(out.inner_text())
        assert not errors,errors
        print('PASS')
