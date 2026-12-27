from pathlib import Path
import re,json,hashlib,math
import subprocess as sp
from concurrent.futures import ThreadPoolExecutor
assets=Path('/workspace/sites/ke-du/dist/media')
qa=json.loads(Path('essentials/qa.json').read_text())
def check(p):
 name=p['id']+'.mp4';base=Path('/workspace/ruankao-advanced/web/media')/name;dest=Path('essentials')/name
 assert hashlib.sha256(base.read_bytes()).hexdigest()==p['original']
 assert hashlib.sha256(dest.read_bytes()).hexdigest()==p['hash']
 assert math.isfinite(p['correlation'])and p['correlation']>.99
 r=sp.run(['ffmpeg','-hide_banner','-nostdin','-threads','1','-i',str(base),'-threads','1','-i',str(dest),'-filter_complex_threads','1','-filter_complex','ssim','-an','-f','null','-'],capture_output=True,check=True)
 return (float(re.search('All:([0-9.]+)',r.stderr.decode())[1]),name)
with ThreadPoolExecutor(max_workers=3)as pool:out=sorted(pool.map(check,qa))
print(len(out),out[:6],out[-1])
assert out[0][0]>.96
for _,name in out:(assets/name).write_bytes((Path('essentials')/name).read_bytes())
Path('essentials/ssim.json').write_text(json.dumps(out))
