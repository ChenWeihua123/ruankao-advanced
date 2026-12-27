from pathlib import Path
import os,hashlib,collections
base=Path('/workspace/scratch')
# Only immutable files in this run's extracted QA folders. Keep the current build and all sources isolated.
cache={};shares=collections.Counter();seen=set()
for version in [7,8,9,11,12,13,14,15,16,17,"17b",18,19,20,21]:
 d=base/('ziptest-'+str(version))/('a24.srt' if version==17 else '知序-软考高级研习室')
 assert d.resolve()==d and d.is_dir() and not d.is_symlink() and (d/'web/index.html').exists()
 for path in sorted(d.rglob('*')):
  if path.is_dir():continue
  assert path.is_file()and not path.is_symlink() and path.resolve()==path
  sz=path.stat().st_size
  if sz<1024 or path.suffix not in ('.pdf','.srt','.mp4','.png','.webp','.svg','.m4a','.md','.js','.css','.html'):continue
  k=(path.relative_to(d),sz,hashlib.sha256(path.read_bytes()).digest())
  if k in cache:
   ref=cache[k];assert path.stat().st_dev==ref.stat().st_dev
   if path.samefile(ref):continue
   assert path.read_bytes()==ref.read_bytes()
   other=path.parent/(path.name+'.qa-temp')
   assert not other.exists()
   os.link(ref,other)
   os.replace(other,path)
   shares.update({version:sz})
  else:cache[k]=path
 print(version,shares[version]//1000000,'MB duplicate QA copies consolidated',flush=True)
print('total',sum(shares.values())//1000000,'MB')
