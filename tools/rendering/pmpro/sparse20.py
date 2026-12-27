# Only finalized scratch intermediates with no links. Sparse blocks do not change timestamps, PCM, checksums or paths.
from pathlib import Path
import os,hashlib,subprocess,collections
total=0;count=0
for d in ['work','clinic/work','trial/work','exercise/work','solutions/work','charts/mix','weave/mix','board/mix']:
 old=total
 for f in sorted(Path(d).glob('*.wav')):
  assert f.resolve().parent==Path('/workspace/scratch/pmpro',d)and not f.is_symlink() and f.resolve()==Path.cwd()/f
  if f.stat().st_nlink!=1:continue
  n=f.stat().st_blocks;r=f.read_bytes()
  if r.count(b'\x00'*4096)<24:continue
  assert r[:4]==b'RIFF' and r[8:12]==b'WAVE'
  t=f.stat();a=f.with_suffix('.sparse20')
  assert not a.exists()
  subprocess.run(['cp','--sparse=always','--reflink=never','--preserve=mode,timestamps',str(f),str(a)],check=True)
  assert r==a.read_bytes()==f.read_bytes()and t.st_mtime_ns==a.stat().st_mtime_ns
  os.replace(a,f)
  assert r==f.read_bytes()
  total+=(n-f.stat().st_blocks)*512
  count+=1
 print(d,(total-old)//1000000,count,flush=True)
print('saved',total//1000000)
