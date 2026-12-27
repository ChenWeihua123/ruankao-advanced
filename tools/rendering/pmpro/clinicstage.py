from clinicvideo import *
from collections import Counter
import shutil
dest=Path('/workspace/sites/ke-du/dist')
source=Path('/workspace/ruankao-advanced/web')
draft='draft'in sys.argv
if not draft:
 for d in [dest,source]: (d/'clinic').mkdir(exist_ok=True)
records=[]
used=set();seen=set()
for n in range(1,27):
 key='c'+str(n);name=key+'.mp4'
 f=work/(key+'-qa.json')
 if f.exists():
  entry=read(f)
  assert entry['json']==digest(work/(key+'.json'))
  meta=read(work/(key+'.json'))
  items=meta['items'];seconds=meta['seconds']
  assert abs(meta['length']/F-seconds)<.001
  assert entry['units']==len(items)
 else:
  assert draft
  # Layout tests only. Never emit a product with dummy cue points.
  items=[];seconds=0
  for u,(i,j)in zip(chapters[n],pick_order(n)):
   q=quizzes[u['code']].copy()
   opts=q.pop('choices').copy();correct=opts.pop(0)
   if j==2:opts.reverse()
   opts.insert(i,correct)
   q.update(key=i,options=opts,start=seconds*F,reveal=(seconds+9)*F,stop=(seconds+20)*F,caption=[[0,1,q['speech']]])
   items.append(q);seconds+=20
 if not draft:
  assert read(root/'qa.json')[n-1]==entry
  for d,s,check in [(dest,root/'web','hash'),(source,root/'hq','original')]:
   p=s/name;assert digest(p)==entry[check]
   shutil.copyfile(p,d/'clinic'/name)
  assert digest(work/(key+'.srt'))==entry['srt']
  shutil.copyfile(work/(key+'.srt'),dest/'clinic'/(key+'.srt'))
 data=[]
 for i,(u,q)in enumerate(zip(chapters[n],items)):
  assert q['code']==u['code']
  actual=quizzes[q['code']];assert all(q[z]==actual[z]for z in ['clue','page','q','ex'])
  assert q['options'][q['key']]==actual['choices'][0]
  assert q['code']not in used and q['q']not in seen
  used.add(q['code']);seen.add(q['q'])
  # Frame index in the source files. Caption copies support offline reading.
  data.append([q[field]for field in ['code','page','q','options','key','clue','ex','start','reveal','stop']]+[''.join(v[2]for v in q['caption'])])
 assert len(data)==len(chapters[n]) and len(items)==len(data)
 records.append(dict(n=n,seconds=seconds,items=data))
assert len(used)==len(quizzes)==429
file=dest/'data/clinic.js'
s="const pmClinicFilms="+json.dumps(records,ensure_ascii=False,separators=(',',':'))+';\n'
if draft:s='// cue point tests only\n'+s
file.write_text(s)
print(file,len(records),len(used),round(sum(t['seconds']for t in records),3),file.stat().st_size,Counter(x[4]for t in records for x in t['items']),draft,flush=True)
