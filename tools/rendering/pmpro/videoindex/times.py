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

import tempfile
out=json.loads((base/'render.json').read_text())
assert len(out)==len(raw)==347
count=collections.Counter()
diff=collections.Counter()
with tempfile.TemporaryDirectory() as folder:
 path=Path(folder)/'transcript.srt'
 for fn,s in out.items():
  k,slug=fn.split('/')
  ref=app/labels[k]/'视频'/(slug+'.srt') if k in labels else web/(fn+'.srt')
  sheet=srt(ref)
  path.write_text(s,encoding='utf-8')
  data=srt(path)
  assert len(data)==len(sheet)
  for i,(row,ex) in enumerate(zip(data,sheet)):
   assert row[1]==ex[1],(fn,i,row,ex)
   d=max(abs(row[0]-ex[0]),abs(row[2]-ex[2]))
   diff[d]+=1
   assert d<=1,(fn,i,row,ex)
  count[k]+=len(data)
assert sum(count.values())==7211
print('Validated all captions',count,diff)
