from pathlib import Path
import hashlib,sys,json,math,shutil,collections
base=Path('/workspace/sites/ke-du')
q=Path('bridge/test')
load=lambda p:json.loads(Path(p).read_text())
digest=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
old=load('bridge/merged.json')
versions={t['g']:t for t in old}
changed=[]
info={x['g']:x for x in load('compact/qa.json')}
assert len(old)==len(versions)==147
def cost(s):return math.ceil(s/512)*512
def cost1(p):return 512+(cost(p.stat().st_size) if p.is_file() else 0)
def total(v):return ((v+10239)//10240)*10240
paths=[base/'.openai',base/'.openai/hosting.json',base/'dist',*(base/'dist').rglob('*')]
needed=2048+sum(cost1(p)for p in paths)
limit=268435456
site=lambda k:base/'dist/series'/(k.replace('.','-')+'.mp4')

dest=lambda k,v:q/('24-'+str(v['kb']))/(k.replace('.','-')+'.mp4')
def blocks(x):return cost(x['size'])
variants=collections.defaultdict(list)
mux=load("terms/variants.json")
origins={v['g']:v['hash']for v in load('board/merged.json')}
for k,v in versions.items():
 p=site(k)
 for kb in (40,38,36):
  if kb>v['kb']:continue
  t=mux.get(k+'-'+str(kb))
  if not t or t['size']>=v['size']:continue
  assert t['kb']==kb and t['sr']==24 and all(v[w]==t[w] for w in ['original','frames','duration','units','parts','captions','minimum','score','mode'])
  assert t['origin']==origins[k] and t['correlation']>=.991 and t['worst']<.00498
  if t['kb']==v['kb']:assert t['sound']==v['sound']
  if blocks(t)<blocks(v):variants[k].append(t)
 assert digest(p)in [v['hash']]+[x['hash']for x in variants[k]]
 needed+=cost(v['size'])-cost(p.stat().st_size)
print('baseline',total(needed),'over limit by',total(needed)-limit,flush=True)
target=int(sys.argv[1])
chosen={}
# Minimize weighted differences versus approved original soundtrack at 16 kHz independently of the pictured frames.
goal=max(0,math.ceil((needed-math.floor((limit-target)/10240)*10240)/512))
dp={0:(0,[])}
for k,ls in variants.items():
 v=versions[k]
 out=dict(dp)
 for t in ls:
  if t['correlation']<=.9905:continue
  loss=(v['parts']*(max(0,t['loss']-v['loss'])*.64+max(0,t['worst']-v['worst'])*.17+max(0,min(.9935,v['correlation'])-t['correlation'])*.19)+.001)
  delta=(blocks(v)-blocks(t))//512
  for num,(prev,path) in dp.items():
   z=max(0,min(goal,num+delta))
   if z not in out or out[z][0]>prev+loss:out[z]=(prev+loss,path+[t])
 dp=out
if goal not in dp:print('feasible',max(dp)*512,'wanted',goal*512);quit(1)
for t in dp[goal][1]:
 k=t['g'];v=versions[k]
 needed+=blocks(t)-blocks(v);chosen[k]=t
 v.update({s:t[s]for s in ['hash','size','sound','correlation','kb','sr','loss','worst']})
assert total(needed)<=limit-target
print('target',total(needed),'spare',limit-total(needed),'web films changed',len(chosen),'min corr',min(t['correlation']for t in chosen.values()),'loss',sum(t.get('loss',0)*t['parts']for t in versions.values())/1404,'modes',collections.Counter(t['kb']for t in chosen.values()),'new bytes',sum(t['size']for t in chosen.values()),flush=True)
Path('terms/proposed.json').write_text(json.dumps(old,separators=(',',':')))
if '--stage'in sys.argv:
 from bropt import scan
 from gxchunks import ff
 import subprocess as sp
 for k,t in versions.items():
  p=site(k)
  if digest(p)!=t['hash']:
   src=dest(k,t)
   tmp=p.with_suffix('.part.mp4');ff(src,tmp)
   assert digest(tmp)==t['hash']
   v,a,dt=scan(tmp)
   assert v==scan(p)[0]and (v,a,dt)==scan(src) and a==t['sound']and abs(dt-t['duration'])<.023
   tmp.replace(p)
  assert digest(p)==t['hash']
 final={p[12:-4].replace('-','.')for p in sp.check_output(['git','-C',str(base),'diff','--name-only','--','dist/series/'],text=True).splitlines() if p.endswith('.mp4')}
 assert final==set(chosen)
 Path('terms/merged.json').write_text(json.dumps(old,separators=(',',':')))
 Path('terms/changed.json').write_text(json.dumps(sorted(final)))
 print('verbatim image tracks and aligned timestamps',len(chosen))
