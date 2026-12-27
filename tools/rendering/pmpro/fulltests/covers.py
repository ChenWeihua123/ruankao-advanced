from pathlib import Path
import re,json,collections,xml.etree.ElementTree as ET,hashlib,subprocess as sp
D=Path('/workspace/sites/ke-du/dist')
O=Path('/workspace/scratch/pmpro/fulltests/original')
root=Path('/workspace/ruankao-advanced/web')
data={}
ps=sorted((root/'series').glob('*.svg'))
assert len(ps)==147
for path in ps:
 key=path.stem
 original=O/path.name
 ref=path.read_text()
 assert ref.startswith('<svg') and 'script' not in ref.lower() and 'href' not in ref.lower()
 assert ET.fromstring(ref).tag.endswith('svg')
 if not original.exists():original.write_text(ref)
 assert ref==original.read_text()
 assert len(ref.strip())>1000
 data[key]=ref.strip()
def split(s):return re.split('(>[^<]+<|<text [^>]+>)',s)
def group(a):
 m={};breaks=[]
 for k,s in a.items():
  tokens=re.findall('<[^>]+>|[^<]+',s)
  if len(tokens) not in m:m[len(tokens)]=[]
  m[len(tokens)].append((k,tokens))
 return m
parts=[];table={};alltexts=[]
for size,items in group(data).items():
 fixed=[];indices=[]
 for i,col in enumerate(zip(*(t for k,t in items))):
  if len(set(col))==1:
   if fixed and isinstance(fixed[-1],str):fixed[-1]+=col[0]
   else:fixed.append(col[0])
  else:fixed.append(len(indices));indices.append(i)
 partId=len(parts);parts.append(fixed)
 for k,t in items:table[k]=[partId]+[t[i]for i in indices]
assert len(table)==147
for k,(g,*values) in table.items():
 assert data[k]==''.join(p if isinstance(p,str)else values[p] for p in parts[g])
print("layout counts:",collections.Counter(len(row)for row in table.values()))
def js(s):return json.dumps(s,ensure_ascii=False,separators=(',',':'))
src="""'use strict';
/* 教材课首帧。将共用的 SVG 结构存一次，在线和离线版的封面逐字一致。 */
const pmCovers=(()=>{
 const patterns="""+js(parts)+""";
 const data="""+js(table)+""";
 const cache=new Map();
 const svg=slug=>{
  const [n,...cells]=data[slug];
  return patterns[n].map(k=>typeof k==='number'?cells[k]:k).join('')
 };
 function url(slug){
  if(['file:','blob:'].includes(typeof location==='undefined'?'':location.protocol))return 'series/'+slug+'.svg';
  if(!cache.has(slug))cache.set(slug,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(slug)));
  return cache.get(slug)
 }
 return {svg,url}
})();
"""
P=Path('/workspace/scratch/pmpro/fulltests/covers.js')
P.write_text(src)
print(len(src.encode('utf8')))
for k in data:
 file=D/'series'/(k+'.svg')
 if file.is_file():assert file.read_text().strip()==data[k]
def cover_key(k):return k.split('/')[-1][:-4]
with open('fulltests/covers.json','w') as f:f.write(js({k:hashlib.sha256(s.encode('utf-8')).hexdigest()for k,s in data.items()}))
