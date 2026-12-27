from pathlib import Path
from shutil import copyfile
home=Path('/workspace/scratch/pmpro/fulltests')
web=Path('/workspace/ruankao-advanced/web/series')
base=Path('/workspace/sites/ke-du/dist')
files=list((home/'original').glob('*.svg'))
assert len(files)==147
dest=home/'unused'
dest.mkdir(exist_ok=True)
for p in files:
 a=base/'series'/p.name
 b=dest/p.name
 o=web/p.name
 assert a.exists()!=b.exists() and o.is_file()
 assert (a if a.exists()else b).read_bytes()==p.read_bytes()==o.read_bytes()
copyfile(home/'covers.js',base/'data/covers.js')
for p in files:
 a=base/'series'/p.name
 if a.is_file():a.rename(dest/p.name)
assert len(list(dest.glob('*.svg')))==147
print('checked & compacted posters')
