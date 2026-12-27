"""Teach process and goal checks from the same scenes. Validate IDs against the deployed series first."""
from pdvideo import *
import shutil
dest=Path('/workspace/sites/ke-du/dist')
source=Path('/workspace/ruankao-advanced/web')
draft='draft'in sys.argv
def digest(path):return hashlib.sha256(path.read_bytes()).hexdigest()
if not draft:
 for d in [dest,source]: (d/'evidence').mkdir(exist_ok=True)
records=[];seen=set();course={}
book=json.loads((dest/'data/major.js').read_text().split('=',1)[1].strip().rstrip(';'))
us={u['code']:u for u in book['units']}
for n in range(1,19):
 key='d'+str(n);name=key+'.mp4'
 f=work/(key+'-qa.json');rows=sections[n]
 meta=read(work/(key+'.json'))
 units0=meta['items'];seconds=meta['seconds'];voice=round(sum(p['duration']for p in meta['parts']),4)
 assert abs(meta['length']/F-seconds)<.001
 if not draft:
  entry=read(f)
  assert entry['json']==digest(work/(key+'.json')) and entry['units']==len(units0)
  assert read(root/'qa.json')[n-1]==entry
  for d,s,check in [(dest,root/'web','hash'),(source,root/'hq','original')]:
   p=s/name;assert digest(p)==entry[check]
   shutil.copyfile(p,d/'evidence'/name)
  assert digest(work/(key+'.srt'))==entry['srt']
  shutil.copyfile(work/(key+'.srt'),dest/'evidence'/(key+'.srt'))
 data=[]
 for j,(g,u)in enumerate(zip(rows,units0)):
  c=g['id'];q=tasks[c];assert c==u['code'] and u['i']==j+1 and len(q)==11 and q[0]==c
  assert q[2]not in seen and q[2].endswith('？') and len(q[2])<=112;seen.add(q[2])
  assert not any(re.search('[;:；：<>|\n�]',s) for s in q)
  assert all(re.fullmatch('[^【】]*【[^【】]+】[^【】]*',s)for s in q[3:6])
  assert len(set(q[10].split()))==2 and all(spec[k]['n']==18 if n<=10 else spec[k]['n']!=18 for k in q[10].split())
  if n<=10:
   assert all(us[k]['process']==g['group'] and us[k]['section']==g['section'] and us[k]['items']==g['items'][idx]for idx,k in enumerate(g['codes']))
   main=g['codes'][0]
  else:
   main=g['code'];assert us[main]['targets'][g['index']][0]==g['key']
  course[c]=main
  assert len(diagrams[c])==7
  data.append(q+[main,g.get('index',-1),diagrams[c],u['start'],u['reveal'],u['steps'],u['critique'],u['stop'],u['caption']])
 assert len(data)==len(rows)==len(units0)
 records.append(dict(n=n,seconds=seconds,voice=voice,items=data))
assert len(seen)==len(tasks)==88 and sum(len(row['items'])for row in records[:10])==49
file=dest/'data/evidence.js'
s='const pmEvidenceFilms='+encode(records)+';\n'
file.write_text(s)
print(len(records),len(seen),len(s.encode()),sum(t['seconds']for t in records),sum(t['voice']for t in records),'draft'if draft else'ready')
