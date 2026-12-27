import zopfli.zlib as zl,zlib,json,base64,hashlib,sys
from pathlib import Path as P
from multiprocessing import get_context
r=P('deep/plain');p=P('deep/pack')
prod=P('/workspace/sites/ke-du/dist/data')
def do(f):
 src=(r/f).read_text()
 header,raw=src.split('=',1)
 raw=raw.strip().rstrip(';')
 assert json.loads(raw)
 buf=raw.encode()
 dst=P('terms/work')/(f+'.z')
 h=hashlib.sha256(buf).digest()
 if dst.is_file() and dst.read_bytes()[:32]==h:compressed=dst.read_bytes()[32:]
 else:
  compressed=zl.compress(buf,numiterations=13)
  dst.write_bytes(h+compressed)
 assert zlib.decompress(compressed)==buf
 b=base64.b64encode(compressed).decode()
 head=(p/f).read_text().split("=readStudyTable('")[0]
 end=(p/f).read_text().split("',")[-1]
 data=head+"=readStudyTable('"+b+"',"+end
 saved=(p/f).stat().st_size-len(data.encode())
 assert saved>=0
 (p/f).write_text(data)
 print(f,saved,flush=True);return saved
if __name__=='__main__':
 files=list(json.loads(P('deep/manifest.json').read_text()))
 with get_context('fork').Pool(3)as pool:a=pool.map(do,files)
 print('total',sum(a))
 import subprocess as sp
 sp.run(['node','deep/testpack.cjs'],check=True)
 for f in files:(prod/f).write_bytes((p/f).read_bytes())
