"""Test self-contained volumes. With no arguments check every published chapter ZIP.
For a staging check, supply chapter pairs, e.g. --preview 1 5 6 9.
Tests serve only the files in each volume, at a temporary loopback address.
"""
import argparse,importlib.util,threading,os,sys,tempfile,zipfile,csv
from pathlib import Path
from contextlib import contextmanager
from playwright.sync_api import sync_playwright
from materials import items_for, filehash, PACK, COLLECTION, divide
@contextmanager
def isolated(ids,preview):
    label=COLLECTION+f'-第{ids[0]:02}至{ids[-1]:02}章'
    with tempfile.TemporaryDirectory(dir='work',prefix='volume-') as td:
        folder=(Path(td)/label).resolve()
        if preview:
            for key,val in items_for(ids,dry=True).items():
                dest=folder/key
                dest.parent.mkdir(parents=True,exist_ok=True)
                if isinstance(val,bytes):dest.write_bytes(val)
                else:os.link(val,dest)
        else:
            with zipfile.ZipFile(PACK/(label+'.zip'))as z:
                for k in z.namelist():
                    assert k.startswith(label+'/') and '..'not in Path(k).parts
                z.extractall(td)
            for line in (folder/'文件校验.sha256').read_text().splitlines():
                sha,key=line.split('  ',1)
                assert filehash(folder/key)==sha,key
        assert (folder/'本机播放.py').read_bytes()==Path('guide/offline.py').read_bytes()
        # Validate both common players and the tabular handouts against this volume.
        paths=[x for x in (folder/'顺序播放.m3u8').read_text().splitlines()if not x.startswith('#')]
        assert len(paths)==len(ids) and all((folder/p).is_file()for p in paths)
        assert sorted((folder/'章节').glob('*.mp4'))==[folder/p for p in paths]
        for table in (folder/'目录').glob('*.tsv'):
            with table.open(encoding='utf-8-sig') as f:
                rows=list(csv.DictReader(f,delimiter='\t'))
                assert rows and all(int(row['章号'])in ids for row in rows),table
        spec=importlib.util.spec_from_file_location('viewer',folder/'本机播放.py')
        viewer=importlib.util.module_from_spec(spec)
        sys.dont_write_bytecode=True
        spec.loader.exec_module(viewer)
        with viewer.create(folder,0)as web:
            th=threading.Thread(target=web.serve_forever,daemon=True)
            th.start()
            try:yield f'http://127.0.0.1:{web.server_port}/'
            finally:web.shutdown();th.join(timeout=10)

def exercise(browser,ids,url):
    page=browser.new_page(viewport=dict(width=390,height=855),locale='zh-CN')
    page.set_default_timeout(70000)
    err=[]
    page.on('request',lambda r:err.append(r.url)if not r.url.startswith((url,'data:','blob:'))else None)
    page.on('response',lambda r:err.append((r.status,r.url[:100]))if r.status>=400 else None)
    page.on('pageerror',lambda e:err.append(str(e)))
    other=1 if ids[0]!=1 else 24
    # An older volume may have saved an unavailable chapter in the same browser.
    page.add_init_script(f'''if(!localStorage.getItem('zx.longform.v1'))localStorage.setItem('zx.longform.v1',
       JSON.stringify({{chosen:{other},positions:{{0:592000,1:1611000,8:15000}},marks:{{1:true}},
       question:{{19:"redo"}},stars:[[{other},0,'旧标记'],[0,592000,'宣传片'],[1,1611000,'三问快测']]}}))''')
    try:
        page.goto(url+'选课.html#chapter='+str(other),wait_until='domcontentloaded')
        page.wait_for_selector('.tile')
        first,last=ids[0],ids[-1]
        assert page.evaluate('valid')==ids and page.evaluate('active')==first
        assert not page.is_visible('#spot') and page.is_hidden('#warning')
        assert page.locator('.tile').count()==len(ids)
        # The 48 s field exercise in Chapter 1 moved a saved review. The player
        # updates it once even if Chapter 1 is in another volume on this origin.
        for i in range(2):
            if i:
                page.reload(wait_until='domcontentloaded')
                page.wait_for_selector('.tile')
            assert page.evaluate('[state.edition,state.positions[0],state.positions[1],state.positions[8],state.marks[1],state.question[19],state.stars.map(s=>s[1])]')==[2,592000,1659000,15000,True,'redo',[0,592000,1659000]]
            assert page.evaluate('savedSpots().length')==int(1 in ids)
            assert page.evaluate('savedSpots().every(x=>x[0]===1&&x[2]==="三问快测")')
        assert page.evaluate('visualIndex.length>0&&visualIndex.every(([n])=>hasFilm(n))')
        assert page.evaluate('Object.keys(stops).map(Number)')==ids
        assert page.evaluate("Object.values(stops).flat().every(([,end,id])=>hasFilm(tasks[id][0])&&end<films[tasks[id][0]].duration)")
        assert page.evaluate('document.querySelectorAll(".tile img").length')==len(ids)
        assert page.evaluate("buildHits('第"+str(other)+"章').length===0")
        assert page.evaluate("buildHits('第"+str(first)+"章').every(x=>x.n==="+str(first)+")")
        assert page.evaluate("['项目','成本','PV','PDF 347','采购','职业道德'].flatMap(buildHits).every(x=>hasFilm(x.n))")
        for m in ['high','itto','outline','exam','stars','quiz','all']:
            page.locator('[data-action="mode"][data-id="'+m+'"]').click()
            check=page.evaluate("""() => [document.documentElement.scrollWidth-innerWidth,
              Array.from(document.querySelectorAll('[data-film]')).filter(b=>!hasFilm(+b.dataset.film)).length]""")
            assert check==[0,0],(m,check)
            if m=='quiz':
                assert page.locator('.listnav button').count()==len(ids)*3
                page.locator('[data-filter="type"]').select_option('all')
                assert page.evaluate('pool().every(i=>hasFilm(tasks[i][0]))')
                assert page.locator('[data-filter="chapter"] option').count()==len(ids)+1
        page.set_viewport_size(dict(width=1280,height=866))
        for n in ids:
            page.locator('.tile[data-film="'+str(n)+'"]').click()
            page.wait_for_function('n=>active===n&&!v.paused&&v.readyState>1&&v.videoWidth===1920&&v.currentTime>0.01',arg=n)
            page.evaluate('v.pause()')
            assert page.locator('#paper').get_attribute('href')=='学习手册.pdf#page='+str(n+2)
            assert page.locator('#sub').get_attribute('href')==page.evaluate('films[active].sub')
        page.locator('#cues button').last.click()
        page.wait_for_function('()=>!v.paused&&v.readyState>=2&&v.currentTime>=films[active].cues.at(-1)[0]/1000-.2')
        page.evaluate('v.currentTime=v.duration-.65')
        page.wait_for_selector('#complete:not([hidden])')
        assert page.locator('#forward').inner_text()=='复习本章三问'
        page.locator('#forward').click()
        assert page.evaluate('practice.n')==last and page.locator('.listnav button').count()==3
        assert not err,err
        print('Verified',ids,'chapters, filters, cues, playback, review and independent materials',flush=True)
    except Exception:
        print('Failed',ids,err,flush=True)
        page.screenshot(path='work/volume-error.png')
        raise
    finally:page.close()
if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--preview',action='store_true')
    ap.add_argument('limits',type=int,nargs='*')
    args=ap.parse_args()
    assert len(args.limits)%2==0
    sets=list(zip(args.limits[::2],args.limits[1::2]))or list(divide())
    with sync_playwright()as pw:
        browser=pw.chromium.launch(headless=True,executable_path=os.environ.get('CHROME','/usr/bin/chromium'),
            args=['--no-first-run','--disable-background-networking','--disable-dev-shm-usage','--mute-audio'])
        for l,r in sets:
            ids=list(range(l,r+1))
            with isolated(ids,args.preview)as host:exercise(browser,ids,host)
        browser.close()
