"""Offline integration tests for the viewing aid. Does not visit the live web site."""
from produce import *
from playwright.sync_api import sync_playwright
import threading, importlib.util
from contextlib import contextmanager
guide=(D/'选课.html').resolve().as_uri()
directory=Path('work/qa')
directory.mkdir(exist_ok=True)
@contextmanager
def local_fixture():
    """Exercise the helper delivered with the media, with no access outside this folder."""
    spec=importlib.util.spec_from_file_location('local_playback', (D/'本机播放.py').resolve())
    helper=importlib.util.module_from_spec(spec)
    sys.dont_write_bytecode=True
    spec.loader.exec_module(helper)
    with helper.create(D.resolve(),0) as server:
        th=threading.Thread(target=server.serve_forever,daemon=True)
        th.start()
        try:yield f'http://127.0.0.1:{server.server_port}/'
        finally:
            server.shutdown()
            th.join(timeout=20)

def run(pw):
    browser=pw.chromium.launch(headless=True,executable_path=os.getenv('CHROME','/usr/bin/chromium'),
        args=['--no-first-run','--disable-background-networking','--disable-dev-shm-usage','--mute-audio'])
    desktop=browser.new_context(viewport=dict(width=1440,height=980),offline=guide.startswith('file:'),locale='zh-CN')
    tab=desktop.new_page()
    tab.set_default_timeout(55000)
    errors=[];requests=[];messages=[]
    tab.on('console',lambda msg:messages.append(msg.text[:220]) if msg.type=='error' else None)
    tab.on('response',lambda r:messages.append((r.status,r.url[:180])) if r.status>=400 else None)
    tab.on('pageerror',lambda q:errors.append(str(q)))
    tab.on('request',lambda r:requests.append(r.url[:200]) if not r.url.startswith(('blob:','file:','data:',guide.rsplit('/',1)[0]+'/')) else None)
    def check_no_overflow():
        spill=tab.evaluate("""() => [document.documentElement.scrollWidth-innerWidth,...Array.from(document.querySelectorAll('.panel,.item,.title,.tile,.testcard,.screen,.bar,#results,.footrow')).filter(x=>x.offsetWidth>0&&x.scrollWidth>x.clientWidth+3).map(x=>[x.tagName,x.className,x.scrollWidth-x.clientWidth])]""")
        assert spill==[0],spill
    try:
        tab.goto(guide,wait_until='domcontentloaded')
        tab.wait_for_function('document.querySelectorAll(".tile").length===24')
        tab.wait_for_function('document.querySelector(".tile img").naturalWidth>200')
        assert tab.locator('#episode').inner_text().strip().endswith('信息化发展')
        print('initial',tab.title(),len(errors),len(messages),flush=True)
        check_no_overflow()
        assert tab.evaluate("Math.abs(document.querySelector('#outline').clientHeight-document.querySelector('.watcharea').clientHeight)<5")
        tab.screenshot(path=str(directory/'desktop.jpg'),quality=90)
        def action(key,idx=None):
            tab.locator('[data-action="'+key+'"]'+('[data-id="'+str(idx)+'"]'if idx is not None else '')).first.click()
        def mode(name):action('mode',name)
        def search(query):
            tab.locator('#find').fill(query)
            tab.locator('#find').press('Enter')
            tab.wait_for_selector('#results:not([hidden])')
        def assert_play(n,t):
            assert tab.locator('#paper').get_attribute('href')=='学习手册.pdf#page='+str(n+2 if n else 39)
            tab.wait_for_function('() => active==='+str(n)+'&&v.readyState>=2&&v.currentTime>='+str(max(0,t/1000-.4))+'&&!v.paused')
            diff=tab.evaluate('() => [v.currentTime, v.videoWidth, v.videoHeight,v.error?.code||0]')
            assert diff[0]-t/1000<12 and diff[1:]==[1920,1080,0],(diff,n,t)
            tab.evaluate('v.pause()')
            return diff[0]
        ms=tab.evaluate('() => films[1].cues[2][0]')
        assert tab.locator('#cues .flag').count()==3
        tab.locator('[data-cue="2"]').click()
        print('seek',round(assert_play(1,ms),2),flush=True)
        tab.locator('#rate').select_option('1.5')
        assert tab.evaluate('v.playbackRate')==1.5
        tab.locator('#mark').click()
        mode('stars')
        assert tab.locator('.clip').count()==1
        tab.locator('#captionBtn').click()
        assert tab.locator('#lines button').count()==len(j('work/plans/Ch01.captions.json'))==455
        tab.locator('#captionBtn').click()
        mode('all')
        tab.locator('.tile[data-film="7"]').click()
        print('switch',round(assert_play(7,0),3),flush=True)
        case=tab.locator('#cues .caseJump').first
        assert tab.locator('#cues .caseJump').count()==4
        case_ms=int(case.get_attribute('data-start'))
        case.click()
        print('jump to case',round(assert_play(7,case_ms),3),flush=True)
        assert tab.locator('#cues .caseJump[aria-current="step"]').count()==1
        assert '案例高频' in tab.locator('#line').inner_text()
        search('PDF 347')
        assert '10.9' in tab.locator('#results').inner_text()
        assert '印刷第 332 页' in tab.locator('#results').inner_text()
        assert tab.locator('#results [data-film="0"]').count()==1
        search('10.7.2')
        assert '制订进度计划' in tab.locator('#results button.result').first.inner_text()
        search('第 7 章')
        assert tab.locator('#results [data-film="7"]').count()==len(j('work/plans/Ch07.markers.json'))==11
        assert tab.locator('#results [data-film="7"]').filter(has_text='考点加练').count()==1
        search('CPI')
        assert tab.locator('#results button.result').count()>0
        assert tab.evaluate('Object.keys(db.visual).length===25 && visualIndex.length>=2000')
        for word,num in [('蒙特卡洛',15),('外部失败成本',12),('安全审计',23)]:
            assert tab.evaluate("([q,n])=>buildHits(q).some(t=>t.n===n&&t.cat.startsWith('画面文字'))",[word,num]),word
        if '--full' in sys.argv:
            search('蒙特卡洛')
            ans=tab.locator('#results button[data-film="15"]').filter(has_text='画面文字').first
            pos=int(ans.get_attribute('data-start'))
            ans.click()
            print('jump to visual term',round(assert_play(15,pos),2),flush=True)
        search('1.2.1')
        exp=tab.evaluate("at('1.2.1')[1]")
        tab.locator('#results button.result').first.click()
        print('search',round(assert_play(1,exp),3),flush=True)
        mode('high')
        assert tab.locator('.item').count()==13
        check_no_overflow()
        tab.screenshot(path=str(directory/'focus.jpg'),quality=88)
        mode('itto')
        assert tab.locator('section.details .sheet').count()==147
        tab.locator('[data-filter="group"]').select_option('监控过程组')
        assert tab.locator('section.details').count()==12
        tab.locator('summary').first.click()
        mode('outline')
        assert tab.locator('details.item .sheet').count()==271
        assert tab.locator('details.item .sheet [data-film]').count()==405
        mode('exam')
        tab.locator('[data-filter="year"]').select_option('2022')
        assert tab.locator('.item').count()>0 and '旧大纲时期' in tab.locator('.item').first.inner_text()
        tab.locator('[data-filter="year"]').select_option('全部')
        tab.locator('[data-filter="exam"]').select_option('论文')
        assert tab.locator('.item').count()==13
        mode('quiz')
        assert tab.locator('.listnav button').count()==72
        assert tab.locator('.answer').count()==0
        action('show')
        assert '比特' in tab.locator('.answer').inner_text()
        action('rank','redo')
        action('more')
        assert tab.locator('.answer').count()==0
        tab.locator('[data-filter="type"]').select_option('check')
        assert tab.locator('.listnav button').count()==428
        correct=tab.evaluate('tasks[practice.visible][7]')
        action('answer',(correct+1)%3)
        assert tab.locator('.wrong').count()==tab.locator('.correct').count()==1
        action('more')
        action('answer',tab.evaluate('tasks[practice.visible][7]'))
        assert tab.locator('.wrong').count()==0
        tab.locator('[data-filter="type"]').select_option('test')
        assert tab.locator('.listnav button').count()==260
        tab.locator('[data-filter="type"]').select_option('redo')
        assert tab.locator('.listnav button').count()==2
        action('quiz',1)
        action('show')
        action('rank','good')
        action('more')
        assert tab.locator('.listnav button').count()==1
        for category,count,token in [('process',49,'章程'),('goal',39,'60%'),('desk',234,'不确定性'),('field',83,'载体')]:
            tab.locator('[data-filter="type"]').select_option(category)
            assert tab.locator('.listnav button').count()==count
            assert not tab.locator('.answer').count()
            assert not tab.locator('.option').count()
            action('show')
            assert token in tab.locator('.answer').inner_text()
        tab.locator('[data-filter="type"]').select_option('all')
        assert tab.locator('.listnav button').count()==1165
        tab.locator('[data-filter="chapter"]').select_option('7')
        assert 0<tab.locator('.listnav button').count()<100
        print('practice, reviews and indices passed',flush=True)
        tab.reload(wait_until='domcontentloaded')
        assert tab.evaluate('state.stars.length')==1 and tab.locator('#rate').input_value()=='1.5'
        assert tab.is_visible('#resume')
        # Check card wrapping, inputs and results at narrow widths without a hosted preview.
        for width,height in [(390,844),(320,744),(768,1024),(908,865),(1280,840)]:
            tab.set_viewport_size(dict(width=width,height=height))
            tab.evaluate('window.scrollTo(0,0)')
            mode('all')
            tab.evaluate('window.scrollTo(0,0)')
            check_no_overflow()
            if width in (390,768):
                tab.screenshot(path=str(directory/('home-'+str(width)+'.jpg')),quality=90)
            for key in ['high','itto','outline','exam','quiz','stars']:
                mode(key);check_no_overflow()
                if key=='quiz' and width==390:
                    tab.screenshot(path=str(directory/'quiz-mobile.jpg'),quality=90)
            search('挣值')
            check_no_overflow()
            tab.keyboard.press('Escape')
            tab.locator('#how').click()
            assert tab.is_visible('#info')
            tab.keyboard.press('Escape')
            print('viewport',width,height,'ok',flush=True)
        if titlepath(j('work/plans/Promo.json')).exists():
            tab.locator('#spot').click()
            assert_play(0,0)
            tab.locator('[data-cue="17"]').click()
            assert_play(0,tab.evaluate('films[0].cues[17][0]'))
            tab.locator('#spot').click()
            assert_play(1,0)
        tab.locator('#rate').select_option('0.75')
        assert tab.evaluate("v.playbackRate===0.75&&document.querySelector('#rate').value==='0.75'")
        tab.locator('#review').click()
        assert tab.locator('.listnav button').count()==3
        assert tab.evaluate("practice.n===1&&practice.type==='review'&&v.paused")
        tab.locator('[data-action="show"]').click()
        assert tab.locator('.answer').count()==1
        mode('all')
        tab.evaluate("v.currentTime=v.duration-0.8")
        tab.evaluate("v.play().catch(()=>{})")
        tab.wait_for_selector('#complete:not([hidden])')
        check_no_overflow()
        assert tab.locator('#forward').inner_text()=='接着看第 2 章'
        if titlepath(j('work/plans/Ch02.json')).exists():
            tab.locator('#forward').click()
            assert_play(2,0)
            assert tab.is_hidden('#complete')
            tab.locator('#review').click()
            assert tab.evaluate("practice.n===2&&practice.type==='review'")
        print('review and next chapter ok',flush=True)
        exercise_stops(tab,mode,check_no_overflow,'--full' in sys.argv)
        if '--full' in sys.argv:
            tab.set_viewport_size(dict(width=1360,height=960))
            mode('all')
            for n in range(1,25):
                tab.locator('.tile[data-film="'+str(n)+'"]').click()
                assert_play(n,0)
                assert tab.locator('#cues .flag').count()==3
                if tab.locator('#cues .caseJump').count():
                    clip=tab.locator('#cues .caseJump').last
                    time=int(clip.get_attribute('data-start'))
                    clip.click()
                    assert_play(n,time)
                    assert '案例高频' in tab.locator('#line').inner_text()
                ms=tab.evaluate("films["+str(n)+"].cues.at(-1)[0]")
                tab.locator('#cues button').last.click()
                p=assert_play(n,ms)
                print('full',n,'end chapter',round(p,2),flush=True)
        assert not errors and not requests and not messages,(errors,requests,messages)
    finally:
        print('errors',errors,requests,messages,flush=True)
        if not tab.is_closed():
            tab.screenshot(path=str(directory/'latest.jpg'),quality=86)
        browser.close()
def exercise_stops(tab,mode,check_no_overflow,all_films):
    """Check the real media clock, marks shared with practice, seeking and next question."""
    mode('all')
    assert tab.evaluate('Object.values(stops).flat().length')==1116
    assert tab.evaluate("Object.values(stops).flat().every(([ts,end,id])=>ts<end-1100&&ts>tasks[id][1]+950)")
    assert tab.locator('#pauseAt').get_attribute('aria-pressed')=='false'
    tab.set_viewport_size(dict(width=390,height=844))
    tab.locator('#pauseAt').click()
    def reach(k,rate='1',n=1):
        tab.locator('#rate').select_option(rate)
        t,e,i=tab.evaluate("([n,k])=>stops[n].find(row=>tasks[row[2]][3]===k)",[n,k])
        tab.evaluate("([n,point])=>load(n,point-890,true,false)",[n,t])
        tab.wait_for_function("id=>stopped===id&&v.paused&&!$('think').hidden",arg=i,timeout=55000)
        current=tab.evaluate('v.currentTime*1000')
        assert t-6<current<e,(i,t,current,e)
        assert tab.locator('#thinkQuestion').text_content()==tab.evaluate('i=>tasks[i][5]',i)
        assert '先想一想' in tab.locator('#line').inner_text()
        assert not tab.locator('#thinkResult').inner_text().strip()
        check_no_overflow()
        print('pause',k,'rate',rate,'lead',round(e-current),'ms',flush=True)
        return i,e
    i,t=reach('check','2')
    correct=tab.evaluate('i=>tasks[i][7]',i)
    tab.locator('#thinkActions button').nth((correct+1)%3).click()
    assert tab.evaluate('i=>state.question[i]',i)=='redo'
    assert '再想一步' in tab.locator('#thinkResult').inner_text()
    assert tab.locator('#thinkActions button:disabled').count()==3
    check_no_overflow()
    tab.locator('#think').screenshot(path=str(directory/'pause-mobile.jpg'),quality=90)
    tab.locator('#explain').click()
    tab.wait_for_function('t=>!v.paused&&v.currentTime*1000>t',arg=t)
    assert tab.is_hidden('#think')
    i,t=reach('test','1.5')
    tab.locator('#thinkActions button').nth(tab.evaluate('i=>tasks[i][7]',i)).click()
    assert tab.evaluate('i=>state.question[i]',i)=='good'
    assert '答对了' in tab.locator('#thinkResult').inner_text()
    i,t=reach('desk','0.75')
    tab.locator('#thinkActions button').click()
    assert '参考答案' in tab.locator('#thinkResult').inner_text()
    tab.locator('#thinkActions button').last.click()
    assert tab.evaluate('i=>state.question[i]',i)=='redo'
    tab.locator('#thinkActions button').first.click()
    assert tab.evaluate('i=>state.question[i]',i)=='good'
    tab.set_viewport_size(dict(width=1280,height=866))
    if all_films:
        i,t=reach('goal','2',18)
        assert '60%' not in tab.locator('#thinkQuestion').inner_text()
        tab.locator('#thinkActions button').click()
        assert '60%' in tab.locator('#thinkResult').inner_text()
    i,t=reach('field','2',1)
    assert '载体' not in tab.locator('#thinkQuestion').inner_text()
    tab.locator('#thinkActions button').click()
    assert '载体' in tab.locator('#thinkResult').inner_text()
    check_no_overflow()
    i,t=reach('review','1.25',7)
    tab.locator('.watcharea').screenshot(path=str(directory/'pause-desktop.jpg'),quality=90)
    tab.locator('#pauseAt').click()
    tab.wait_for_function('t=>!v.paused&&v.currentTime*1000>t',arg=t)
    assert tab.is_hidden('#think') and not tab.evaluate('state.pauseAt')
    tab.evaluate("v.pause();load(1,0,false,false)")
    print('Timed exercises, answers and resume passed',flush=True)

if __name__=='__main__':
    if '--file' in sys.argv:
        with sync_playwright() as pw:run(pw)
    else:
        with local_fixture() as host:
            guide=host+'选课.html'
            with sync_playwright() as pw:run(pw)
