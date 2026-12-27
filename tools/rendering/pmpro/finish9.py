from pathlib import Path
import json,hashlib,zipfile,subprocess as sp
test=Path('/workspace/scratch/ziptest-9');out=Path('/workspace/知序-软考高级研习室-离线版.zip')
with zipfile.ZipFile(test/'archive.zip') as z:
 assert len(z.namelist())==785
 for name in z.namelist():assert z.read(name)==(test/name).read_bytes()
sp.run(['node','/workspace/scratch/pmpro/dom-major.cjs'],cwd=test,check=True)
with open('/workspace/scratch/pmpro/all-check.js','r')as src:sp.run(['node','/workspace/scratch/load.cjs'],cwd=test,stdin=src,check=True)
with open('/workspace/scratch/data-check.js','r') as src:sp.run(['node','/workspace/scratch/load.cjs'],cwd=test,stdin=src,check=True)
(test/'archive.zip').replace(out)
print(out,out.stat().st_size,hashlib.sha256(out.read_bytes()).hexdigest())
