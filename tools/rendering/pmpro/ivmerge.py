from pathlib import Path
import hashlib,sys,json,math,shutil
base=Path('/workspace/sites/ke-du')
q=Path('exercise/quality')
load=lambda p:json.loads(Path(p).read_text())
digest=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
old=load('compact/qa.json')
versions={x['g']:x for x in load(q/'selection.json')}
extra={t['g']:t for t in load('weave/choices.json')}
changed=[]
assert len(old)==len(versions)==147
info={x['g']:x for x in old}
def cost(s):return math.ceil(s/512)*512
def cost1(p):return 512+(cost(p.stat().st_size) if p.is_file() else 0)
def total(v):return ((v+10239)//10240)*10240
paths=[base/'.openai',base/'.openai/hosting.json',base/'dist',*(base/'dist').rglob('*')]
needed=2048+sum(cost1(p)for p in paths)
limit=268435456
for key,t in versions.items():
 v=info[key];name=key.replace('.','-')
 assert v['g']==key and t['web']==v['hash'] and t['original']==v['original'] and t['n']==v['frames']
 assert v['size']-t['size']==t['delta'] and t['minimum']>.990 and t['score']>.990,(key,t)
 p=base/'dist/series'/(name+'.mp4')
 s1=Path('compact')/(name+'-web.mp4')
 s2=q/t['mode']/(name+'.mp4')
 assert digest(p)in [t['web'],t['hash'],extra.get(key,{}).get('hash')] and digest(s1)==t['web'] and digest(s2)==t['hash']
 assert s1.stat().st_size==v['size'] and s2.stat().st_size==t['size']
 needed+=cost(v['size'])-cost(p.stat().st_size)
 t['s1']=s1;t['s2']=s2;t['p']=p
print('baseline',total(needed),'over limit by',total(needed)-limit)
for k,t in extra.items():
 a=versions[k]
 assert t['mode']=='q29'and t['size']<a['size']and t['minimum']>.990
 for key in ['sound','n','web','original']:assert a[key]==t[key]
 p=q/t['mode']/(k.replace('.','-')+'.mp4')
 assert t['size']==p.stat().st_size and digest(p)==t['hash']
 t.update(p=a['p'],s2=p)
# Keep all sources in offline ZIP. For the site, prefer high minimum and mean structural similarity.
target=int(sys.argv[1])
chosen={}
for k,t in versions.items():
 needed-=cost(info[k]['size'])-cost(t['size'])
 chosen[k]=t
print('first pass',total(needed),'left',limit-total(needed))
def score(t):
 k=t['g'];d=versions[k]['size']-t['size']
 return d**.56/(1-.4*t['score']-.6*t['minimum'])**2.55
for t in sorted(extra.values(),key=score,reverse=True):
 if total(needed)<limit-target:break
 k=t['g']
 needed-=cost(versions[k]['size'])-cost(t['size'])
 chosen[k]=t
assert total(needed)<limit-target
for k,t in chosen.items():
 info[k].update({v:t[v]for v in ['hash','size','minimum','mode','sound','score']})
 if digest(t['p'])!=t['hash']:changed.append(k)
print('target',total(needed),'left',limit-total(needed),'web films changed',len(changed),'q29',sum(t['mode']=='q29' for t in chosen.values()),'min SSIM',min(t['minimum']for t in chosen.values()),'min avg',min(t['score']for t in chosen.values()))
if '--stage'in sys.argv:
 for k,t in chosen.items():
  if k in changed:shutil.copyfile(t['s2'],t['p'])
  assert digest(t['p'])==info[k]['hash']
 import subprocess as sp
 final={p[12:-4].replace('-','.')for p in sp.check_output(['git','-C',str(base),'diff','--name-only','--','dist/series/'],text=True).splitlines() if p.endswith('.mp4')}
 assert final<=set(info)
 Path('weave/merged.json').write_text(json.dumps(old,separators=(',',':')))
 Path('weave/changed.json').write_text(json.dumps(sorted(final)))
