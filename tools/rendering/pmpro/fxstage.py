"""Package chapter exercises using existing lesson guides as single source of book answers."""
from fxvideo import *
import shutil
dest=Path('/workspace/sites/ke-du/dist')
source=Path('/workspace/ruankao-advanced/web')
draft='draft'in sys.argv
if not draft:
 for d in [dest,source]: (d/'workshop').mkdir(exist_ok=True)
records=[];seen=set()
for n in range(1,25):
 key='e'+str(n);name=key+'.mp4'
 f=work/(key+'-qa.json');rows=sections[n]
 if f.exists():
  entry=read(f);meta=read(work/(key+'.json'))
  assert entry['json']==digest(work/(key+'.json'))
  items=meta['items'];seconds=meta['seconds']
  assert abs(meta['length']/F-seconds)<.001
  assert entry['units']==len(items)
 else:
  assert draft,n
  items=[];seconds=0
  for src in rows:
   q=src.copy()
   q.update(start=seconds*F,reveal=(seconds+8)*F,review=(seconds+18)*F,stop=(seconds+29)*F,caption=[[seconds+9,seconds+17,src['script']]],silent=src['key']in reject)
   items.append(q);seconds+=29
 if not draft:
  assert read(root/'qa.json')[n-1]==entry
  for d,s,check in [(dest,root/'web','hash'),(source,root/'hq','original')]:
   p=s/name;assert digest(p)==entry[check]
   shutil.copyfile(p,d/'workshop'/name)
  assert digest(work/(key+'.srt'))==entry['srt']
  shutil.copyfile(work/(key+'.srt'),dest/'workshop'/(key+'.srt'))
 data=[]
 for j,(src,q)in enumerate(zip(rows,items)):
  assert q['i']==j+1 and q['n']==n and q['q']not in seen
  assert all(q[z]==src[z] for z in ['pg','unit','q','why','how','ans','ex','title'])
  seen.add(q['q'])
  assert 'z97.' not in q['q']
  assert q['silent']==(src['key']in reject)
  subs=[[round(s*F),w]for s,e,w in q['caption']]
  data.append([q[field]for field in ['pg','unit','q','why','how','start','reveal','review','stop']]+[int(q['silent']),subs,src['script']])
 assert len(data)==len(rows)==len(items)
 records.append(dict(n=n,seconds=seconds,items=data))
assert len(seen)==len(quizzes)==238
file=dest/'data/workshop.js'
s='const pmWorkshopFilms='+encode(records)+';\n'
if draft:s='// cue point tests only\n'+s
file.write_text(s)
print(len(records),len(seen),len(s.encode()),sum(t['seconds']for t in records),'draft'if draft else'ready')
