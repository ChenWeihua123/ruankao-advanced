import json,re,collections
from pathlib import Path
base=Path('videoindex')
raw=json.loads((base/'base.json').read_text())
web=Path('/workspace/sites/ke-du/dist')
app=Path('/workspace/ruankao-advanced/信息系统项目管理师/高项专题')
labels={'atlas':'图表精讲','weave':'过程拆解','board':'绩效推演','bridge':'考纲跟学'}
def srt(f):
 ts=f.read_text(encoding='utf-8-sig')
 rows=[]
 for i,block in enumerate(re.split(r'\n\s*\n',ts.strip())):
  a,b,*body=block.splitlines()
  assert i+1==int(a),(f,i,a)
  both=[int(x)for x in re.findall('[0-9]+',b)]
  assert len(both)==8
  def t(h,m,s,ms):return ((h*60+m)*60+s)*1000+ms
  rows.append([t(*both[:4]),''.join(body),t(*both[4:])])
 return rows
count={}
types=collections.Counter()
bad=collections.Counter()
times={}
seen={}
examples={}
def diff(a,b):return abs(a-b)>1
for fn,(sec,lines) in raw.items():
 k,slug=fn.split('/')
 ref=web/(fn+'.srt')
 other=app/labels[k]/'视频'/(slug+'.srt') if k in labels else ref
 sheet=srt(other)
 assert all(0<=a<b<=sec*1000+1.1 for a,s,b in sheet),(fn,sec,sheet[-1])
 count[k]=count.get(k,0)+len(sheet)
 rows=lines
 if k=='clinic':
  chunks=[]
  for j,(st,s) in enumerate(lines):
   et=lines[j+1][0] if j<len(lines)-1 else sec+1
   q=[(a,r,b)for a,r,b in sheet if st*1000-100<=a<et*1000-100]
   if not q or ''.join(t for a,t,b in q)!=s:
    types['clinic-mismatch']+=1;examples.setdefault('clinic',(q,st,s))
   chunks.append([len(t) for a,t,b in q])
  times[fn]=[[a,b-a,len(t)]for a,t,b in sheet]
  continue
 if len(sheet)!=len(lines):types[k+'-length']+=1;examples.setdefault(k,(fn,len(sheet),len(lines)));continue
 for r,(a,t,b) in zip(lines,sheet):
  tm=r[0]
  if t!=r[1]:
   types[k+'-txt']+=1;examples.setdefault(k,(fn,t,r[1]))
  if diff(tm*1000,a):
   bad[k]+=1;seen[k]=max(seen.get(k,0),abs(tm*1000-a))
  if len(r)>2 and diff(r[2]*1000,b):types[k+'-stop']+=1
 if k in ['series','workshop']:times[fn]=[[a,b-a]for a,t,b in sheet]
print(count,sum(count.values()),types,bad,seen)
for k,v in examples.items():print(k,v)
assert not types and sum(count.values())==7211
assert set(bad)=={'workshop'} and seen['workshop']<42
print(len(json.dumps(times,separators=(',',':'))))
(base/'meta.json').write_text(json.dumps(times,separators=(',',':')))
