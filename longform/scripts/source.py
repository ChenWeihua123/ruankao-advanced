"""Create a standalone, editable Remotion project from explicitly selected inputs.

No take library, provider state, book PDF, original classroom audio, website
build, repository metadata, dependency cache or environment files are included.
"""
import os,sys,re,shutil,hashlib,json,zipfile,subprocess as sp
from pathlib import Path
from materials import write_zip,PACK,filehash
os.chdir(Path(__file__).resolve().parents[1])
LABEL='知序-Remotion工程'
DIR=Path('work/source-test')
def require(file):
    f=Path(file)
    assert f.exists()and f.is_file()and not f.is_symlink(),f
    return f
def collect():
    files={}
    for k in ('package.json','package-lock.json','.gitignore','README.md','requirements-qa.txt'):
        files['longform/'+k]=require(k)
    for folder,exts in {'guide':('js','css','html','py'),'src':('jsx','js'),'content':('json','txt'),'scripts':('cjs','py'),
                        'online':('js','css','cjs','py','md')}.items():
        for suffix in exts:
            for f in sorted(Path(folder).glob('*.'+suffix)):
                files['longform/'+str(f)]=require(f)
    # Only the animation libraries read in assemble.cjs and the cumulative edit.
    kit='vocab motion illustrate classes schedule props locations vignettes stories panels sequence pointmap points worked workshop extras studio terms advanced drills'.split()
    for item in kit:
        name='tools/animation/'+item+'.js'
        files[name]=require('../'+name)
    for i in range(1,28):
        name=f'tools/animation/final/ch{i:02}.json'
        files[name]=require('../'+name)
    for id in ['Promo']+[f'Ch{i:02}'for i in range(1,25)]:
        for suffix in ('.json','.srt','.meta.txt','.markers.json','.captions.json','.audio.json'):
            f=require('work/plans/'+id+suffix)
            files['longform/'+str(f)]=f
        a=require('public/mix/'+id+'.m4a')
        files['longform/'+str(a)]=a
    for f in ('work/plans/catalog.json','work/plans/sections.tsv','work/plans/sources.json','work/visual-words.json'):
        files['longform/'+f]=require(f)
    files['AGENTS.md']=require('../AGENTS.md')
    files['开始使用.txt']=('知序 · 小签的项目课\\n\\n'
      '解压时保留目录结构。进入 longform，先读 README.md。\\n'
      '已附 25 条定稿混音。只做画面调整不需要单人声、单音乐文件，也不依赖网站服务。\\n'
      'tools 是相邻的教学动画资源目录，请和 longform 放在一起。\\n'
      '安装依赖后运行 npm run setup，再运行 npm run studio。\\n'
      '课件仅供本项目使用，传播前请核对教材、课程素材、站点和 Remotion 的使用授权。\\n').replace('\\n','\n').encode('utf-8-sig')
    for name,f in files.items():
        assert '..'not in Path(name).parts and not name.startswith(('/','.'))
        assert all(x not in name for x in ('/node_modules/','.dat','/voice/','/takes/','/audio/','/asr/','.pdf','.wav','.mp4','/private/')),name
        if isinstance(f,Path)and f.suffix!='.m4a':
            data=f.read_text(encoding='utf-8-sig')
            assert str(Path.cwd().resolve())not in data,name
    return files
def make():
    files=collect()
    files['文件校验.sha256']=''.join(filehash(f)+'  '+s+'\n'for s,f in sorted(files.items())).encode()
    target=PACK/(LABEL+'.zip')
    write_zip(target,LABEL,files)
    assert target.stat().st_size<=1_000_000_000
    print('Contains',len(files),'files and 25 mastered AAC tracks')
def clone():
    # Do not remove an existing project in case of user edits.
    if DIR.exists():raise FileExistsError(DIR)
    DIR.mkdir(parents=True)
    files=collect()
    for key,v in files.items():
        path=DIR/key;path.parent.mkdir(exist_ok=True,parents=True)
        if isinstance(v,Path):shutil.copyfile(v,path)
        else:path.write_bytes(v)
    print(DIR)
def smoke():
    # Compare the rebuilt audiovisual edit data. Generated scripts, assets and node_modules stay local.
    source=DIR/'longform'
    for dest in sorted(Path('work/plans').glob('*')):
        if dest.suffix in ('.json','.tsv','.srt','.txt'):
            assert (source/dest).read_bytes()==dest.read_bytes(),dest
    assert (source/'work/atelier.cjs').read_bytes()==Path('work/atelier.cjs').read_bytes()
    assert (source/'work/flags.json').read_bytes()==Path('work/flags.json').read_bytes()
    assert (source/'src/Root.jsx').read_bytes()==Path('src/Root.jsx').read_bytes()
    assert (source/'work/atlas.json').read_bytes()==Path('work/atlas.json').read_bytes()
    assert (source/'work/visual-words.json').read_bytes()==Path('work/visual-words.json').read_bytes()
    assert (source/'delivery/选课.html').read_bytes()==Path('delivery/选课.html').read_bytes()
    assert sorted(p.name for p in (source/'public/mix').glob('*.m4a'))==sorted([f'Ch{i:02}.m4a' for i in range(1,25)]+['Promo.m4a'])
    print('Rebuilt edit data, scene library, Remotion compositions, chapter index, captions and course player match.')
if __name__=='__main__':
    if sys.argv[1:]==['--clone']:clone()
    elif sys.argv[1:]==['--compare']:smoke()
    else:make()
