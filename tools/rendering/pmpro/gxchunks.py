from bropt import *
from tempfile import TemporaryDirectory
import shutil
ver=read('bridge/merged.json')
def locate(g,kb):return new/f'24-{kb}'/(g.replace('.','-')+'.mp4')
def ff(p,out):
 sp.run(['ffmpeg','-v','error','-xerror','-nostdin','-y','-i',str(p),'-map','0','-c','copy','-chunk_duration','2304000','-movflags','+faststart',str(out)],check=True)
def spot(v):
 g=v['g'];out=[]
 with TemporaryDirectory(dir='terms/work')as tmp:
  for kb in [v['kb'],*([38]if v['kb']>38 else[]),36]:
   p=locate(g,kb);r=read(p.with_suffix('.json'))
   assert r['hash']==digest(p)
   if kb==v['kb']:assert v['hash']==r['hash']
   if r['correlation']<.991 or r['worst']>.00498:continue
   dest=Path(tmp)/p.name;ff(p,dest)
   assert scan(dest)==scan(p)
   out.append(dict(r,hash=digest(dest),size=dest.stat().st_size,priorSize=r['size'],mux=True))
 return out
if __name__=='__main__':
 with ThreadPoolExecutor(3)as pool:
  data=list(pool.map(spot,ver))
 b=[a for ls in data for a in ls]
 Path('terms/variants.json').write_text(json.dumps({t['g']+'-'+str(t['kb']):t for t in b},separators=(',',':')))
 print(len(b),'identical timestamps, H.264 and AAC packets',sum(max([0]+[t['priorSize']-t['size']for t in ls])for ls in data),'possible saving',sum(max([0]+[v['size']-t['size']for t in ls])for ls,v in zip(data,ver)))
