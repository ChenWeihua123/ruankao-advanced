from pathlib import Path
import json, re, collections, unicodedata
dist=Path('/workspace/sites/ke-du/dist')
fld=Path(__file__).resolve().parent
def read(fp): return json.loads((fld/fp).read_text())
book=json.loads((dist/'data/major.js').read_text().split('=',1)[1].strip().rstrip(';'))
units={u['code']:u for u in book['units'] if u.get('page')}
order=list(units)
byPg=collections.defaultdict(list)
rows=[]
for chapter in range(1,25):
 for k,entry in read('page%d.json'%chapter).items():
  assert k.isdigit() and int(k)==len(rows)+1
  assert int(entry[0].split('.')[0])==chapter
  rows.append([int(k)]+entry)
assert len(rows)==730
rows+=read('overlaps.json')
assert len(rows)==788
rows.sort(key=lambda r:(r[0],order.index(r[1])))
assert len(set(r[2] for r in rows))==len(rows)
assert len(set(r[3] for r in rows))==len(rows)
assert set(r[1] for r in rows)==set(units)
assert set(r[0] for r in rows)==set(range(1,731))
words=[]
for p,c,h,q,a,x in rows:
 u=units[c]
 assert (u.get('leadPage') or u['page'])<=p<=u['end'],(p,c)
 assert 0<len(h)<=16 and q.endswith('？') and len(q)<=60
 kk=re.findall('【([^【】]+)】',a)
 assert 0<len(kk)<=6 and a.count('【')==a.count('】')==len(kk) and all(0<len(t)<=22 for t in kk)
 words+=kk
 assert 10<=len(a)<=112 and 18<=len(x)<=120
 assert not re.search(r'[：；:;<>|\\\n\uFFFD]|https?|微信|题库|最新软考|85817',h+q+a+x)
 assert c not in byPg[p]
 byPg[p].append(c)
assert len(words)==2028
target=dist/'data/margin.js'
target.write_text('const pmMarginData='+json.dumps(rows,ensure_ascii=False,separators=(',',':'))+';\n')
print(target.stat().st_size,'bytes',len(rows),'items',len(units),'courses',len(words),'prompts')
print(collections.Counter(map(len,byPg.values())))
print('bounds',[(i,min(r[0] for r in rows if units[r[1]]['chapter']==i),max(r[0] for r in rows if units[r[1]]['chapter']==i),sum(1 for r in rows if units[r[1]]['chapter']==i)) for i in range(1,25)])
