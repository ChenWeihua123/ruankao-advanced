from readme import *
from guide import guide
from zipfile import ZipFile,ZIP_DEFLATED
from collections import Counter
from unicodedata import category
import os
p=json.loads(Path('proof.json').read_text())
pages={vol(i):n for i,(title,n) in enumerate(d['books'],1)}
items=['index.html','README.md','打印指南.md','考试大纲.md','大纲样题解析.md',*pages]
def slug(t):
 return ''.join(c for c in t.lower() if category(c)[0] not in 'PS' or c in '-_').strip().replace(' ','-')
def confirm(folder):
 assert sorted([str(x.relative_to(folder)) for x in folder.rglob('*') if x.is_file()])==sorted(items)
 names=set(items)
 books=list(p['books'])
 docs={k:(folder/k).read_text() for k in items if k.endswith('.md')}
 ids={k:{slug(s) for s in re.findall('^#+ (.+)$',v,re.M)} for k,v in docs.items()}
 ids0=set(); links=Counter()
 for k,s in docs.items():
  for u in re.findall(r'\]\(([^)]+)\)',s):
   links[k]+=1
   if u.startswith('https://'):continue
   f,_,a=u.partition('#');f=f or k
   assert f in names,(k,f)
   if f in pages:
    books.append(u)
   elif f.endswith('.md'):
    assert not a or a in ids[f],(k,f,a,ids[f])
   elif f=='index.html':ids0.add(a or 'home')
   else:raise ValueError(u)
 for u in books:
  loc,_,v=u.partition('#')
  assert loc in pages,(loc,u)
  if v:assert v.startswith('page=') and 1<=int(v[5:])<=pages[loc],u
 assert len(p['books'])==3091 and len(set(v.split('#')[0] for v in books))==14
 for i in range(1,15):
  f=folder/vol(i)
  assert f.stat().st_size==meta[str(i)][1] and hashlib.sha256(f.read_bytes()).hexdigest()==meta[str(i)][2]
 assert (folder/'index.html').read_bytes()==Path('index.html').read_bytes()
 Path("md-ids.json").write_text(json.dumps(sorted(ids0)))
 print(len(books),'PDF page or book targets including MD',sum(links.values()),'MD links',len(ids0),'HTML routes')
def start():
 build();guide();confirm(root)
 target=W/(name+'.zip')
 temp=Path('package')/(name+'.tmp')
 with ZipFile(temp,'w',ZIP_DEFLATED,compresslevel=8) as z:
  for f in items:z.write(root/f,name+'/'+f)
 with ZipFile(temp) as z:
  assert len(z.namelist())==len(set(z.namelist()))==len(items)==19
  assert z.testzip()==None
  assert all(z.read(name+'/'+f)==(root/f).read_bytes() for f in items)
  z.extractall('proof-pack')
 confirm(Path('proof-pack')/name)
 sp=W/'信息系统项目管理师-随身讲义.html'
 shutil.copyfile('高项随身讲义.html',sp)
 assert sp.read_bytes()==Path('高项随身讲义.html').read_bytes() and 'files=false;' in sp.read_text()
 os.replace(temp,target)
 for f in (target,sp):print(f,f.stat().st_size,hashlib.sha256(f.read_bytes()).hexdigest())
if __name__=='__main__':start()
