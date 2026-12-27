from pathlib import Path
import tempfile,zipfile,json,sys,subprocess as sp
from hashlib import sha256
root=Path('/workspace/ruankao-advanced')
build=Path('/workspace/sites/ke-du/dist')
qa={t['g'].replace('.','-')+'.mp4':t for t in json.loads(Path('/workspace/scratch/pmpro/terms/merged.json').read_text())}
soldir=Path('/workspace/scratch/pmpro/solutions')
clinicdir=Path('/workspace/scratch/pmpro/clinic')
qa.update({v['file']:v for v in json.loads(Path('/workspace/scratch/pmpro/exercise/qa.json').read_text())})
qa.update({v['file']:v for v in json.loads(Path('/workspace/scratch/pmpro/trial/qa.json').read_text())})
qa.update({v['file']:v for v in json.loads((clinicdir/'qa.json').read_text())})
qa.update({f"film{v['n']}.mp4":v for v in json.loads(Path('/workspace/scratch/pmpro/charts/solmerged.json').read_text())})
qa.update({v['id']+'.mp4':v for v in json.loads(Path('/workspace/scratch/pmpro/essentials/qa.json').read_text())})
def sync(name):
 src=build/name;out=root/'web'/name
 if str(name).startswith(('series/','solutions/','media/','clinic/','workshop/','evidence/')) and str(name).endswith('.mp4'):
  x=qa[src.name]
  assert sha256(src.read_bytes()).hexdigest()==x['hash']
  if str(name).startswith('solutions/'):
   assert sha256((soldir/src.name).read_bytes()).hexdigest()==x['original']
   out.parent.mkdir(exist_ok=True,parents=True)
   if not out.is_file()or sha256(out.read_bytes()).hexdigest()!=x["original"]:
    temp=out.with_suffix(".changed");temp.write_bytes((soldir/src.name).read_bytes());temp.replace(out)
  assert sha256(out.read_bytes()).hexdigest()==x['original']
  return
 out.parent.mkdir(exist_ok=True,parents=True)
 if out.exists() and out.read_bytes()==src.read_bytes():return
 temp=out.with_suffix('.changed');temp.write_bytes(src.read_bytes());temp.replace(out)
for name in sorted(build.rglob('*')):
 if name.is_file():sync(name.relative_to(build))
def files(parent):return {str(x.relative_to(parent))for x in parent.rglob('*')if x.is_file()}
poster={'series/'+p.name for p in (root/'web/series').glob('*.svg')}
assert len(poster)==147
assert files(build)==files(root/'web')-poster
for fname in poster:
 assert (root/'web'/fname).read_bytes()==(Path('/workspace/scratch/pmpro/fulltests/original')/Path(fname).name).read_bytes()
print('Matched',len(files(build)),'files including',len(qa),'full-size movies')
chartdir=Path('/workspace/scratch/pmpro/charts')
ac=chartdir/'hq'
dst=root/'信息系统项目管理师'/'高项专题'/'图表精讲'/'视频'
dst.mkdir(exist_ok=True,parents=True)
hashfile=lambda p:sha256(p.read_bytes()).hexdigest()
for x in json.loads((chartdir/'qa.json').read_text()):
 fn=x['file'];sub=fn[:-4]+'.srt'
 for name,h in [(fn,'original'),(sub,'srt')]:
  assert hashfile(ac/name)==x[h]
  dest=dst/name
  if not dest.exists()or hashfile(dest)!=x[h]:dest.write_bytes((ac/name).read_bytes())
  assert hashfile(dest)==x[h]
 assert hashfile(root/'web/atlas'/x['track'])==x['hash']
 assert hashfile(root/'web/atlas'/sub)==x['voiceSrt']
assert len(files(dst))==48
print('24 diagram chapters and SRT verified')


chartdir=Path('/workspace/scratch/pmpro/weave')
ac=chartdir/'hq'
dst=root/'信息系统项目管理师'/'高项专题'/'过程拆解'/'视频'
dst.mkdir(exist_ok=True,parents=True)
hashfile=lambda p:sha256(p.read_bytes()).hexdigest()
for x in json.loads((chartdir/'qa.json').read_text()):
 fn=x['file'];sub=fn[:-4]+'.srt'
 for name,h in [(fn,'original'),(sub,'srt')]:
  assert hashfile(ac/name)==x[h]
  dest=dst/name
  if not dest.exists()or hashfile(dest)!=x[h]:dest.write_bytes((ac/name).read_bytes())
  assert hashfile(dest)==x[h]
 assert hashfile(root/'web/weave'/x['track'])==x['hash']
 assert hashfile(root/'web/weave'/sub)==x['voiceSrt']
assert len(files(dst))==98
print('49 process films and SRT verified')

chartdir=Path('/workspace/scratch/pmpro/board')
ac=chartdir/'hq'
dst=root/'信息系统项目管理师'/'高项专题'/'绩效推演'/'视频'
dst.mkdir(exist_ok=True,parents=True)
hashfile=lambda p:sha256(p.read_bytes()).hexdigest()
for x in json.loads((chartdir/'qa.json').read_text()):
 fn=x['file'];sub=fn[:-4]+'.srt'
 for name,h in [(fn,'original'),(sub,'srt')]:
  assert hashfile(ac/name)==x[h]
  dest=dst/name
  if not dest.exists()or hashfile(dest)!=x[h]:dest.write_bytes((ac/name).read_bytes())
  assert hashfile(dest)==x[h]
 assert hashfile(root/'web/board'/x['track'])==x['hash']
 assert hashfile(root/'web/board'/sub)==x['voiceSrt']
assert len(files(dst))==16
print('8 performance films and SRT verified')


chartdir=Path('/workspace/scratch/pmpro/bridge')
ac=chartdir/'hq'
dst=root/'信息系统项目管理师'/'高项专题'/'考纲跟学'/'视频'
dst.mkdir(exist_ok=True,parents=True)
hashfile=lambda p:sha256(p.read_bytes()).hexdigest()
for x in json.loads((chartdir/'qa.json').read_text()):
 fn=x['file'];sub=fn[:-4]+'.srt'
 for name,h in [(fn,'original'),(sub,'srt')]:
  assert hashfile(ac/name)==x[h]
  dest=dst/name
  if not dest.exists()or hashfile(dest)!=x[h]:dest.write_bytes((ac/name).read_bytes())
  assert hashfile(dest)==x[h]
 assert hashfile(root/'web/bridge'/x['track'])==x['hash']
 assert hashfile(root/'web/bridge'/sub)==x['voiceSrt']
assert len(files(dst))==52
print('26 syllabus films and SRT verified')

chartdir=Path('/workspace/scratch/pmpro/terms')
ac=chartdir/'hq'
dst=root/'信息系统项目管理师'/'高项专题'/'英语精读'/'视频'
dst.mkdir(exist_ok=True,parents=True)
hashfile=lambda p:sha256(p.read_bytes()).hexdigest()
for x in json.loads((chartdir/'qa.json').read_text()):
 fn=x['file'];sub=fn[:-4]+'.srt'
 for name,h in [(fn,'original'),(sub,'srt')]:
  assert hashfile(ac/name)==x[h]
  dest=dst/name
  if not dest.exists()or hashfile(dest)!=x[h]:temp=dest.with_suffix('.building');temp.write_bytes((ac/name).read_bytes());temp.replace(dest)
  assert hashfile(dest)==x[h]
 if x.get('track'):assert hashfile(root/'web/reading'/x['track'])==x['hash']
 if x.get('track'):assert hashfile(root/'web/reading'/sub)==x['voiceSrt']
assert len(files(dst))==52
print('26 English films and SRT verified')
