from pathlib import Path
import fitz,json,re,unicodedata,collections,hashlib,sys
D=json.loads(Path('lib.json').read_text());work=Path('/workspace/output/pdf')
assert len(list(work.glob('*.pdf')))==14
def norm(t):
 return re.sub(r'[\W_]+','',unicodedata.normalize('NFKC',str(t)).lower())
def readall():
 raw={};links=0;toc=0;blank=[];dests=0;out={}
 for n,(s,l)in enumerate(D['books'],1):
  p=work/('信息系统项目管理师-'+s+'.pdf')
  doc=fitz.open(p);assert len(doc)==l and not doc.is_repaired and not doc.is_encrypted
  toc+=len(doc.get_toc());raw[str(n)]=['']
  out[str(n)]=[p.name,p.stat().st_size,hashlib.sha256(p.read_bytes()).hexdigest()]
  for pg in doc:
   t=norm(pg.get_text());raw[str(n)].append(t)
   if len(t)<16: blank.append([n,pg.number+1])
   assert 0<pg.rect.width<640 and pg.rect.height/pg.rect.width>1.31
   for r in pg.get_links():
    links+=1
    if r.get('kind')==2:assert r.get('uri','').startswith(('https://','http://')),str(r)[:110]
    elif r.get('kind')==1:assert 0<=r['page']<len(doc)
    elif r.get('kind')==4:
     if 'page' in r:assert 0<=int(r['page'])<=len(doc)
     dests+=1
    else:assert 0,r['kind']
  doc.close()
 print('Validated',sum(len(t)-1 for t in raw.values()),'pages',links,'annotations',dests,'named links',toc,'bookmarks',len(blank),'blank',blank[:12])
 Path('pt-source.json').write_text(json.dumps(out,ensure_ascii=False))
 Path('pt-raw.json').write_text(json.dumps(raw, ensure_ascii=False))
 return raw
raw=readall() if not Path('pt-raw.json').exists() or 'refresh' in sys.argv else json.loads(Path('pt-raw.json').read_text())
valid=collections.Counter();failed=collections.defaultdict(list)
def item(num,pg,expr,*other):
 assert isinstance(pg,int)and 1<=pg<len(raw[str(num)]),(num,pg,expr)
 assert expr, (num,pg,expr)
 if any(norm(x) in raw[str(num)][pg] for x in (expr,*other)):
  valid[num]+=1
 else:failed[num].append((pg,str(expr)[:22]))
for t in D['notes']:
 c=t['c']
 item(1,t['ws'][0],c)
 if t.get('test'):
  z=t['test'];item(2,z[10],z[0]);item(2,z[11],z[0])
 q=t['check']
 item(3,q[5],q[0][:13]);item(3,q[6],c)
 if t.get('proc'):
  p=t['proc']
  item(7,p[5],p[1]);item(7,p[6],p[1])
  for k,g,h,j in p[4]:item(7,g,k)
  item(9,p[2],p[0]);item(9,p[3],p[0])
 if t.get('targets'):
  for key,label,a,b,c1,c2 in t['targets']:
   item(8,a,key);item(8,b,key);item(9,c1,key);item(9,c2,key)
for k in D['physical']:item(4,k[6],k[2]);item(4,k[7],k[2])
for k in D['works']:item(5,k[9],k[3]);item(5,k[10],k[3])
for k in D['figures']:item(6,k[4],k[6]);item(6,k[5],k[6])
for k in D['cases']:item(10,k[2],k[0]);item(10,k[4],k[0])
for k in D['calc']:item(10,k[4],k[0]);item(10,k[6],k[0])
for n,k in D['studio'].items():
 a=D['abc'][n];item(11,k[0],a[0]);item(11,k[1],a[0])
 if len(k)>2:item(11,k[2],a[3])
for j,k in enumerate(D['past']):
 for i in k[13:15]:item(12,i,'T%03d'%(j+1))
for j,k in enumerate(D['six']):
 if k[1]<76:
  item(13,k[4],k[3][:17]);item(13,k[5],'%02d%s'%(k[1],chr(65+k[7])))
 else:
  item(13,k[4],k[3][:10]);item(13,k[5],k[3][:10])
for t in D['recalc']:item(2,t[7],t[0]);item(2,t[8],t[0])
for t in D['evidence']:item(9,t[12],t[0]);item(9,t[13],t[0])
for k in D['english']:
 item(14,k[6],k[1]);item(14,k[7],k[2])
for k in D['words']:item(14,k[8],k[2]);item(14,k[8],k[3])
print('matches',sum(valid.values()),'failed',sum(len(v) for v in failed.values()), {i:len(v) for i,v in failed.items()})
for k,x in failed.items():
 print(k,x[:6])
print('checks',valid)
if 'require' in sys.argv:assert not failed
