"""本地学习入口。静态链接可在关闭脚本的浏览器中直接打开。"""
from base64 import b64encode
from html import escape
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath
import re
import json

ENTRY='从这里开始.html'
TITLE='小约的项目课'
SCREEN='按顺序看全套.html'
BOOK='workbook.pdf'
SCHEDULE='半小时课表.pdf'
TABLE='全套影片时间表.tsv'
CHECKSUM='交付校验码.sha256'
LOGBOOK='三馆项目档案.html'
STYLES={'web':'离线课堂','video':'影片与练习','library':'全套学习资料'}
PACKS={
    '离线课堂':'动画、配音、讲义、答题、学习计划和进度备份',
    '全套视频':'先导、正课、选修和贯通练习共 78 部 MP4，附全套短片的内置动画',
    '概念辨析':'189 段，对照 537 个容易混淆的术语',
    '再问一步':'191 段，用新情境解释判断和计算',
    '按页推演':'788 段，覆盖正文第 1–730 页。另有 788 段细看在随包网页播放',
    '分步精讲':'487 段，拆解 402 个正文学习项',
    '变式练习':'76 段，换个条件再判断一次',
    '章末解题':'238 段，按教材章号和题号核对'
}

def art(path):
    fmt='svg+xml' if path.suffix=='.svg' else 'webp'
    return f'data:image/{fmt};base64,'+b64encode(path.read_bytes()).decode('ascii')

def link(url,caption,cls='',download=False):
    style=' class="'+cls+'"' if cls else ''
    attr=' download' if download else ''
    return '<a href="'+escape(url)+'"'+style+attr+'>'+escape(caption)+'</a>'

def duration(seconds):
    n=round(seconds/60)
    h,m=divmod(n,60)
    return (f'{h} 小时 'if h else '')+(f'{m} 分钟'if m else '')

def packlist(index,packages):
    """只引用核对过的实际包名和字节数。"""
    entries={p['path']:int(p['bytes'])for p in packages}
    assert len(packages)==len(entries)==18
    def view(path,caption,description):
        size=entries.pop(path)
        assert size>0
        number=f'{size/1e9:.2f} GB' if size>=1_000_000_000 else f'{size/1e6:.1f} MB'
        return ('<a class="download" href="'+escape(path)+'" download><span>'+escape(caption)+
                '<small>'+escape(description)+'</small></span><strong>'+number+' ↓</strong></a>')
    packs=''.join(view(f'{TITLE}-{kind}.zip',kind,explanation) for kind,explanation in PACKS.items())
    stages=''
    for st in index['stages'][:10]:
        k=st['id']
        ids=[f['id']for f in index['films']if f['stage']==k or k==10 and f['stage']==11]
        name=f"{k:02d} {st['name']}"
        span=f'{ids[0]}-{ids[-1]}'
        notes='，含先导片' if k==1 else '，含第 76 集选修' if k==10 else ''
        stages+=view(f'分阶段视频/{name}（{span}）.zip',name,'第 '+span+' 集'+notes)
    assert not entries
    return ('<section id="packs" class="section"><h2>带到另一台设备</h2>'
            '<p class="desc">想跟着做题，先选“离线课堂”。用播放器看正课，选“全套视频”或分阶段下载。'
            '六种配套短片另有独立字幕版 MP4。按需取用，不必重复下载。'
            '完整解压后打开 index.html。大于 4 GB 的包需要支持 ZIP64 的解压工具和能存放大文件的磁盘。</p>'
            '<div class="packages">'+packs+'<details><summary>按阶段取正课 · 10 个压缩包</summary>'+stages+
            '</details></div><p class="desc">'+link(CHECKSUM,'核对全部 230 部影片和 18 个包的 SHA-256')+'</p></section>')

def logbook(index,web):
    """在全套资料所在目录直接打开，所有影片链接都使用原有的集号和时间。"""
    raw=(web/'logbook-data.js').read_text(encoding='utf-8')
    assert raw.startswith('window.RouteLogbookData=')
    records=json.loads(raw.split('=',1)[1].strip().rstrip(';'))
    assert [r['id'] for r in records]==[f['id'] for f in index['films']]
    keys={'id','title','stage','question'}
    films=[{k:f[k] for k in sorted(keys)} for f in index['films']]
    stages=[dict(id=s['id'],name=s['name'])for s in index['stages']]
    units={}
    for r in records:
        u=index['units'][r['code']]
        assert u['film']==r['id'] and r['code'] not in units
        units[r['code']]={k:u[k] for k in ('name','at','chapter','from') if k in u}
        f=index['films'][int(r['id'])-1]
        script=(web/'films'/(r['id']+'.js')).read_text(encoding='utf-8')
        movie=json.loads(script.split(']=',1)[1].strip().rstrip(';'))
        assert movie['id']==f['id'] and movie['duration']==f['duration']
        assert next(n['at'] for n in movie['nodes'] if n['code']==r['code'])==u['at']
        prev=0
        for p in r['spots']:
            a,b=p['a'],p['b']
            assert 1<=a<=b<=len(movie['subs'])
            assert prev<=p['at']==movie['subs'][a-1][0]<p['until']==movie['subs'][b-1][1]<=f['duration']
            prev=p['until']
    assert len(units)==76 and sum(len(r['spots'])for r in records)==40
    plan=json.dumps(dict(films=films,stages=stages,units=units),ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
    read=lambda name:(web/name).read_text(encoding='utf-8')
    fields={'__THEME__':read('course.css'),'__LOG_CSS__':read('logbook.css'),
            '__ICONS__':'/*\n'+read('LUCIDE-LICENSE.txt')+'\n*/\n'+read('icons.js'),
            '__RECORDS__':raw,'__LOGBOOK__':read('logbook.js'),'__ROUTE__':plan}
    template=Path(__file__).with_name('logbook.html').read_text(encoding='utf-8')
    for name,data in fields.items():
        assert template.count(name)==1 and '</script' not in data.lower() and '</style' not in data.lower()
        template=template.replace(name,data)
    assert 'src="' not in template and not re.search(r'__[A-Z_]+__',template)
    return template.encode('utf-8')

def build(index,web,mode,packages=None):
    is_web=mode=='web'
    library=mode=='library'
    assert mode in STYLES and library==bool(packages)
    prefix=TITLE+'/' if library else ''
    workbook=prefix+BOOK
    def course(fragment):
        return prefix+'index.html#'+fragment
    def watch(i):
        return course('focus/film/'+i) if is_web and i!='76' else course('film/76') if is_web else prefix+SCREEN+'#film/'+i
    def ref(name,fragment):
        return course(fragment) if is_web else prefix+name+'.html#'+fragment
    core=[f for f in index['films']if f['stage']<=10]
    names=re.findall(r"\bsheet:\s*'([^'\n]+)'",(web/'practice.js').read_text(encoding='utf-8'))
    assert len(core)==75 and len(names)==10
    stages=[]
    for stage in index['stages'][:10]:
        k=stage['id']
        group=[f for f in core if f['stage']==k]
        a,b=group[0]['id'],group[-1]['id']
        runtime=duration(sum(f['duration']for f in group))
        challenge=course('practice/'+str(k)) if is_web else workbook+'#page='+str(2*k+2)
        notes=workbook+'#page='+str(24+k)
        steps=[]
        for f in group:
            i=f['id']
            clock='%02d:%02d'%divmod(round(f['duration']),60)
            steps.append(f'<li><a class="lesson" href="{watch(i)}"><b>{i}</b><span>'+escape(f['title'])+
                         '<small>'+escape(f['question'])+f'</small></span><time>{clock}</time></a></li>')
        image=art(web/'art'/(a+'.webp'))
        stages.append(f'<li class="stage"><div class="row"><div><p class="meta"><b>阶段 {k:02d}</b>'
                      f'<span>{a}–{b} 集 · 约 {runtime}</span></p><h3>'+link(watch(a),stage['name']+' ›')+
                      f'</h3></div><img src="{image}" loading="lazy" alt="" width="384" height="216"></div>'
                      '<p class="goal">'+escape(stage['goal'])+'</p><div class="task">'+
                      link(ref('阶段导览','tour/'+str(k)),'先看导览')+link(challenge,'实作 · '+names[k-1])+link(notes,'核对第 '+str(24+k)+' 页')+
                      '</div><details><summary>展开本阶段 '+str(len(group))+' 集</summary><ol class="lessons">'+
                      ''.join(steps)+'</ol></details></li>')
    chapters=[]
    for ch in index['toc'][:24]:
        n=ch['n']
        last=max(index['units'][c]['film'] for c in ch['units'])
        assert 1<=int(last)<=75
        texts=(link(ref('分步精讲',f'details/chapter/{n}'),'分步精讲'),
               link(ref('按页推演',f'pages/chapter/{n}'),'按页推演'),
               link(ref('按页推演',f'zoom/chapter/{n}'),'细看'),
               link(ref('章末解题',f'exercises/{n}'),'章末解题'))
        title=link(course('chapter/'+str(n)),ch['name']) if is_web else escape(ch['name'])
        chapters.append(f'<li><b>{n:02d}</b><strong>{title}</strong><span class="byline">第 {last} 集后复习</span>'
                        '<div class="pages">'+''.join(texts)+'</div></li>')
    assert len(chapters)==24
    extra=('<div class="plus"><span><b>选修 · 第 76 集</b>　职业道德与专业英语</span>'
           '<div class="row">'+link(watch('76'),index['films'][-1]['title']+' ›')+'</div></div>')
    if is_web:
        actions=link(course('mastery'),'全书精学 · 开始或继续','primary')+link(course('welcome'),'先看导学 · 02:39')
        first=('<h2>今天先用 15 分钟，分清上线与成功</h2>'
               '<p>进入全书精学，展开“这次有多少时间？”，选 15 分钟，点“按计划开始”。'
               '第 01 集后先答题，再看逐页推演和分步精讲。结束时合上讲义，说说为什么系统上线了，读者还会排队。</p>'
               '<p>想讲完一节就答一道题，在播放器下打开“边看边练”。选错可以回放这节课，也可以先看错题补讲。已经做对的题会跳过。</p>'
               '<p>在全书精学中，勾选“连播到练习前”可以连续看本组讲解。片尾有 3 秒可以选择停下来。'
               '时间充裕时可改选 30、45 或 60 分钟。展开“剩余课表”看各阶段的学习次数、实作和章末题。只想先理清全局，可从“按顺序学”看正课，做每集两题和阶段实作。'
               '两条路线共用当前浏览器的进度，换设备前先导出记录。</p><div class="row">'+
               link(course('learn'),'按顺序学')+link(course('book'),'教材索引')+
               link(course('mine'),'学习记录')+link(workbook,'44 页学习手册')+link('timetable.pdf','半小时课表')+'</div>')
    else:
        actions=link(watch('00'),'先看导学 · 02:39','primary')+link(prefix+SCREEN,'接着上次放映看')
        first=('<h2>先试着给馆长一个答案</h2>'
               '<p>系统按时上线，读者却仍要排队 8 分钟。项目算成功吗？先看导学和第 01 集，再打开手册第 4 页，写下你会检查的数字。</p>'
               '<p>“按顺序看全套”把正课和短片连成 2,057 段。遇到练习先暂停作答，勾选连播也会在阶段末停下。'
               '“正课与自测”可逐集答题，两处的记录各自保存。'+
               ('想按时间安排学习、保留全部答题进度，可解压下方的“离线课堂”。' if library else '')+
               '</p><div class="row">'+link(watch('01'),'从第 01 集看起')+link(prefix+'index.html','正课与自测')+
               link(workbook,'44 页学习手册')+link(prefix+'动手推演.html','动手推演')+
               link(prefix+'贯通练习.html','49 个过程练习')+link(prefix+TABLE,'影片时间表')+'</div>')
    if library:
        first+='<p>'+link(SCHEDULE,'打印半小时课表')+'。按课表学完一行就打勾，分 133 次走完精学路线。课表中的课堂链接需要联网和访问权限。</p>'
    if is_web or library:
        first+='<p>看到不同的数字时，打开'+link(course('logbook/01') if is_web else LOGBOOK,'三馆项目档案')+'，核对本集用的是哪组条件。还能按记录追到前面的依据和后面的用法。</p>'
    fieldwork=course('fieldwork') if is_web else prefix+'书车结业推演.html'
    extra+=('<div class="plus"><span><b>结业推演 · 选做</b>　试开周末书车，判断何时能再开一条线</span>'
            '<div class="row">'+link(fieldwork,'挑战 24 站 ›')+'</div></div>')
    fields={
        'KIND':STYLES[mode],'BRAND':art(web/'brand.svg'),'BANNER':art(web/'art/banner.webp'),
        'ACTIONS':actions,'FIRST':first,'STAGES':''.join(stages),'EXTRA':extra,
        'DURATION':'约 '+duration(sum(f['duration']for f in core)),
        'ZOOM':link(ref('按页推演','zoom'),'788 段细看'),
        'RECALL':link(ref('按页推演','pages/cards'),'合书回想')+'，也可以从'+link(ref('按页推演','pages/retry'),'再练清单')+'里选题',
        'CHAPTERS':''.join(chapters),'PACK_LINK':link('#packs','离线包')if library else '',
        'PACKS':packlist(index,packages) if library else ''
    }
    template=Path(__file__).with_name('start.html').read_text(encoding='utf-8')
    assert set(re.findall(r'__([A-Z_]+)__',template))==set(fields)
    return re.sub(r'__([A-Z_]+)__',lambda m:fields[m[1]],template).encode('utf-8')

class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.targets=[]
        self.ids=set()
        self.art=0

    def handle_starttag(self, tag, attrs):
        opts=dict(attrs)
        assert tag not in ('script','iframe','link','form','base')
        assert not any(k.lower().startswith('on')for k in opts)
        if 'id'in opts:
            assert opts['id'] not in self.ids
            self.ids.add(opts['id'])
        if tag=='img':
            assert re.fullmatch(r'data:image/(?:webp|svg\+xml);base64,[A-Za-z0-9+/]+=*',opts['src'])
            assert 'alt'in opts
            self.art+=1
        if tag=='a':
            self.targets.append(opts['href'])

def check(html,available,mode):
    assert mode in STYLES
    library=mode=='library'
    web=mode=='web'
    p=Links()
    p.feed(html.decode('utf-8'));p.close()
    assert p.art==12 and {'top','route','book'}<=p.ids
    assert ('packs'in p.ids)==library
    names=set(available)
    movies=set()
    tours=[]
    reviews=set()
    sections={'pages/chapter/':set(),'zoom/chapter/':set(),'details/chapter/':set(),'exercises/':set()}
    pdf=set()
    prefix=TITLE+'/'if library else ''
    for href in p.targets:
        path,_,dest=href.partition('#')
        if not path:
            assert dest in p.ids
            continue
        assert str(PurePosixPath(path))==path and '..' not in PurePosixPath(path).parts
        assert path in names and not path.startswith('/') and '\\'not in path,path
        if not dest:continue
        if path==prefix+BOOK:
            assert re.fullmatch(r'page=\d{1,2}',dest)
            pdf.add(int(dest.split('=')[1]))
            continue
        if web:assert path=='index.html'
        if re.fullmatch(r'tour/(?:[1-9]|10)',dest):
            assert path==('index.html' if web else prefix+'阶段导览.html')
            tours.append(int(dest.split('/')[1]))
            continue
        if dest in ('pages/cards','pages/retry','zoom'):
            assert path==('index.html' if web else prefix+'按页推演.html')
            reviews.add(dest)
            continue
        if web and dest=='logbook/01':continue
        if web and dest in ('mastery','learn','mine','book','welcome','fieldwork'):continue
        film=re.fullmatch(r'(focus/)?film/(\d\d)',dest)
        if film:
            assert bool(film[1])==(web and film[2]!='76')
            if not web:assert path==prefix+SCREEN
            movies.add(film[2])
            continue
        if web and re.fullmatch(r'(chapter|practice)/[1-9][0-9]?',dest):continue
        key,sub=dest.rsplit('/',1)
        sections[key+'/'].add(int(sub))
        if not web:assert path==prefix+{'pages/chapter':'按页推演','zoom/chapter':'按页推演','details/chapter':'分步精讲','exercises':'章末解题'}[key]+'.html'
    assert ('index.html#fieldwork' if web else prefix+'书车结业推演.html') in p.targets
    assert tours==list(range(1,11))
    assert reviews=={'pages/cards','pages/retry','zoom'}
    assert movies=={f'{n:02d}'for n in range(1 if web else 0,77)}
    assert all(s==set(range(1,25))for s in sections.values())
    assert pdf==set(range(25,35))|(set() if web else set(range(4,23,2)))
    if web:assert 'index.html#logbook/01' in p.targets
    if web:assert 'timetable.pdf' in p.targets
    if library:assert LOGBOOK in p.targets and SCHEDULE in p.targets
    if library:assert len(set(t for t in p.targets if t.endswith('.zip')))==18
    return len(p.targets)
