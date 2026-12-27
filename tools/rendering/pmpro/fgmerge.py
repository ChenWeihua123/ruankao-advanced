from pathlib import Path
import json,sys,shutil,hashlib,math
root=Path('/workspace/sites/ke-du')
online=root/'dist'
read=lambda p:json.loads(Path(p).read_text())
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
cost=lambda n:((n+511)//512)*512
price=lambda p:512+(cost(p.stat().st_size)if p.is_file()else 0)
size=lambda n:((n+10239)//10240)*10240
limit=268435456
baseline=2048+sum(price(p)for p in [root/'.openai',root/'.openai/hosting.json',online,*online.rglob('*')])
old=read('solutions/qa.json')
bench=Path('charts/bench/27')
opts=[]
for v in old:
 n=v['n'];key='film'+str(n)+'.mp4';new=read(bench/(key[:-4]+'.json'))
 p=online/'solutions'/key;base=Path('solutions/web')/key;alt=bench/key
 assert sha(p)in (new['hash'],v['hash'])and v['hash']==new['source']==sha(base)
 assert v['original']==new['original']==sha(Path('solutions')/key)
 assert sha(alt)==new['hash'] and new['size']==alt.stat().st_size and base.stat().st_size==v['size']
 assert new['minimum']>.99 and new['score']>.995
 baseline+=cost(v['size'])-cost(p.stat().st_size)
 opts.append((v,new,p,base,alt))
def score(r):
 t=r[1]
 return t['delta']**.65/(1-.65*t['minimum']-.35*t['score'])**1.95
print('Previous sizes plus updates',size(baseline),'over by',size(baseline)-limit)
target=int(sys.argv[1])
changed=[];modified=[];stats=[]
for v,t,p,src,alt in sorted(opts,key=score,reverse=True):
 if size(baseline)>limit-target:
  baseline-=cost(v['size'])-cost(t['size'])
  v.update({k:t[k] for k in ['hash','size','mode','score','minimum','sound','count']})
  src=alt;changed.append(v['n']);stats.append(t)
 if sha(p)!=v['hash']:modified.append((v,p,src))
assert size(baseline)<=limit-target
print('rebuilt',sorted(changed),'total',size(baseline),'left',limit-size(baseline),'min and mean',min(t['minimum']for t in stats),min(t['score']for t in stats),'frames',sum(t['count']for t in stats))
if '--stage'in sys.argv:
 for v,p,src in modified:
  shutil.copyfile(src,p)
  assert sha(p)==v['hash']
 Path('charts/solmerged.json').write_text(json.dumps(old))
 Path('charts/changed.json').write_text(json.dumps(sorted(changed)))
