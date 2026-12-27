from pathlib import Path
import hashlib,sys,json,math,shutil
base=Path('/workspace/sites/ke-du')
q=Path('exercise/quality')
load=lambda p:json.loads(Path(p).read_text())
digest=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
old=load('compact/qa.json')
versions={x['g']:x for x in load(q/'selection.json')}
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
 assert digest(p)in [t['web'],t['hash']] and digest(s1)==t['web'] and digest(s2)==t['hash']
 assert s1.stat().st_size==v['size'] and s2.stat().st_size==t['size']
 needed+=cost(v['size'])-cost(p.stat().st_size)
 t['s1']=s1;t['s2']=s2;t['p']=p
print('baseline',total(needed),'over limit by',total(needed)-limit)
# Protect diagrams with the most variation. Favor large savings on similar pages.
choices=sorted(versions.values(),key=lambda t:-t['delta']**.46/(1-.7*t['score']-.3*t['minimum'])**1.95)
take=[]
target=int(sys.argv[1])
for t in choices:
 if total(needed)<limit-target:break
 v=info[t['g']]
 needed-=cost(v['size'])-cost(t['size'])
 v.update(hash=t['hash'],size=t['size'],score=t['score'],minimum=t['minimum'],mode=t['mode'],sound=t['sound'])
 take.append(t['g'])
assert total(needed)<limit-target
print('target',total(needed),'left',limit-total(needed),len(take),'films',sum(versions[k]['size'] for k in take),min(versions[k]['minimum']for k in take),min(versions[k]['score']for k in take))
if '--stage'in sys.argv:
 for k,t in versions.items():
  chosen=t['s2']if k in take else t['s1']
  if digest(t['p'])!=info[k]['hash']:shutil.copyfile(chosen,t['p'])
  assert digest(t['p'])==info[k]['hash']
 Path('exercise/merged.json').write_text(json.dumps(old,separators=(',',':')))
 Path('exercise/changed.json').write_text(json.dumps(take))
