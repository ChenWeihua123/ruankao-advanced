"""Build a private online classroom from one verified distribution. No credentials required."""
from pathlib import Path
import argparse, re, json, hashlib, base64

SRC = Path(__file__).resolve().parent
GUIDE = SRC.parent / 'guide'
PART = 8*1024*1024
STUDIO = 'https://zhixu-ruankao-studio.lattercroft2.chatgpt.site/'
TYPES = {'.jpg':'image/jpeg', '.webp':'image/webp', '.mp4':'video/mp4', '.srt':'application/x-subrip; charset=utf-8',
         '.html':'text/html; charset=utf-8', '.pdf':'application/pdf', '.js':'text/javascript; charset=utf-8',
         '.css':'text/css; charset=utf-8', '.json':'application/json; charset=utf-8', '.svg':'image/svg+xml'}
def sha(data):
    return hashlib.sha256(data).hexdigest()

def clean_json(data):
    return json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('>','\\u003e').replace('&','\\u0026')

def write_page(archive, dst):
    # Take the verified catalog from the edit and use the current viewer.
    match = re.findall(r'<script type="application/json" id="catalog">([^\n]+)</script>',archive.read_text())
    assert len(match)==1
    db=json.loads(match[0])
    films=db['films']
    assert len(films)==25 and len(db['ref'])==429 and len(db['tasks'])==1165
    assert films[0]['duration']==600000 and [f['n'] for f in films]==list(range(25))
    assert sum(len(v)for v in db['stops'].values())==1116
    assert sum(len(f['cues'])for f in films)==576
    for k,record in db['covers'].items():
        assert record.startswith('data:image/webp;base64,')
        f='thumb/'+k.zfill(2)+'.webp'
        (dst/f).parent.mkdir(parents=True,exist_ok=True)
        blob=base64.b64decode(record.partition(',')[2],validate=True)
        assert blob.startswith(b'RIFF')and blob[8:12]==b'WEBP'
        (dst/f).write_bytes(blob)
        db['covers'][k]=f
    css=(GUIDE/'style.css').read_text()+'\n'+(SRC/'online.css').read_text()
    js=(GUIDE/'player.js').read_text()
    html=(GUIDE/'index.html').read_text()
    html=html.replace('离线播放说明','在线播放说明').replace('完整解压后，保留原有的文件夹结构。用系统浏览器打开本页。','')
    html,n=re.subn('<p>播放受限时[^<]+</p>','<p>课堂按需读取视频。拖动进度条或选目录里的时间可跳过已学部分。点 MP4 可下载当前影片，建议在无线网络下使用。访问受限时，请使用有权限的账号重新登录。</p>',html)
    assert n==1
    html=html.replace('选课、播放与练习都可以离线进行。','在线课堂和手册需要联网，下载后的 MP4 可以离线观看。')
    html=html.replace('请开启 JavaScript，或直接在「章节」文件夹中播放 MP4。','请开启 JavaScript 来选课和播放视频。')
    html=html.replace('<a href="#top" class="brand" aria-label="回到选课首页">','<a href="'+STUDIO+'#pm/major" class="brand" aria-label="返回知序高项专题" title="返回知序高项专题">')
    html=html.replace('<footer><b>知序 · 软考高级研习室</b>', '<footer><a class="home" href="'+STUDIO+'#pm/major">知序 · 软考高级研习室</a>')
    html=html.replace('<link rel="icon" href="data:,">','<link rel="icon" href="mark.svg" type="image/svg+xml">')
    html=html.replace('小签的项目课 · 知序</title>','小签的项目课 · 知序</title>\n<meta name="robots" content="noindex, nofollow">')
    html=html.replace('id="raw" download>MP4','id="raw" title="下载当前影片" download>MP4')
    html=html.replace('<a id="alt">直接打开 MP4</a>', '<div class="rescue"><button type="button" id="retry">重新播放</button><a id="alt">直接打开 MP4</a></div>')
    html=html.replace("""default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; media-src 'self' file: blob:; img-src 'self' file: data:;""",
                      """default-src 'none'; style-src 'self' 'unsafe-inline'; script-src 'self'; media-src 'self'; img-src 'self' data:;""")
    mark=re.search(r'(<svg width="47".*?</svg>)',html)[1]
    (dst/'mark.svg').write_text(mark.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ',1))
    # Fingerprint scripts and CSS. The HTML and the matching release can never disagree.
    js,n=re.subn(r" \$\('why'\).textContent=.*?;\n"," $('why').textContent='请检查网络或登录状态，稍后重试。也可以直接打开当前影片。';\n",js)
    assert n==1
    js=js[:js.index("const params=new URLSearchParams(location.hash")]+(SRC/'navigate.js').read_text()
    js=js.replace("$('raw').href=f.file;", "$('raw').href=f.file+'?download=1';$('raw').download=f.file.split('/').pop();")
    js=js.replace("$('sub').href=f.sub;", "$('sub').href=f.sub+'?download=1';$('sub').download=f.sub.split('/').pop();")
    js=js.replace('load(dest,0,true)','load(dest,dest===0?0:state.positions[dest]||0,true)')
    for filename,text,anchor,tag in [('viewer',js,'<script>/*@script*/</script>','<script src="{}"></script>'),
                                     ('skin',css,'<style>/*@style*/</style>','<link rel="stylesheet" href="{}">')]:
        f=filename+'-'+sha(text.encode())[:16]+('.css' if filename=='skin' else '.js')
        (dst/f).write_text(text)
        assert html.count(anchor)==1
        html=html.replace(anchor,tag.format(f))
    assert html.count('@catalog')==1
    html=html.replace('@catalog',clean_json(db))
    assert '完整解压'not in html and '本机播放.py'not in html and 'script-src \'self\'' in html
    (dst/'index.html').write_text(html)
    return films

def build(delivery,working):
    assert delivery.is_dir() and (delivery/'选课.html').is_file()
    working.mkdir(parents=True,exist_ok=True)
    checks={k:v for v,k in (l.split('  ',1) for l in (delivery/'文件校验.sha256').read_text().splitlines())}
    assert sha((delivery/'选课.html').read_bytes())==checks['选课.html']
    films=write_page(delivery/'选课.html',working)
    source={};release={};objects={}
    def add(path,external=True):
        assert path not in release and '..' not in path and not path.startswith('/')
        f=(delivery if external else working)/path
        assert f.is_file() and not f.is_symlink()
        h=hashlib.sha256()
        chunks=[]
        with f.open('rb') as fp:
            while buf:=fp.read(PART):
                h.update(buf)
                chunks.append(sha(buf))
        digest=h.hexdigest()
        if external: assert checks[path]==digest,path
        size=f.stat().st_size
        assert size and (f.suffix!='.mp4' or size>3000000)
        release[path]=[digest,size,TYPES[f.suffix]]
        objects[digest]=[size,chunks]
        source[digest]=str(f.resolve())
    for f in films:
        add(f['file'])
        add(f['sub'])
        add('封面/'+Path(f['file']).stem+'.jpg')
        add('thumb/'+str(f['n']).zfill(2)+'.webp',False)
    for name in ['学习手册.pdf','开场15秒.mp4','字幕/开场15秒.srt']:add(name)
    for name in ['index.html','mark.svg']:add(name,False)
    for tag in ['skin-','viewer-']:
        file=re.search('(?:href|src)="('+tag+'[a-f0-9]+[.][a-z]+)"',(working/'index.html').read_text())[1]
        add(file,False)
    assert len(release)==107
    targets={'source':source,'objects':objects,'part_size':PART,'release':release}
    (working/'upload.json').write_text(clean_json(targets)+'\n')
    print('Ready',len(release),'paths,',len(objects),'objects,',sum(o[0]for o in objects.values()),'bytes')
    return targets

def assemble(targets,out,ingest):
    config=json.loads((out/'.openai/hosting.json').read_text())
    if config.get('r2')!='BUCKET' or 'static' in config:
        raise ValueError('Use the dedicated classroom Worker with its own BUCKET binding.')
    handler=(SRC/'serve.js').read_text()
    trigger='/*@upload*/'
    assert handler.count(trigger)==1
    if ingest:
        handler=handler.replace(trigger, (SRC/'ingest.js').read_text().replace('{}/*@parts*/',clean_json(targets['objects'])).replace('0/*@partSize*/',str(PART)))
    else:
        handler=handler.replace(trigger+'\n','')
        handler=handler.replace('    if (awaiting && path.startsWith("/ingest/")) return await importer(request, env, path);\n','')
        assert 'importer(' not in handler and 'uploadPart(' not in handler and '.put(' not in handler
    handler=handler.replace('{}/*@files*/',clean_json(targets['release'])).replace('false/*@pending*/',json.dumps(ingest))
    assert '/*@' not in handler
    (out/'worker').mkdir(exist_ok=True)
    (out/'worker/index.js').write_text(handler)
    print('Built',len(handler.encode()),'bytes.', 'Private upload window.' if ingest else 'Read only.')

if __name__=='__main__':
    if not __debug__:
        raise SystemExit('Use a standard Python interpreter with assertions enabled.')
    p=argparse.ArgumentParser()
    p.add_argument('delivery',type=Path)
    p.add_argument('stage',type=Path)
    p.add_argument('site',type=Path)
    p.add_argument('--ingest',action='store_true')
    p.add_argument('--reuse',action='store_true',help='Use previously verified build files if only the Worker changed')
    a=p.parse_args()
    data=json.loads((a.stage/'upload.json').read_text()) if a.reuse else build(a.delivery,a.stage)
    assemble(data,a.site,a.ingest)
