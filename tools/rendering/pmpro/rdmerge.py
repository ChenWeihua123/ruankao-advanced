from pathlib import Path
import hashlib,sys,json,math,shutil,collections
base=Path('/workspace/sites/ke-du')
q=Path('exercise/quality')
load=lambda p:json.loads(Path(p).read_text())
digest=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
old=load('weave/merged.json')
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
dest=lambda k,v:q/v['mode']/(k.replace('.','-')+'.mp4')
variants=collections.defaultdict(list)
for t in load('weave/choices.json')+load('board/choices.json'):
 k=t['g']
 if t['size']>=versions[k]['size']:continue
 assert t['mode']in ['q29','q30','q31'] and t['minimum']>.990 and t['score']>.9925
 v=versions[k]
 assert t['sound']==v['sound']and t['n']==v['frames'] and t['web']==info[k]['hash'] and t['original']==v['original']
 assert 0<t['size']==dest(k,t).stat().st_size
 variants[k].append(t)
for k,v in versions.items():
 p=site(k)
 assert digest(p)in [v['hash']]+[x['hash']for x in variants[k]]
 needed+=cost(v['size'])-cost(p.stat().st_size)
print('baseline',total(needed),'over limit by',total(needed)-limit)
def blocks(x):return cost(x['size'])
target=int(sys.argv[1])
chosen={}
# Dynamic program minimizing total change over the original frames under the archive size limit.
# Include a small overhead per changed video.
goal=math.ceil((needed-math.floor((limit-target)/10240)*10240)/512)
dp={0:(0,[])}
for k,ls in variants.items():
 v=versions[k]
 out=dict(dp)
 for t in ls:
  if t['minimum']<=.9919:continue
  loss=v['frames']*(max(0,v['minimum']-t['minimum'])*1.4+max(0,v['score']-t['score'])*.9)+.29
  delta=(blocks(v)-blocks(t))//512
  for num,(prev,path) in dp.items():
   z=min(goal,num+delta)
   if z not in out or out[z][0]>prev+loss:out[z]=(prev+loss,path+[t])
 dp=out
if goal not in dp:print('feasible',max(dp)*512,'wanted',goal*512);quit(1)
for t in dp[goal][1]:
 k=t['g'];v=versions[k]
 needed+=blocks(t)-blocks(v);chosen[k]=t
 v.update({s:t[s]for s in ['hash','size','minimum','mode','sound','score']})
 assert digest(dest(k,t))==v['hash']
assert total(needed)<=limit-target
print('target',total(needed),'left',limit-total(needed),'web films changed',len(chosen),'min SSIM',min(t['minimum']for t in chosen.values()),'min avg',min(t['score']for t in chosen.values()),'modes',collections.Counter(t['mode']for t in chosen.values()),'new bytes',sum(t['size']for t in chosen.values()))
if '--stage'in sys.argv:
 for k,t in versions.items():
  p=site(k)
  if digest(p)!=t['hash']:
   src=dest(k,t);assert digest(src)==t['hash']
   tmp=p.with_suffix('.part');shutil.copyfile(src,tmp);tmp.replace(p)
  assert digest(p)==t['hash']
 import subprocess as sp
 final={p[12:-4].replace('-','.')for p in sp.check_output(['git','-C',str(base),'diff','--name-only','--','dist/series/'],text=True).splitlines() if p.endswith('.mp4')}
 assert final==set(chosen)
 Path('board/merged.json').write_text(json.dumps(old,separators=(',',':')))
 Path('board/changed.json').write_text(json.dumps(sorted(final)))
