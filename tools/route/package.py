"""生成无需服务器的离线课堂，以及配有片内检索和播放列表的 MP4 包。"""
import argparse
import start
import csv
from hashlib import sha256
from io import StringIO
import json
from pathlib import Path, PurePosixPath
import re
from shutil import disk_usage
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED, ZIP_STORED

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'exports'
NAME='小约的项目课'
PRODUCT=OUT/NAME
GUIDES=ROOT/'信息系统项目管理师'/NAME
WEB=ROOT/'web'/'route'
CACHE=ROOT/'tools'/'local'/'route'/'verified'
BASE='https://zhixu-pm-route.lattercroft2.chatgpt.site/'
CHAPTERS='https://zhixu-pm-motion.lattercroft2.chatgpt.site/'
MAIN='https://zhixu-ruankao-studio.lattercroft2.chatgpt.site/'
INDEX=json.loads((WEB/'index-data.js').read_text(encoding='utf-8').split('=',1)[1].strip().rstrip(';'))
FILMS=INDEX['films']
assert [f['id'] for f in FILMS]==[f'{i:02d}'for i in range(1,77)]
UNITS=INDEX['units']
TERMS=json.loads((WEB/'terms.js').read_text(encoding='utf-8').split('=',1)[1].strip().rstrip(';'))
assert len(TERMS)==537
TRANSFER=json.loads((WEB/'transfer.js').read_text(encoding='utf-8').split('=',1)[1].strip().rstrip(';'))
assert set(TRANSFER)=={f['id']for f in FILMS}
REMEDIES=json.loads((WEB/'mistakes.js').read_text(encoding='utf-8').split('=',1)[1].strip().rstrip(';'))
assert len(REMEDIES)==581 and sum(bool(v)for q in REMEDIES.values()for v in q['hints'])==1162
STAGES=INDEX['stages']
CASES=json.loads((WEB/'cases.js').read_text(encoding='utf-8').split('=',1)[1].strip().rstrip(';'))
assert len(CASES)==191
MICROS=json.loads((WEB/'concepts.js').read_text(encoding='utf-8').split('=',1)[1].strip().rstrip(';'))
assert len(UNITS)==433 and len(STAGES)==11
URL=re.compile(r'\]\(([^()\n]*)\)')
HASHES='校验码.sha256'
INFONAME='打开前请读.txt'
COVER=WEB/'art'/'mark.webp'

def clock(sec):
    return '%02d:%02d'%divmod(int(sec),60)

def digest(v):
    if isinstance(v,bytes):return sha256(v).hexdigest()
    with v.open('rb')as f:return hash_stream(f)

def hash_stream(f):
    h=sha256()
    while True:
        part=f.read(1024**2)
        if not part:return h.hexdigest()
        h.update(part)

def voice():
    with (ROOT/'docs/route-voice.tsv').open(encoding='utf-8') as f:
        d={r['path']:(int(r['bytes']),r['sha256']) for r in csv.DictReader(f,delimiter='\t')}
    assert set(d)=={'voice/'+f['id']+'.m4a' for f in FILMS}|{'voice/00.m4a'}
    return d

def checked_video(f,audio):
    k=f['id']
    video=PRODUCT/'视频'/(k+'.mp4')
    record=CACHE/(k+'.json')
    assert record.is_file(),f'第 {k} 集尚未执行 verify.cjs'
    note=json.loads(record.read_text(encoding='utf-8'))
    assert note['id']==k and note['bytes']==video.stat().st_size
    assert digest(video)==note['sha256']
    parts=[6,note['sha256'],audio['voice/'+k+'.m4a'][1],digest(WEB/'films'/(k+'.js')),
           digest(GUIDES/'字幕'/(k+'.srt')),digest(WEB/'movie.js')]
    if k=='00':parts.append(digest(WEB/'welcome-art.js'))
    key=digest(json.dumps(parts,separators=(',',':')).encode())
    assert key==note['signature'],f'第 {k} 集在校验后更改，须重新检查'
    return video

def zip_entry(z,name,v):
    key=PurePosixPath(name)
    assert name and str(key)==name and not key.is_absolute()and '..'not in key.parts and '\\'not in name
    item=ZipInfo(name,date_time=(2026,1,1,0,0,0))
    item.external_attr=0o100644<<16
    item.compress_type=ZIP_STORED if key.suffix in {'.m4a','.webp','.pdf'} else ZIP_DEFLATED
    raw=v if isinstance(v,bytes) else v.read_bytes()
    assert raw and len(raw)<2**31-1
    # 每集独立压缩。读取图片、字幕或选集页无需解压其它影片。已有校验通过的整包保持不变。
    z.writestr(item,raw,compresslevel=4 if key.suffix=='.mp4' else None)
    return digest(raw)

def listing(sums):
    return ''.join(f'{sums[k]}  {k}\n' for k in sorted(sums)).encode()

def test_archive(dest,content,sums=None):
    with ZipFile(dest)as z:
        names=z.namelist()
        assert len(names)==len(set(names))==len(content)+1
        assert set(names)==set(content)|{HASHES}
        recorded=z.read(HASHES)
        expected=sums or {k:digest(v)for k,v in content.items()}
        assert recorded==listing(expected)
        # Reading to the end checks CRC as well as matching the per-file SHA-256.
        for k,h in expected.items():
            with z.open(k)as f:assert hash_stream(f)==h,k
    print(dest.name,len(content),'项',dest.stat().st_size,'字节。全部文件读取、CRC 与 SHA-256 核对通过。')

def archive(dest,content,check=False):
    if check:return test_archive(dest,content)
    assert HASHES not in content and 'index.html'in content
    need=sum(len(v) if isinstance(v,bytes) else v.stat().st_size for v in content.values())
    if dest.exists():
        try:return test_archive(dest,content)
        except (AssertionError,KeyError):pass
    free=disk_usage(dest.parent).free
    # 同卷写入后原子替换。为文件系统和并行输出保留至少 128 MiB，计入未压缩体积。
    if free<need+128*1024**2:raise OSError('当前目录空间不足，请调整输出位置')
    tmp=dest.with_suffix('.zip.part')
    sums={}
    with ZipFile(tmp,'w',allowZip64=True)as z:
        for k in sorted(content):
            sums[k]=zip_entry(z,k,content[k])
        zip_entry(z,HASHES,listing(sums))
    test_archive(tmp,content,sums)
    tmp.replace(dest)
    print('已写入',dest)

def film_data(k):
    full=(WEB/'films'/(k+'.js')).read_text(encoding='utf-8')
    return json.loads(full[full.index('={')+1:].strip().rstrip(';'))

def validate_web(data):
    assert {'logbook.js','logbook-data.js','logbook.css'}<=set(data)
    assert {'closeups.js','closeups.css','closeup-art.js','closeups-data.js'}<=set(data)
    assert {'overview.js','overview.css','overview-art.js','overview-data.js'}<=set(data)
    assert {'fieldwork.js','fieldwork.css','fieldwork-art.js','fieldwork-data.js'}<=set(data)
    assert {'still.css','still.js','in-film.css','in-film.js','course.js','explanations.js','explain-art.js','explain.js','mastery.css','mastery.js','checkpoint-stories.js','checkpoints.js','checkpoints.css','checkpoint-art.js','lab.css','lab.js','lab-art.js','lab-scenes.js','remedy.css','remedy.js','mistakes.js','repair-art.js','page-stories.js','page-recall.js','pages.js','pages.css','page-art.js','handoff.js','handoff-art.js','relay.js','relay.css','welcome-art.js','films/00.js','course.css','index.html','index-data.js','search.js','movie.js','practice.js','player.js','notebook.js','variant.js','variant.css','transfer.js','lens.js','concepts.js','lens-art.js','cases.js','case-art.js','lens.css','workbook.pdf','terms.js','read-index.js','brand.svg'}<=set(data)
    assert set(re.findall(r'(?:href|src)="([^"#:]+)"',(WEB/'index.html').read_text(encoding='utf-8')))<=set(data)
    for k,(size,h)in voice().items():
        assert data[k].stat().st_size==size and digest(data[k])==h,k
    for f in FILMS:
        k=f['id']
        assert {f'art/{k}.webp',f'films/{k}.js',f'notes/{k}.js',f'voice/{k}.m4a'}<=set(data)
    with (ROOT/'docs/workbooks.tsv').open(encoding='utf-8') as t:
        sheets={a['path']:a for a in csv.DictReader(t,delimiter='\t')}
        for name in ['workbook.pdf','timetable.pdf']:
            row=sheets['web/route/'+name]
            assert data[name].stat().st_size==int(row['bytes']) and digest(data[name])==row['sha256'],name
    for k in data:
        assert Path(k).suffix in {'.html','.js','.webp','.m4a','.pdf','.svg','.css','.txt'}
        assert not any(x.startswith('.')for x in Path(k).parts)

def learner_notes(variant):
    online=variant=='web'
    lessons={p.name:p.read_text(encoding='utf-8')for p in GUIDES.glob('*.md')}
    edits={
      '../../web/route/index.html':'index.html',
      '../../web/route/workbook.pdf':'workbook.pdf',
      '../趣味讲义-从入门到精通/README.md':CHAPTERS,
      '../README.md':MAIN+'#pm/major',
      '../精炼讲义.md':MAIN+'#pm/major/deep',
      '../考试大纲.md':CHAPTERS+'#outline',
    }
    links={}
    for name,s in lessons.items():
        s=s.split('\n## 配套资料\n',1)[0].rstrip()+'\n'
        for a,b in edits.items():s=s.replace(']('+a+')',']('+b+')')
        if online:
            s=s.replace(']('+BASE+'#','](index.html#')
        else:
            s=s.replace('本地课堂','离线影片目录')
            s=re.sub(r'\]\('+re.escape(BASE)+r'#film/(\d{2})/([\d.]+)\)',r'](index.html#film/\1/\2)',s)
            s=s.replace(']('+BASE+'#unit/','](index.html#unit/').replace(']('+BASE+'#change/','](index.html#change/')
            s=s.replace(']('+BASE+'#route)','](index.html)').replace(']('+BASE+'#welcome)','](视频/00.mp4)')
            s=s.replace(']('+BASE+'#case','](index.html#case')
            s=s.replace(']('+BASE+'#details','](分步精讲.html#details').replace(']('+BASE+'#explain/','](分步精讲.html#explain/')
            s=s.replace(']('+BASE+'#zoom','](按页推演.html#zoom')
            s=s.replace(']('+BASE+'#study/','](按页推演.html#study/').replace(']('+BASE+'#pages','](按页推演.html#pages')
            s=s.replace(']('+BASE+'#page/','](按页推演.html#explain/')
            if name=='按页找课.md':
                s=s.replace('点随课问题查看讲义','点随课问题展开分步解释').replace('[在课堂中输入页码]('+BASE+'#book)','[在本地输入页码](按页推演.html)')
            s=s.replace(']('+BASE+'#lab','](动手推演.html#lab')
            s=s.replace(']('+BASE+'#exercises','](章末解题.html#exercises').replace(']('+BASE+'#solve/','](章末解题.html#solve/')
            s=s.replace(']('+BASE+'#tour/','](阶段导览.html#tour/')
            s=s.replace(']('+BASE+'#fieldwork','](书车结业推演.html#fieldwork')
            s=s.replace(']('+BASE+'#relay','](贯通练习.html#relay')
            s=s.replace(']('+BASE+'#concept','](index.html#concept').replace(']('+BASE+'#term/','](index.html#term/')
        if name=='README.md':
            intro='本包内的本地课堂、手册、字幕和索引可离线使用。原逐章讲义视频与完整考试大纲链接需要联网。' if online else '本包可离线打开 index.html。正文中的片名和小节回看链接在本地打开，阶段实作等课堂功能需要联网。'
            s=s.replace('# 小约的项目课\n','# 小约的项目课\n\n'+intro+'\n',1)
        for url in URL.findall(s):
            path=url.split('#')[0]
            assert not path.startswith(('.', '/')) and (path.startswith('https://')or path in lessons or path in {'workbook.pdf','index.html','视频/00.mp4','贯通练习.html','书车结业推演.html','阶段导览.html','分步精讲.html','按页推演.html','动手推演.html','章末解题.html',''}or path.startswith('字幕/')),(name,url)
        links[name]=s.encode()
    assert len(links)==12
    return links

def srt_files(films):
    return {'字幕/'+f['id']+'.srt':GUIDES/'字幕'/(f['id']+'.srt')for f in films}

def info(online,films):
    a,b=films[0]['id'],films[-1]['id']
    text='小约的项目课   /   信息系统项目管理师   /   第 4 版学习路线\n\n'
    text+=f'本包包含第 {a} 至 {b} 集，共 {len(films)} 集。请将整个压缩包解压到本地文件夹，保持相对位置。\n'
    text+='配套动画里的算式和关系图可以点“逐步看图”放大。点字幕对照画面，点返回保留暂停位置。\n'
    if films==FILMS:
        text+='第一次学习，请打开 从这里开始.html。按十个阶段选择正课，或按教材章号回看精讲、逐页推演和解题。\n'
        text+='每个阶段可先看一段无声导览，跟着一条取书提醒做决定。带着问题看正课，自己试答后再展开思路。\n'
        if not online:text+='打开 阶段导览.html 可在十段之间切换，点题下的时间回到正课。导览、实作有各自的练习数据。\n'
        text+='主线每集配一道可改条件的“动手推演”。先选答案，再看小约按条件演示。答完两组不同条件，可以比较两次结果。\n'
        if not online:
            text+='要依次学完全部影片，请打开 按顺序看全套.html。先导片、正课和 49 个过程练习由本包内的 MP4 播放，其余短片内置动画。\n'
            text+='可单独看一段，或勾选阶段内连播。默认在章末、变式和过程练习揭晓答案前停下。请在每阶段结束后做手册实作。\n'
            text+='放映进度单独保存。全套影片时间表.tsv 对照 230 个 MP4 的 2,057 个片段。帧从零计，每秒 24 帧。\n'
        if not online:text+='打开 动手推演.html 或从第 01–75 集下方进入。独立 MP4 不包含可调控件。\n'
        text+='“章末解题”按第 4 版的 24 章编排，共 238 项三步讲解，可按题号、页码和知识点查找。\n'
        if not online:text+='打开 章末解题.html 可离线观看并核对，练习另有按章合并的独立 MP4 包。\n'
        text+='“分步精讲”把 402 个正文学习项拆成 487 段无声动画，共 1,700 个动作。可逐步暂停或从全景回顾。\n'
        if not online:text+='也可单独打开 分步精讲.html，或从第 01–74 集下方进入。可直接观看内置动画，另有按章整理的字幕版 MP4。\n'
        text+='“按页推演”对应第 4 版正文 1–730 页。788 段无声字幕动画可按需选看，不计入主线进度。\n'
        text+='按页推演另有 788 段“细看”，由网页离线绘制。查教材用语或页码，播放后换个条件再答一次。\n'
        text+='在“按页推演”里点“合书回想”，用另一道题检验自己的判断。点“还想再练”可存入再练清单，观看记录单独保存。\n'
        if not online:text+='打开 按页推演.html，输入页码、知识点或小节号。也可从第 01–74 集的“按页推演”进入。\n'
        text+='看完第 75 集后，选做“书车结业推演”。每站先做两个判断，再看演示，换个条件想一想。保存首次和最近一次提交。\n'
        if not online:text+='打开 书车结业推演.html，24 段无声动画直接在浏览器播放。记录保存在当前浏览器中。\n'
        text+='学完第 59 集后可做“49 个过程贯通练习”。11 段无声动画按情境停下，答完再继续。\n'
        if not online:text+='打开 贯通练习.html 可逐段答题、回看正课。单独观看请开 视频/49个过程贯通练习.mp4，含作答时间与解析。\n'
    if online:
        text+='本包另含 2 分 39 秒先导片。第一次来，可点首页的“先看导学”，从片里的难题跳到对应正课。\n'
        text+="""
用现代浏览器打开 index.html。音轨、动画、随课讲义和练习都在包内，无须登录。
首页“按顺序学”从主线最早尚未完成的视频、课后题或阶段实作继续。也可以按兴趣跳集。
“全书精学”会接着安排本集相关的短片、推演、随堂题和整章练习。两条路线共用原有记录。
想预估全程时间，可在“这次有多少时间？”中选时长，再展开“剩余课表”。另附 半小时课表.md，按从头开始、每次 30 分钟列出 133 次学习的起点和终点。
timetable.pdf 是 17 页可打印、可勾选的半小时课表。PDF 内的链接和二维码会打开私人课堂，需要联网和访问权限。离线跳转可用 半小时课表.md。
勾选“连播到练习前”，同组未看过的讲解短片会顺次播放。片尾留 3 秒，点“先停在这里”可以停下来想一想。
“这次有多少时间？”可安排 15、30、45 或 60 分钟。先看预计学到哪儿，再点“按计划开始”。关掉页面后可以继续本次计划，最后一步留一分钟回想。取消计划不会清空已学记录。
点“看清这一步”（小屏点“看图”）或按 V，暂停放大图表，按字幕逐句定位。返回时保留原进度。
在互动课堂的播放器下方打开“边看边练”。它会在一节讲完时暂停，答对的题会自动跳过。答错可以点“看错题补讲”或“回看本节”，再试一次。赶时间就点“稍后再做，继续播放”。答案和随课讲义同步，跳过不会记分。
581 道选择题都能按选错的选项查看补讲。可从“学习记录 → 错题复习”回到原题再答。
从第 01 集开始。每一阶段结束后进入“三馆实作”，先答题再对照参考解法。第 75 集结束主线，第 76 集为选修。
短片可从本集下方的“概念辨析”、术语表或全站检索打开。189 段无声动画均含字幕，选看不改变正课进度。
“学习记录”会尝试保存到当前浏览器。不同设备、网页地址或本地目录的记录彼此独立，请主动导出和导入。
如果浏览器限制本地文件或 AAC 播放，完整解压后改用支持本地媒体的浏览器，或在 MP4 资料包中直接播放影片。
"""
    else:
        if a=='01':text+='另含 视频/00.mp4 先导片，可直接打开，或从播放列表的第一项开始。\n'
        text+="""
打开 index.html 选集、看视频和检索片内字幕。点小节名或字幕可跳到对应位置。
每集都配有无声概念辨析短片。在本集下方或术语说明里点开，也可在“概念辨析”按关键词选看。
也可以直接打开“视频”中的 MP4，或使用支持相对路径的播放器打开“学习路线.m3u8”。
全高清画面已含中文字幕。单独的 SRT 按集号保存在“字幕”目录，可用于检索或无障碍辅助。
第 75 集结束主线，第 76 集为职业道德与专业英语选修。请先独立回答片头问题，片尾再核对。
"""
    text+="""
点“看配套短片”依次看本集辨析和推演。可勾选“连播本集短片”，在该集最后一段停下。点“做本集两道题”回到练习。短片观看标记单独保存。
“再问一步”用新例子演示计算和决策。选片后先看推演，再回答一题，展开参考答案核对。第 01–74 集均有配套短片。
检索时可输入具体知识点、术语缩写、小节编号或字幕。术语辨析文字会标出关联镜头的时间。
在 index.html 的“本集一问”下还有“换个条件”。提交后播放三步字幕动画，也可点选步骤、全景或文字解释。独立 MP4 中不含这些互动内容。
两种题型答错时，点击“看错题补讲”可看针对所选答案的三步演示，点“回原题再答”重新练习。
workbook.pdf 是 44 页的 A4 学习手册。可勾选并另存，也可打印。手册中的二维码和蓝色课堂链接需要联网及相应的访问权限。
第 22 集开头与第 66 集 01:06 附近为倒计时练习，请跟随画面和字幕独立作答。普通话合成语音有时读音不准，术语请核对文字。
课程依据已有的第 4 版教学目录组织，训练题和项目数据用于练习。涉及法规标准及考试要求，请核对当前适用的官方原文。

私人课堂   """+BASE+'\n原逐章讲义   '+CHAPTERS+'\n'
    return text.replace('\n','\r\n').encode('utf-8-sig')

def timetable():
    """逐步跳转使用离线课堂的精学入口。"""
    page=(ROOT/'docs/route-timetable.md').read_text(encoding='utf-8').replace(']('+BASE+'#','](index.html#')
    links=URL.findall(page)
    assert len(links)>300 and all(h.startswith('index.html#') for h in links)
    assert all('](index.html#focus/solve/'+str(n)+'/1)' in page for n in range(1,25))
    return page.encode('utf-8')

def web_files():
    files={p.relative_to(WEB).as_posix():p for p in WEB.rglob('*')if p.is_file()}
    validate_web(files)
    files.update(learner_notes('web'))
    files.update(srt_files(FILMS))
    files['字幕/00.srt']=GUIDES/'字幕/00.srt'
    files[INFONAME]=info(True,FILMS)
    files['半小时课表.md']=timetable()
    files[start.ENTRY]=start.build(INDEX,WEB,'web')
    start.check(files[start.ENTRY],files,'web')
    return files

def timeline(f):
    k=f['id'];movie=film_data(k)
    assert movie['id']==k and movie['duration']==f['duration']
    steps=[]
    for code in f['codes']:
        u=UNITS[code]
        assert u['film']==k
        steps.append(dict(c=code,t=u['at'],name=u['name'],caption=u.get('caption',''),sub=u['summary'],book='chapter'in u))
    steps.append(dict(c='',t=movie['summary']['at'],name='回看全景',caption='',sub=f['takeaway'],book=False))
    return {**{key:f[key]for key in ['id','title','stage','question','duration','exam']},'parts':steps,'subs':movie['subs'],'variant':TRANSFER[k],'terms':[g for g in TERMS if g['c']in f['codes']]}

RELAY='49个过程贯通练习'

def relay_plan(published=False):
    import subprocess
    cmd=['node',str(Path(__file__).with_name('handoff-video.cjs')),'plan']
    if published:cmd.append('--published')
    data=json.loads(subprocess.check_output(cmd))
    assert data['id']=='49-processes' and data['file']==RELAY+'.mp4'
    assert data['frames']==20167 and data['duration']==data['frames']/24
    assert [q['key']for q in data['items']]==[str(i)for i in range(1,12)]
    assert data['items'][0]['at']==0 and data['items'][-1]['end']==data['duration']
    for i,q in enumerate(data['items']):
        assert 0<=q['at']<q['prompt']<q['answer']<q['end']
        if i:assert q['at']==data['items'][i-1]['end']
    return data

def standalone(filename,assets):
    template=Path(__file__).with_name(filename).read_text(encoding='utf-8')
    for token,name in [('__THEME__','course.css'),('__PLAYER_CSS__','lens.css'),('__PLAYER__','lens.js'),
                       ('__STILL__','still.js'),('__STILL_CSS__','still.css'),
                       ('__ICONS__','icons.js'),('__MOVIE__','movie.js'),*assets]:
        text=(WEB/name).read_text(encoding='utf-8')
        if name=='icons.js':
            notice=(WEB/'LUCIDE-LICENSE.txt').read_text(encoding='utf-8')
            assert '*/'not in notice
            text='/*\n'+notice+'\n*/\n'+text
        assert '</script'not in text.lower() and '</style'not in text.lower()
        assert template.count(token)==1
        template=template.replace(token,text)
    assert 'src="'not in template
    return template

def lab_page():
    template=standalone('lab.html',[('__LAB_CSS__','lab.css'),('__STORY__','lab-scenes.js'),
                                    ('__SHARED_ART__','case-art.js'),('__PAGES_ART__','page-art.js'),
                                    ('__REPAIR_ART__','repair-art.js'),('__ART__','lab-art.js'),('__LAB__','lab.js')])
    compact={'films':[{k:f[k]for k in ('id','title','stage','codes')}for f in FILMS],
             'units':{k:{w:v[w]for w in ('chapter','page','name','caption','at')if w in v}for k,v in UNITS.items()},
             'byPage':INDEX['byPage'],'stages':STAGES}
    text=json.dumps(compact,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('&','\\u0026')
    assert template.count('__LIST__')==1
    return template.replace('__LIST__',text).encode()


def overview_page():
    template=standalone('overview.html',[('__TOUR_CSS__','overview.css'),('__STORY__','overview-data.js'),
                                          ('__ART__','overview-art.js'),('__TOUR__','overview.js')])
    assert not re.search(r'__[A-Z_]+__',template)
    return template.encode()

def fieldwork_page():
    template=standalone('fieldwork.html',[('__FIELD_CSS__','fieldwork.css'),('__STORY__','fieldwork-data.js'),
                                           ('__ART__','fieldwork-art.js'),('__FIELD__','fieldwork.js')])
    raw=(WEB/'fieldwork-data.js').read_text(encoding='utf-8').split('=',1)[1]
    rows=json.loads(raw.strip().rstrip(';'))['rows']
    assert sorted(r['chapter']for r in rows)==list(range(1,25))
    units={r['code']:{k:UNITS[r['code']][k] for k in ('name','caption','film','page','at')} for r in rows}
    text=json.dumps(dict(units=units),ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('&','\\u0026')
    assert template.count('__LIST__')==1
    return template.replace('__LIST__',text).encode()


def relay_page():
    template=standalone('relay.html',[('__RELAY_CSS__','relay.css'),('__STORY__','handoff.js'),
                                      ('__ART__','handoff-art.js'),('__RELAY__','relay.js')])
    assert '视频/'+RELAY+'.mp4'in template
    return template.encode()

def detail_page(rows=None):
    template=standalone('details.html',[('__PAGES_CSS__','pages.css'),('__STORY__','explanations.js'),
                                        ('__SHARED_ART__','case-art.js'),('__SHARED_PAGES__','page-art.js'),
                                        ('__ART__','explain-art.js'),('__DETAIL__','explain.js')])
    content=dict(films=[{k:f[k]for k in ('id','stage','title')}for f in FILMS],stages=STAGES,
                 toc=[{k:q[k]for k in ('n','name')}for q in INDEX['toc']])
    raw=json.dumps(content,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('&','\\u0026')
    assert template.count('__LIST__')==1
    template=template.replace('__LIST__',raw)
    media=''
    if rows:
        script=Path(__file__).with_name('pages-media.js').read_text(encoding='utf-8')
        index=dict(base=BASE,explain=True,files=[[q['file'],[[e['key'],e['start'],e['end']]for e in q['items']]] for q in rows])
        data=json.dumps(index,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('&','\\u0026')
        assert script.count('__MOVIE_INDEX__')==1 and '</script'not in script.lower()
        media='<script>'+script.replace('__MOVIE_INDEX__',data)+'</script>'
    for k,v in [('__HOME__','#details'if rows else 'index.html'),('__LOCATION__','分步精讲 · 24 部 MP4' if rows else '离线影片目录'),
                ('__FALLBACK__','也可在同一文件夹打开 MP4，按“小节与时间.tsv”查找。'if rows else '也可在视频文件夹逐集播放正课。'),
                ('__MEDIAPLAYER__',media)]:
        assert template.count(k)==1
        template=template.replace(k,v)
    return template.encode()

def study_page(rows=None):
    template=standalone('pages.html',[('__PAGES_CSS__','pages.css'),('__STORY__','page-stories.js'),
                                      ('__SHARED_ART__','case-art.js'),('__ART__','page-art.js'),
                                      ('__RECALL__','page-recall.js'),('__PAGES__','pages.js'),
                                      ('__ZOOM_CSS__','closeups.css'),('__ZOOM_DATA__','closeups-data.js'),
                                      ('__ZOOM_ART__','closeup-art.js'),('__ZOOM__','closeups.js')])
    content=dict(films=[{k:f[k]for k in ('id','stage','title')}for f in FILMS],stages=STAGES,
                 toc=[{k:q[k]for k in ('n','name')}for q in INDEX['toc']])
    raw=json.dumps(content,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('&','\\u0026')
    assert template.count('__LIST__')==1
    template=template.replace('__LIST__',raw)
    media=''
    if rows:
        script=Path(__file__).with_name('pages-media.js').read_text(encoding='utf-8')
        index=dict(base=BASE,files=[[q['file'],[[e['key'],e['start'],e['end']]for e in q['items']]] for q in rows])
        raw=json.dumps(index,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('&','\\u0026')
        assert script.count('__MOVIE_INDEX__')==1 and '</script'not in script.lower()
        media='<script>'+script.replace('__MOVIE_INDEX__',raw)+'</script>'
    for k,v in [('__HOME__','#pages'if rows else 'index.html'),('__LOCATION__','按页推演 · 74 部 MP4' if rows else '离线影片目录'),
                ('__FALLBACK__','也可以打开同目录下的 MP4，按“页码与时间.tsv”查找。'if rows else '也可以打开“视频”文件夹中的 MP4 观看正课。'),
                ('__MEDIAPLAYER__',media)]:
        assert template.count(k)==1
        template=template.replace(k,v)
    return template.encode()

def relay_files():
    plan=relay_plan(True)
    mp4=PRODUCT/'视频'/plan['file']
    sub=mp4.with_suffix('.srt')
    assert mp4.stat().st_size==plan['record']['bytes']and digest(mp4)==plan['record']['sha256']
    assert digest(sub)==plan['record']['srt']
    return {'视频/'+mp4.name:mp4,'字幕/'+sub.name:sub,'贯通练习.html':relay_page()}

def page(films):
    ids={f['stage'] for f in films}
    selected={f['id']for f in films}
    concepts=[q for q in MICROS if q['film']['id']in selected]
    cases=[q for q in CASES if q['film']['id']in selected]
    assert {q['film']['id']for q in cases}==selected-{'75','76'}
    assert all(q['origin']==UNITS[q['code']]['at']and q['film']['id']==UNITS[q['code']]['film']for q in cases)
    fixes={k:r for k,r in REMEDIES.items()if k[0]in 'ev'and r['id']in selected}
    assert len(fixes)==2*len(films)
    for f in films:
        for pre,q in [('e/',f['exam']),('v/',TRANSFER[f['id']])]:
            assert all(fixes[pre+f['id']][k]==q[k]for k in ['question','options','answer'])
    content=dict(films=[timeline(f)for f in films],stages=[s for s in STAGES if s['id']in ids],concepts=concepts,cases=cases,fixes=fixes)
    assert sorted(w for q in concepts for w in q['refs'])==sorted(t['id']for f in content['films']for t in f['terms'])
    raw=json.dumps(content,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('&','\\u0026')
    template=Path(__file__).with_name('offline.html').read_text(encoding='utf-8')
    assert template.count('__LIBRARY__')==1
    # 一个文件兼容离线浏览和无脚本播放器。交互版复用主课的同一套动画组件。
    for token,name in [('__VARY_CSS__','variant.css'),('__PAINT__','movie.js'),('__VARIANT__','variant.js'),
                       ('__REPAIRS__','remedy.js'),('__REPAIR_CSS__','remedy.css'),('__REPAIR_ART__','repair-art.js'),('__PAGE_ART__','page-art.js'),
                       ('__STILL__','still.js'),('__STILL_CSS__','still.css'),
                       ('__ART__','lens-art.js'),('__CASE_ART__','case-art.js'),('__LENS__','lens.js'),('__LENS_CSS__','lens.css'),('__ICONS__','icons.js')]:
        code=(WEB/name).read_text(encoding='utf-8')
        if name=='icons.js':
            notice=(WEB/'LUCIDE-LICENSE.txt').read_text(encoding='utf-8')
            assert '*/' not in notice
            code='/*\n'+notice+'\n*/\n'+code
        assert '</script' not in code.lower() and '</style' not in code.lower()
        assert template.count(token)==1
        template=template.replace(token,code)
    if films[0]['id']=='01':
        needle='<span id="duration" class="muted"></span>'
        assert template.count(needle)==1
        template=template.replace(needle,'<a class="btn" href="视频/00.mp4">先看导学 · 02:39</a>'+needle)
    if films==FILMS:
        assert template.count(needle)==1
        template=template.replace(needle,'<a class="btn" href="按顺序看全套.html">按顺序看全套</a><a class="btn" href="阶段导览.html">阶段导览</a><a class="btn" href="贯通练习.html">49 个过程贯通练习</a><a class="btn" href="按页推演.html">按页推演</a><a class="btn" href="分步精讲.html">分步精讲</a><a class="btn" href="动手推演.html">动手推演</a><a class="btn" href="章末解题.html">章末解题</a><a class="btn" href="书车结业推演.html">书车结业推演</a>'+needle)
        button='<a class="btn" id="studyEpisode" hidden>'
        episode='const more=$(\'#studyEpisode\');'
        assert template.count(button)==template.count(episode)==1
        template=template.replace(button,'<a class="btn" id="labEpisode" hidden>动手推演 · 自己改条件</a> <a class="btn" id="explainEpisode" hidden>分步精讲</a> '+button)
        template=template.replace(episode,episode+"""
 const explain=$('#explainEpisode');
 explain.hidden=Number(f.id)>74;
 if(explain.hidden)explain.removeAttribute('href');
 else explain.href='分步精讲.html#details/'+f.id;
 const lab=$('#labEpisode');
 lab.hidden=Number(f.id)>75;
 if(lab.hidden)lab.removeAttribute('href');
 else lab.href='动手推演.html#lab/'+f.id;""")
    return template.replace('__LIBRARY__',raw).encode()

def screening_files(movies=None):
    """按精学次序播放 230 部影片的 2,057 个片段，另附逐帧时间表。"""
    import subprocess
    plan=json.loads(subprocess.check_output(['node',str(Path(__file__).with_name('screening.cjs'))]))
    files=plan['files']
    clips=plan['clips']
    assert len(files)==230 and len(clips)==2057 and plan['frames']==3021873 and plan['fps']==24
    assert sum(len(c['cues'])for c in clips)==24377
    assert sum(c['key'].startswith('explain/')for c in clips)==487
    assert sum(len(c['cues'])for c in clips if c['key'].startswith('explain/'))==5374
    out=StringIO(newline='')
    tab=csv.writer(out,delimiter='\t',lineterminator='\r\n')
    tab.writerow(['顺序','阶段','学习至第几集','类型','主题','关联教材章','页码','学习项或过程','原讲解集号','回看起点','相对影片位置','起点','终点（不含）','起始帧','结束帧（不含）','总帧数','字幕条数','放映位置'])
    def stamp(frame):
        ms=round(frame*1000/24)
        return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02}.{ms%1000:03}'
    paths={}
    for i,p in enumerate(files):
        name=p['file']
        source=(PRODUCT/name).resolve()
        assert source.is_relative_to(OUT.resolve())and source.suffix=='.mp4',name
        key=source.relative_to(OUT.resolve()).as_posix()
        assert key not in paths
        parts=sorted([r for r in clips if r['index']==i],key=lambda q:q['from'])
        assert parts and parts[0]['from']==0 and parts[-1]['until']==p['frames']
        assert all(a['until']==b['from']for a,b in zip(parts,parts[1:]))
        paths[key]=(p['frames'],sum(len(c['cues'])for c in parts))
    if movies is not None:
        assert paths=={r['path']:(r['frames'],r['subtitles'])for r in movies}
    for n,c in enumerate(clips,1):
        start,end=c['from'],c['until']
        assert 0<=start<end<=files[c['index']]['frames']
        source=files[c['index']]['file']
        if c['key'].startswith('explain/'):
            assert source.startswith('../'+NAME+'-分步精讲/') and end-start==round(c['film']['duration']*24)
        tab.writerow([n,plan['stages'][c['stage']],c['id'],c['label'],c['title'],' '.join(map(str,c['chapters'])),c.get('page',''),
                      c.get('unit',''),c.get('origin',''),stamp(round(c['at']*24))if 'at'in c else '',source,stamp(start),stamp(end),start,end,end-start,len(c['cues']),
                      '按顺序看全套.html#'+c['key']])
    template=Path(__file__).with_name('screening.html').read_text(encoding='utf-8')
    graphics='\n'.join((WEB/(n+'.js')).read_text(encoding='utf-8')for n in
                       ['movie','lens-art','case-art','page-art','explain-art','repair-art','lab-art','checkpoint-art'])
    safe=json.dumps(plan,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('&','\\u0026')
    assert template.count('__SCREEN_PLAN__')==template.count('__SCREEN_ART__')==1
    assert '</script'not in graphics.lower()
    html=template.replace('__SCREEN_PLAN__',safe).replace('__SCREEN_ART__',graphics)
    return {'按顺序看全套.html':html.encode(),'全套影片时间表.tsv':out.getvalue().encode('utf-8-sig')}

def projection(films):
    script=['#EXTM3U']
    if films[0]['id']=='01':script.extend(['#EXTINF:159,先导 · 先做一次决定','视频/00.mp4'])
    for f in films:
        k=f['id']
        script.extend([f'#EXTINF:{round(f["duration"])},第 {k} 集 · '+f['title'],f'视频/{k}.mp4'])
    content={INFONAME:info(False,films),'index.html':page(films),'封面/mark.webp':COVER,
             '学习路线.m3u8':('\n'.join(script)+'\n').encode(),'workbook.pdf':WEB/'workbook.pdf'}
    content.update(srt_files(films))
    sources=voice()
    if films[0]['id']=='01':
        content['视频/00.mp4']=checked_video(film_data('00'),sources)
        content['字幕/00.srt']=GUIDES/'字幕/00.srt'
    for f in films:
        k=f['id']
        content['视频/'+k+'.mp4']=checked_video(f,sources)
        content['封面/'+k+'.webp']=WEB/'art'/(k+'.webp')
    if films==FILMS:
        content.update(learner_notes('mp4'))
        content.update(screening_files())
        content.update(relay_files())
        content['按页推演.html']=study_page()
        content['分步精讲.html']=detail_page()
        content['动手推演.html']=lab_page()
        content['章末解题.html']=exercise_page()
        content['书车结业推演.html']=fieldwork_page()
        content['阶段导览.html']=overview_page()
        content[start.ENTRY]=start.build(INDEX,WEB,'video')
        start.check(content[start.ENTRY],content,'video')
    return content

def write_folder(content,check=False,folder=PRODUCT):
    sums={k:digest(v)for k,v in content.items()}
    for k,v in {**content,HASHES:listing(sums)}.items():
        path=folder/k
        if v==path:continue
        if path.exists()and digest(path)==digest(v):continue
        if check:raise ValueError('目录缺少文件或摘要不匹配 '+k)
        if path.exists()and path.suffix=='.mp4':raise ValueError(str(path))
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_bytes(v if isinstance(v,bytes)else v.read_bytes())
        assert digest(path)==digest(v)
    print('离线目录、播放列表与校验文件已核对。')

def stage_films(k):
    assert 1<=k<=10
    return [f for f in FILMS if f['stage']==k or k==10 and f['stage']==11]

def split(k,check):
    films=stage_films(k)
    out=OUT/'分阶段视频'
    out.mkdir(exist_ok=True,parents=True)
    name=f"{k:02d} {STAGES[k-1]['name']}（{films[0]['id']}-{films[-1]['id']}）.zip"
    archive(out/name,projection(films),check)

def drill_plan(published=False):
    import subprocess
    cmd=['node',str(Path(__file__).with_name('drills-plan.cjs'))]
    if published:cmd.append('--published')
    rows=json.loads(subprocess.check_output(cmd))
    assert len(rows)==10 and [q['id']for a in rows for q in a['items']]==[f['id']for f in FILMS]
    for i,r in enumerate(rows,1):
        assert r['id']==f'{i:02d}' and r['title']==r['id']+' '+STAGES[i-1]['name']
        assert r['items'][0]['at']==0 and r['items'][-1]['end']==r['duration']
        assert r['duration']==r['frames']/24
        assert [q['id']for q in r['items']]==[f['id']for f in stage_films(i)]
        for n,q in enumerate(r['items']):
            m=TRANSFER[q['id']]
            assert all(q[k]==m[k]for k in ('question','options','answer','why'))
            assert 0<=q['at']<q['at']+q['read']<q['end']
            if n:assert q['at']==r['items'][n-1]['end']
    return rows

def drill_page(rows):
    data=json.dumps([{k:v for k,v in r.items() if k!='record'}for r in rows],ensure_ascii=False,separators=(',',':'))
    text=Path(__file__).with_name('drills.html').read_text(encoding='utf-8')
    assert text.count('__DRILLS__')==1
    return text.replace('__DRILLS__',data.replace('<','\\u003c').replace('&','\\u0026')).encode()

def drill_files():
    rows=drill_plan(True)
    folder=OUT/(NAME+'-变式练习')
    assets={'index.html':drill_page(rows),'小约.webp':COVER}
    playlist=['#EXTM3U']
    note=['小约的项目课  /  换个条件','',
          '先解压全部内容。打开 index.html，按学习阶段选题。点击重做可从该题开头播放。',
          '也可直接打开各阶段 MP4，或用支持相对路径的播放器打开变式练习.m3u8。',
          '本包是无声字幕版。有些播放器会自动加载同名 SRT，可关闭外部字幕，直接看画面内文字。',
          '每道题先暂停作答，再看三个步骤和全景。第 75 题为毕业推演。第 76 题选修，附在第十阶段。','',
          '题号与正课集号相同，时间均为该阶段练习短片内的位置。']
    for r in rows:
        meta=r['record']
        mp4=folder/r['file']
        captions=mp4.with_suffix('.srt')
        assert mp4.stat().st_size==meta['bytes'] and digest(mp4)==meta['sha256']
        assert digest(captions)==meta['srt']
        assert len(re.findall(r'\d\d:\d\d:\d\d,\d{3} -->',captions.read_text(encoding='utf8')))==len(r['items'])*6
        assets[mp4.name]=mp4;assets[captions.name]=captions
        playlist.extend([f'#EXTINF:{round(r["duration"])},'+r['title'],mp4.name])
        note+=['',r['title']]+[clock(q['at'])+'    '+q['id']+'　'+q['name']for q in r['items']]
    assets[INFONAME]=('\r\n'.join(note)+'\r\n').encode('utf-8-sig')
    assets['变式练习.m3u8']=('\n'.join(playlist)+'\n').encode()
    return folder,assets

def case_plan(published=False):
    return short_plan(published,True)

def short_plan(published=False,cases=False):
    """把课堂片段的相对时间换算成十个阶段文件里的绝对位置。"""
    import subprocess
    src='cases-video.cjs' if cases else 'shorts.cjs'
    cmd=['node',str(Path(__file__).with_name(src)),'plan']
    if published:cmd.append('--published')
    stages=json.loads(subprocess.check_output(cmd))
    micros=CASES if cases else MICROS
    items=[e for stage in stages for e in stage['items']]
    assert len(stages)==10 and len(items)==len(micros)==(191 if cases else 189)
    if cases:
        assert len(set('.'.join(q['code'].split('.')[:2])for q in items))==144
    else:
        assert sorted(t for q in items for t in q['terms'])==list(range(1,len(TERMS)+1))
    assert sum(len(e['steps'])for e in items)==(652 if cases else 557)
    assert sum(s['frames']for s in stages)==sum(m['frames']for m in micros)==(160961 if cases else 158014)
    assert sum(len(m['film']['subs'])+2 for m in micros)==(1048 if cases else 1013)
    for i,s in enumerate(stages,1):
        assert s['id']==f'{i:02d}' and s['title']==s['id']+' '+STAGES[i-1]['name']
        assert s['file']==s['title']+'.mp4'
        assert s['items'][0]['at']==0 and s['items'][-1]['end']==s['duration']==s['frames']/24
        assert list(dict.fromkeys(q['episode']for q in s['items']))==[f['id']for f in stage_films(i) if not cases or int(f['id'])<=74]
        captions=0
        for n,q in enumerate(s['items']):
            if n:assert q['at']==s['items'][n-1]['end']
            assert q['at']<q['end']
            m=micros[int(q['key'])-1]
            movie=m['film']
            node=movie['nodes'][0]
            assert q['key']==m['key'] and q['episode']==movie['id']
            assert q['title']==node['title'] and q['why']==node['takeaway']
            if cases:
                assert all(q[key]==m[key]for key in ['ask','answer','code','page'])
                assert UNITS[q['code']]['film']==q['episode']
            else:assert q['terms']==m['refs']
            assert len(q['steps'])==len(node['steps'])
            start=round(q['at']*24)
            assert (start+m['frames'])/24==q['end']
            q['recap']=(start+round(node['recap']*24))/24
            q['lesson']=FILMS[int(q['episode'])-1]['title']
            detail=[]
            for j,(name,cause,at,term)in enumerate(q['steps']):
                beat=node['steps'][j]
                assert (name,cause)==(beat['title'],beat['cause'])
                if not cases:assert term==beat['term']
                assert at==(start+round(beat['at']*24))/24
                end=node['steps'][j+1]['at'] if j+1<len(q['steps']) else node['recap']
                text=[line for t,stop,line in movie['subs']if beat['at']<=t<end]
                assert text
                if cases:
                    assert term==''.join(text)
                    detail.append(dict(name=name,cause=cause,at=at,term=j+1,text=term,alias='',code=q['code']))
                    continue
                if term:
                    entry=TERMS[term-1]
                    code=entry['c']
                    assert entry['name']==name and entry['id']==term and UNITS[code]['film']==q['episode']
                detail.append({'name':name,'cause':cause,'at':at,'term':term,'text':''.join(text),
                               'alias':entry['also'] if term else '','code':code if term else ''})
            assert ''.join(e['text']for e in detail)==''.join(t for a,b,t in movie['subs'])
            q['steps']=detail
            captions+=len(movie['subs'])+2
        if published:
            assert s['record']['chapters']==len(s['items']) and s['record']['subtitles']==captions
    assert [e['key']for e in items]==[f'{n:03d}'for n in range(1,len(micros)+1)]
    return stages

def short_page(rows):
    data=json.dumps([{k:v for k,v in r.items() if k!='record'}for r in rows],ensure_ascii=False,separators=(',',':'))
    text=Path(__file__).with_name('shorts.html').read_text(encoding='utf-8')
    cases='ask' in rows[0]['items'][0]
    labels={'__LABEL__':'再问一步' if cases else '概念辨析',
            '__RANGE__':'每段另有一题，请先独立回答再核对。' if cases else '正课第 75 集结束主线，第 76 集的选修内容可单独打开。',
            '__INTRO__':'先尝试回答问题。点步骤或时间跳到相应画面，看完再试着解答下方追问。' if cases else '先想一想题目，再跟着小约看一个例子。点术语或时间可以跳到对应画面。',
            '__ITEMS__':str(sum(len(r['items'])for r in rows))}
    for a,b in labels.items():
        assert a in text
        text=text.replace(a,b)
    assert text.count('__SHORTS__')==1
    return text.replace('__SHORTS__',data.replace('<','\\u003c').replace('&','\\u0026')).encode()

def short_files(cases=False):
    label='再问一步' if cases else '概念辨析'
    rows=short_plan(True,cases)
    folder=OUT/(NAME+'-'+label)
    assets={'index.html':short_page(rows),'小约.webp':COVER}
    name='再问一步.md' if cases else '概念辨析短片.md'
    slug='case' if cases else 'concept'
    article=(GUIDES/name).read_text(encoding='utf-8')
    header='[按顺序学项目课](README.md) · '
    header+=('[在课堂里筛选追问]('+BASE+'#cases)') if cases else ('[按教材查术语](术语辨析.md) · [在课堂里筛选短片]('+BASE+'#concepts)')
    article=article.replace(header,'[在离线目录里筛选短片](index.html) · [私人课堂（联网）]('+BASE+')')
    article=article.replace(']('+BASE+'#'+slug,'](index.html#'+slug)
    assert article.count('](index.html#'+slug+'/')==(191+652 if cases else 189+len(TERMS))
    assert article.count('](index.html#'+slug+'s/')==(10 if cases else 11)
    assert '](README.md)' not in article and '](术语辨析.md)' not in article
    assets[name]=article.encode()
    playlist=['#EXTM3U']
    note=['小约的项目课  /  '+label,'',
          '本包把 '+('191' if cases else '189')+' 段短片按学习阶段合成 10 个 MP4，合计 '+('1 小时 51 分 47 秒' if cases else '1 小时 49 分 44 秒')+'。全程使用画内字幕，无声。',
          '请先解压全部文件。打开 index.html，查找关键词或问题，点击当前片段下方的步骤可以定位到相应画面。',
          '默认在全景处暂停。勾选“同阶段连续播放”可以接着学习。'+('每段配有一道独立练习，展开可查看参考答案。' if cases else '第 76 集对应的选修内容附在第十阶段末尾。'),
          '也可直接打开 MP4，或用支持相对路径的播放器打开'+label+'.m3u8。外部 SRT 供检索，可关闭重叠字幕。',
          '随附的'+name+' 可离线阅读。文中的正课与私人课堂链接需要联网和相应的访问权限。','',
          '下列时间为相应阶段视频中的分钟和秒。每段的完整讲解见对应正课。']
    for r in rows:
        meta=r['record']
        mp4=folder/r['file']
        captions=mp4.with_suffix('.srt')
        assert mp4.stat().st_size==meta['bytes'] and digest(mp4)==meta['sha256']
        assert digest(captions)==meta['srt']
        assert len(re.findall(r'\d\d:\d\d:\d\d,\d{3} -->',captions.read_text(encoding='utf8')))==meta['subtitles']
        assets[mp4.name]=mp4;assets[captions.name]=captions
        playlist.extend([f'#EXTINF:{round(r["duration"])},'+r['title'],mp4.name])
        note+=['',r['title']]+[clock(q['at'])+'    '+q['key']+'　'+q['title']+'（第 '+q['episode']+' 集）'for q in r['items']]
    assets[INFONAME]=('\r\n'.join(note)+'\r\n').encode('utf-8-sig')
    assets[label+'.m3u8']=('\n'.join(playlist)+'\n').encode()
    return folder,assets

def exercise_page(rows=None):
    template=standalone('checkpoints.html',[('__PAGES_CSS__','pages.css'),('__CHECK_CSS__','checkpoints.css'),
                   ('__STORY__','checkpoint-stories.js'),('__SHARED_ART__','case-art.js'),('__PAGES_ART__','page-art.js'),
                   ('__REPAIR_ART__','repair-art.js'),('__LAB_ART__','lab-art.js'),('__ART__','checkpoint-art.js'),
                   ('__CHECKS__','checkpoints.js')])
    def data(raw):
        return json.dumps(raw,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('&','\\u0026')
    media=''
    if rows:
        script=Path(__file__).with_name('pages-media.js').read_text(encoding='utf-8')
        index=dict(base=BASE,exercises=True,files=[[q['file'],[[e['key'],e['start'],e['end']]for e in q['items']]] for q in rows])
        assert script.count('__MOVIE_INDEX__')==1 and '</script'not in script.lower()
        media='<script>'+script.replace('__MOVIE_INDEX__',data(index))+'</script>'
    for k,v in [('__LIST__',data(dict(toc=[{'n':o['n'],'name':o['name']}for o in INDEX['toc'][:24]]))),
                ('__HOME__','#exercises'if rows else 'index.html'),('__LOCATION__','章末解题 · 24 部 MP4' if rows else '离线影片目录'),
                ('__FALLBACK__','可直接打开同目录 MP4，按“题号与时间.tsv”查找。'if rows else '可从“视频”文件夹直接播放正课。'),
                ('__MEDIAPLAYER__',media)]:
        assert template.count(k)==1
        template=template.replace(k,v)
    return template.encode()

def detail_plan(published=False):
    """同一部章内按教材顺序播放，放映页可用精讲键重排回项目顺序。"""
    import subprocess
    cmd=['node',str(Path(__file__).with_name('explain-video.cjs')),'plan']
    if published:cmd.append('--published')
    rows=json.loads(subprocess.check_output(cmd))
    ref=json.loads((WEB/'explanations.js').read_text(encoding='utf-8').split('=',1)[1].strip().rstrip(';'))
    index={e['key']:e for e in ref}
    assert len(ref)==len(index)==487
    assert len({e['code']for e in ref})==402
    assert [r['id']for r in rows]==[f'{i:02d}'for i in range(1,25)]
    assert sum(q['frames']for q in rows)==789102 and sum(q['subtitles']for q in rows)==5374
    assert sum(len(e['moments'])-1 for q in rows for e in q['items'])==1700
    for q,c in zip(rows,INDEX['toc']):
        assert c['n']==int(q['id']) and q['title']==c['name'] and q['items']
        assert q['file']==q['id']+' '+q['title']+'.mp4'
        assert Path(q['file']).name==q['file']and not re.search(r'[<>:"/\\|?*#]',q['file'])
        codes=[code for code in c['units']if UNITS[code]['kind']=='book']
        assert [e['key']for e in q['items']]==[r['key']for code in codes for r in ref if r['code']==code]
        at=0
        for e in q['items']:
            r=index.pop(e['key']);film=r['film'];n=film['nodes'][0]
            assert e['start']==at and e['end']==at+r['frames'] and e['episode']==film['id']
            assert e['title']==film['title'] and all(e[k]==r[k]for k in ('chapter','part','count','page','topic','origin','code','offset'))
            unit=UNITS[e['code']]
            assert unit['at']==e['origin'] and unit['film']==film['id'] and c['n']==unit['chapter']==e['chapter']
            assert unit['from']<=e['page']<=unit['to'] and unit['kind']=='book'
            steps=[[at+round(s['at']*24),s['title'],s['cause']]for s in n['steps']]
            assert e['moments']==steps+[[at+round(24*n['recap']),'看全景',n['takeaway']]]
            assert len(e['timeline'])==len(film['subs'])
            for t,(a,b,text)in zip(e['timeline'],film['subs']):
                assert t[1:]==[at+round(24*a),at+round(24*b),text]
                assert t[0]==sum(1 for st in steps if st[0]<=t[1])-1
                assert at<=t[1]<t[2]<e['end']
            at=e['end']
        assert at==q['frames'] and sum(len(e['timeline'])for e in q['items'])==q['subtitles']
        if published:
            report=q['record']
            assert report['id']==q['id'] and report['frames']==at and report['subtitles']==q['subtitles']
            assert report['items']==[e['key']for e in q['items']]
            assert report['anchors']==report['chapters']==len(q['items'])
            assert report['compared']>=q['subtitles'] and report['maxSame']<72
    assert not index
    return rows

def detail_assets(rows):
    def stamp(frame):
        t,s=divmod(frame//24,60)
        return f'{t:02d}:{s:02d}.{round(frame%24*1000/24):03d}'
    note=['小约的项目课 / 分步精讲','',
          '24 部无声字幕 MP4，按第 4 版小节顺序讲解 402 个正文学习项，含 487 段精讲、1,700 步和 487 个全景。',
          '解压后打开 index.html。选章、按正课集数复习，或直接搜术语、算式和小节编号。',
          '点“逐步看图”可放大和逐句定位。先暂停自己推一次，再对照图解、完整文字和结论。联网回看正课需要访问权限。',
          '也可以直接打开 MP4 或按“分步精讲.m3u8”连续播放。每段在影片中有独立的章节标记，画内已有字幕，另附同名 SRT。',
          '“小节与时间.tsv”整理每一步和全景在影片中的位置，以分、秒、毫秒表示。','']
    playlist=['#EXTM3U'];tab=StringIO()
    writer=csv.writer(tab,delimiter='\t',lineterminator='\r\n')
    writer.writerow(['章号','章节','小节号','印刷页','小节第几段','影片名','精讲主题','片段起点','第一步','第二步','第三步','第四步','第五步','全景','结论','正课集号','正课回看','精讲键'])
    for q in rows:
        chapter=f"第 {q['id']} 章 · "+q['title']
        playlist.extend([f"#EXTINF:{round(q['frames']/24)},"+chapter,q['file']])
        note.extend(['',chapter])
        for e in q['items']:
            note.append(f"{stamp(e['start'])}　　{e['code']}　{e['title']}（第 {e['page']} 页）")
            steps=[stamp(a)for a,_,_ in e['moments'][:-1]]
            assert 2<=len(steps)<=5
            writer.writerow([q['id'],q['title'],e['code'],e['page'],e['part'],q['file'],e['title'],stamp(e['start']),
                             *steps,*['']*(5-len(steps)),stamp(e['moments'][-1][0]),e['moments'][-1][-1],
                             e['episode'],clock(e['origin']),e['key']])
    return {'index.html':detail_page(rows),'workbook.pdf':WEB/'workbook.pdf','小节与时间.tsv':tab.getvalue().encode('utf-8-sig'),
            '分步精讲.m3u8':('\n'.join(playlist)+'\n').encode(),INFONAME:('\r\n'.join(note)+'\r\n').encode('utf-8-sig')}

def detail_files():
    rows=detail_plan(True)
    folder=OUT/(NAME+'-分步精讲')
    return attach_movies(folder,rows,detail_assets(rows))

def exercise_plan(published=False):
    """按教材章汇总，核对题号、MP4 片段边界、三步及全景与参考讲义。"""
    import subprocess
    cmd=['node',str(Path(__file__).with_name('checkpoints-video.cjs')),'plan']
    if published:cmd.append('--published')
    rows=json.loads(subprocess.check_output(cmd))
    ref=json.loads((WEB/'checkpoint-stories.js').read_text(encoding='utf-8').split('=',1)[1].strip().rstrip(';'))
    assert len(rows)==24 and [r['id']for r in rows]==[f'{i:02}'for i in range(1,25)]
    assert [e['key']for r in rows for e in r['items']]==list(range(1,239))
    assert sum(q['frames']for q in rows)==179935
    assert sum(q['subtitles']for q in rows)==1190
    assert len(ref)==238 and len({r['uid']for r in ref})==238
    for q,c in zip(rows,INDEX['toc']):
        assert c['n']==int(q['id']) and q['title']==c['name'] and q['items']
        assert q['file']==q['id']+' '+q['title']+'.mp4'
        assert Path(q['file']).name==q['file']and not re.search(r'[<>:"/\\|?*#]',q['file'])
        at=0
        for i,e in enumerate(q['items'],1):
            r=ref[e['key']-1];film=r['film'];n=film['nodes'][0]
            assert e['start']==at and e['end']==at+r['frames'] and e['episode']==film['id']
            assert e['uid']==f"{q['id']}-{i:02}" and i==e['part']
            assert e['title']==film['title'] and all(e[k]==r[k]for k in ('chapter','part','ref','answer','page','topic','origin','code','uid'))
            unit=UNITS[e['code']]
            assert unit['at']==e['origin'] and unit['film']==film['id'] and c['n']==unit['chapter']==e['chapter']
            assert unit['from']<=e['page']<=unit['to'] and unit['kind']=='exercise'
            steps=[[at+round(s['at']*24),s['title'],s['cause']]for s in n['steps']]
            assert e['moments']==steps+[[at+round(24*n['recap']),'看全景',n['takeaway']]]
            timeline=e['timeline']
            assert len(timeline)==len(film['subs'])+1==5
            assert [t[0]for t in timeline]==list(range(-1,4))
            for t,(a,b,text)in zip(timeline,film['subs']):
                assert t[1:]==[at+round(24*a),at+round(24*b),text]
                assert t[0]==sum(1 for st in steps if st[0]<=t[1])-1
            assert timeline[-1]==[3,at+round(24*n['recap'])+3,e['end']-2,n['takeaway']]
            at=e['end']
        assert at==q['frames'] and q['subtitles']==5*len(q['items'])
        if published:
            report=q['record']
            assert report['id']==q['id'] and report['frames']==at and report['subtitles']==q['subtitles']
            assert report['items']==[e['key']for e in q['items']]
            assert report['anchors']==report['chapters']==len(q['items'])
            assert report['compared']>=q['subtitles'] and report['maxSame']<72
    return rows

def exercise_assets(rows):
    def stamp(frame):
        t,s=divmod(frame//24,60)
        return f'{t:02d}:{s:02d}.{frame%24*1000//24:03d}'
    note=['小约的项目课 / 章末解题','',
          '本包有 24 部无声字幕 MP4，用 238 段讲解覆盖第 4 版各章末尾的练习。部分选择题分空、案例分步骤讲。',
          '每个片段对应一个可定位章节。第一个问题请自己先想一想，再看小约的解法和片尾全景。',
          '解压后打开 index.html。选章或输入印刷页码、知识点，打开片段后可核对对应题号、教材选项与解题思路。',
          '课堂题干以新场景改写，题号依第 4 版教材，答题时请对照书中原题。回看正课需联网并有相应权限。',
          '也可直接打开同目录的 MP4 和“章末解题.m3u8”。画面已含字幕，另附同名 SRT 供检索。',
          '点播放器里的“逐步看图”，放大图表，按步骤或字幕定位。点返回保留原来的暂停位置。',
          '第 4 章选项重复、第 10 章估算分布、第 21 章内部收益率的差异均已在核对栏中说明。',
          '“题号与时间.tsv”可按教材题号查找片内时间。时间为分、秒、毫秒。','']
    playlist=['#EXTM3U'];tab=StringIO()
    writer=csv.writer(tab,delimiter='\t',lineterminator='\r\n')
    writer.writerow(['章号','章节','章内序号','印刷页','教材题号与主题','影片名','提问','第一步','第二步','第三步','全景','片中提问','结论','教材核对','正课集号','正课回看','学习项'])
    for q in rows:
        chapter=f"第 {q['id']} 章 · "+q['title']
        playlist.extend([f"#EXTINF:{round(q['frames']/24)},"+chapter,q['file']])
        note.extend(['',chapter])
        for e in q['items']:
            note.append(f"{stamp(e['start'])}　　第 {e['page']} 页　{e['ref']}")
            writer.writerow([q['id'],q['title'],e['part'],e['page'],e['ref'],q['file'],stamp(e['start']),
                             *[stamp(a)for a,_,_ in e['moments']],e['timeline'][0][-1],e['moments'][-1][-1],
                             e['answer'],e['episode'],clock(e['origin']),e['code']])
    return {'index.html':exercise_page(rows),'workbook.pdf':WEB/'workbook.pdf','题号与时间.tsv':tab.getvalue().encode('utf-8-sig'),
            '章末解题.m3u8':('\n'.join(playlist)+'\n').encode(),INFONAME:('\r\n'.join(note)+'\r\n').encode('utf-8-sig')}

def exercise_files():
    rows=exercise_plan(True)
    folder=OUT/(NAME+'-章末解题')
    return attach_movies(folder,rows,exercise_assets(rows))

def page_plan(published=False):
    """检查 74 部按页影片的章节边界、时间轴和三步讲解。"""
    import subprocess
    cmd=['node',str(Path(__file__).with_name('pages-video.cjs')),'plan']
    if published:cmd.append('--published')
    rows=json.loads(subprocess.check_output(cmd))
    ref=json.loads((WEB/'page-stories.js').read_text(encoding='utf-8').split('=',1)[1].strip().rstrip(';'))
    assert len(rows)==74 and [r['id']for r in rows]==[f['id']for f in FILMS[:74]]
    assert [e['key']for r in rows for e in r['items']]==list(range(1,789))
    assert sum(q['frames']for q in rows)==785194
    assert sum(q['subtitles']for q in rows)==6123
    assert len(ref)==788 and {r['page']for r in ref}==set(range(1,731))
    assert len({(r['page'],r['code'])for r in ref})==788
    for q,f in zip(rows,FILMS):
        assert q['title']==f['title'] and q['stage']==f['stage']
        assert q['file']==f['id']+' '+f['title']+'.mp4'
        assert Path(q['file']).name==q['file'] and not re.search(r'[<>:"/\\|?*#]',q['file'])
        at=0;captions=0
        for e in q['items']:
            r=ref[e['key']-1];film=r['film'];n=film['nodes'][0]
            assert e['start']==at and e['end']==at+r['frames'] and film['id']==f['id']
            assert e['title']==film['title'] and all(e[key]==r[key]for key in ('chapter','page','topic','origin','code'))
            unit=UNITS[e['code']]
            assert unit['at']==e['origin'] and unit['film']==f['id'] and unit['chapter']==e['chapter']
            assert unit['from']<=e['page']<=unit['to']
            steps=[[at+round(s['at']*24),s['title'],s['cause']]for s in n['steps']]
            assert e['moments']==steps+[[at+round(24*n['recap']),'看全景',n['takeaway']]]
            timeline=e['timeline']
            assert len(timeline)==len(film['subs'])+1
            assert [t[0]for t in timeline]==sorted(t[0]for t in timeline)
            assert {t[0]for t in timeline}==set(range(-1,4))
            for t,(a,b,text)in zip(timeline,film['subs']):
                assert t[1:]==[at+round(24*a),at+round(24*b),text]
                assert t[0]==sum(1 for st in steps if st[0]<=t[1])-1
            assert timeline[-1]==[3,at+round(24*n['recap'])+3,e['end']-2,n['takeaway']]
            at=e['end'];captions+=len(timeline)
        assert at==q['frames'] and captions==q['subtitles']
        if published:
            report=q['record']
            assert report['id']==q['id'] and report['frames']==at and report['subtitles']==captions
            assert report['items']==[e['key']for e in q['items']]
            assert report['anchors']==report['chapters']==len(q['items'])
            assert report['compared']>=captions and report['maxSame']<72
    return rows

def page_assets(rows):
    def stamp(frame):
        t,s=divmod(frame//24,60)
        return f'{t:02d}:{s:02d}.{frame%24*1000//24:03d}'
    note=['小约的项目课 / 按页推演','',
          '按正课第 01–74 集的学习顺序，共 74 部无声 MP4。每部内的一道题对应一个章节标记。',
          '另有 788 段选看动画在网页中离线绘制。点“细看”按教材用语或书页查找，再回答每段后的追问。',
          '先看正课，遇到难点再按页查找。第 75 集是毕业推演，第 76 集为大纲选修。',
          '全部解压后打开 index.html，可按页码、关键词、集数、阶段和教材章序查找 788 个问题。',
          '点“合书回想”，在对应页的另一道题里说出理由，再展开“核对思路”。点“还想再练”可单独标记，之后勾选同名筛选项。',
          '按页推演和细看均可点“逐步看图”，暂停放大，或从指定步骤与字幕继续播放。',
          '每道题先自己回答，再跟着小约走三步，看最后的全景。连播仅限本集，回看正课的链接需要联网和相应权限。',
          '可以直接打开 MP4，或用播放器打开“按页推演.m3u8”。同名 SRT 供检索，如字幕重叠可关闭外部字幕。',
          '如果想从教材第 1 页开始查找，请用下方的页码表，或查看“页码与时间.tsv”。',
          '同一页可能对应多个学习项，按小节号区分。时间为本集 MP4 内的分、秒和毫秒。','']
    playlist=['#EXTM3U']
    pages=[]
    for q in rows:
        playlist.extend([f"#EXTINF:{round(q['frames']/24)},第 {q['id']} 集 · "+q['title'],q['file']])
        for e in q['items']:pages.append((e['page'],e['key'],q,e))
    note.append('页码　　小节　　　　MP4 集号　　起点　　　　题目')
    tab=StringIO()
    writer=csv.writer(tab,delimiter='\t',lineterminator='\r\n')
    writer.writerow(['印刷页','学习项','教材主题','正课集号','正课回看','影片名','提问','第一步','第二步','第三步','全景','标题','题干','结论'])
    for page,key,q,e in sorted(pages):
        note.append(f"{page:03d}　{e['code']}　　第 {q['id']} 集　{stamp(e['start'])}　{e['title']}")
        writer.writerow([page,e['code'],e['topic'],q['id'],clock(e['origin']),q['file'],stamp(e['start']),
                         *[stamp(a)for a,_,_ in e['moments']],e['title'],
                         ''.join(t[-1]for t in e['timeline']if t[0]==-1),e['moments'][-1][-1]])
    return {'index.html':study_page(rows),'workbook.pdf':WEB/'workbook.pdf',
            '页码与时间.tsv':tab.getvalue().encode('utf-8-sig'),
            '按页推演.m3u8':('\n'.join(playlist)+'\n').encode(),
            INFONAME:('\r\n'.join(note)+'\r\n').encode('utf-8-sig')}

def page_files():
    rows=page_plan(True)
    folder=OUT/(NAME+'-按页推演')
    return attach_movies(folder,rows,page_assets(rows))

def attach_movies(folder,rows,assets):
    for q in rows:
        item=q['record']
        mp4=folder/q['file'];captions=mp4.with_suffix('.srt')
        assert mp4.stat().st_size==item['bytes'] and digest(mp4)==item['sha256']
        assert digest(captions)==item['srt']
        assert len(re.findall(r'\d\d:\d\d:\d\d,\d{3} -->',captions.read_text(encoding='utf8')))==item['subtitles']
        assets[mp4.name]=mp4;assets[captions.name]=captions
    return folder,assets

def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('action',choices=['web','video','stage','folder','all','drills','shorts','cases','pages','exercises','details'])
    cli.add_argument('stages',type=int,nargs='*',help='选择阶段，如 1 2 3。第十阶段附第 76 集选修。')
    cli.add_argument('--check',action='store_true',help='只检查现有包')
    args=cli.parse_args()
    if args.stages and args.action!='stage':cli.error('只有 stage 可以指定阶段')
    OUT.mkdir(exist_ok=True,parents=True)
    if args.action in ('drills','shorts','cases','pages','exercises','details'):
        if args.action=='details':folder,assets=detail_files()
        elif args.action=='exercises':folder,assets=exercise_files()
        elif args.action=='pages':folder,assets=page_files()
        elif args.action=='drills':folder,assets=drill_files()
        else:folder,assets=short_files(args.action=='cases')
        write_folder(assets,args.check,folder)
        archive(OUT/(folder.name+'.zip'),assets,args.check)
    if args.action in ('web','all'):
        archive(OUT/(NAME+'-离线课堂.zip'),web_files(),args.check)
    if args.action in ('video','folder','all'):
        content=projection(FILMS)
        write_folder(content,args.check)
        if args.action!='folder':archive(OUT/(NAME+'-全套视频.zip'),content,args.check)
    if args.action in ('stage','all'):
        for k in args.stages or range(1,11):
            split(k,args.check)

if __name__=='__main__':main()
