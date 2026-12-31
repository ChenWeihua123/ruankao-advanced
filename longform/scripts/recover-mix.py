"""Recover the finished AAC mixes from the MP4s if working from source control only.

Usage: python3 scripts/recover-mix.py PATH_TO_UNZIPPED_COLLECTION
Only writes missing audio. Never touches the supplied media.
"""
from pathlib import Path
import argparse,hashlib,subprocess as sp,json,os,re
def hashtrack(f):
    return sp.check_output(['ffmpeg','-hide_banner','-nostdin','-v','error','-i',str(f),'-map','0:a:0','-c','copy','-f','hash','-hash','sha256','-'])
def plan(id):
    return json.loads(Path('work/plans',id+'.json').read_text())
def run():
    par=argparse.ArgumentParser(description='从成片无损提取 AAC 混音，跳过已有音轨。')
    par.add_argument('folders',nargs='+',type=Path)
    folders=[f.resolve(strict=True) for f in par.parse_args().folders]
    root=Path(__file__).resolve().parents[1]
    os.chdir(root)
    dest=Path('public/mix')
    dest.mkdir(parents=True,exist_ok=True)
    if not Path('work/plans/catalog.json').exists():
        import sys
        sp.run([sys.executable,'scripts/compose.py','--edit-only'],check=True)
    if not Path('work/plans/Promo.json').exists():
        import sys
        sp.run([sys.executable,'scripts/promo.py'],check=True)
    ids=[f'Ch{n:02}'for n in range(1,25)]+['Promo']
    needed={id for id in ids if not(dest/(id+'.m4a')).exists()}
    for folder in folders:
        for path in sorted(folder.rglob('*.mp4')):
            m=re.match(r'^(\d\d)-',path.stem)
            key='Promo'if path.stem=='知序-找回那一分'else 'Ch'+m[1]if m else None
            if key not in needed:continue
            p=plan(key)
            if key!='Promo'and path.stem!=key[2:]+'-'+p['title']:continue
            target=dest/(key+'.m4a')
            build=dest/(key+'.restoring.m4a')
            sp.run(['ffmpeg','-nostdin','-y','-threads','1','-loglevel','error','-i',str(path),'-map','0:a:0','-c:a','copy','-map_metadata','-1',
                    '-map_chapters','-1','-metadata:s:a:0','language=zho','-movflags','+faststart',str(build)],check=True)
            meta=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(build)]))
            s,=meta['streams']
            assert s['codec_name']=='aac'and int(s['sample_rate'])==48000
            assert s['channels']==(2 if key=='Promo'else 1)
            assert abs(float(s['duration'])-p['frames']/p['fps'])<=.035,(key,s['duration'])
            assert hashtrack(build)==hashtrack(path)
            build.replace(target)
            print(key,round(float(s['duration']),3),'s')
            needed.remove(key)
    if needed:print('当前还缺少这些音轨',' '.join(sorted(needed)))
    else:print('已备齐 25 条混音。')
    print('运行 node scripts/prepare.cjs 刷新合成列表。')
if __name__=='__main__':run()
