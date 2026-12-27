import fitz,unicodedata,re,json,collections,os,sys
from pathlib import Path
os.chdir(Path(__file__).parent);base=Path('charts');base.mkdir(exist_ok=True)
src=Path('/workspace/ruankao-advanced/信息系统项目管理师/信息系统项目管理师第四版.pdf')
data=Path('/workspace/sites/ke-du/dist/data')
load=lambda f:json.loads((data/(f+'.js')).read_text().split('=',1)[1].strip().rstrip(';'))
def norm(line):return unicodedata.normalize('NFKC',line).replace(' ','').replace('－','-').replace('一','一').replace('—','-').replace('–','-').replace('―','-')
book=load('major');chap={};byPage={}
for u in book['units']:
 if not u.get('page'):continue
 for p in range(u.get('leadPage',u['page']),u['end']+1):
  chap[p]=u['chapter'];byPage.setdefault(p,[]).append(u['code'])
def scan(p):
 page=doc[p+14];blocks=page.get_text('dict',flags=fitz.TEXTFLAGS_DICT & ~fitz.TEXT_PRESERVE_IMAGES)['blocks']
 lines=[]
 for blk in blocks:
  for row in blk.get('lines',[]):
   x,y,r,b=row['bbox']
   if y<16 or y>811 or x>565:continue
   raw=''.join(s['text'] for s in row['spans'])
   if norm(raw):lines.append([round((y+b)/2,1),round(x),round(r),norm(raw)])
 lines.sort()
 rows=[]
 for y,x,r,t in lines:
  if not rows or rows[-1][0]+5<y:rows.append([y,[]])
  rows[-1][1].append((x,r,t))
 rows2=[]
 for y,a in rows:
  a.sort()
  s=''.join(t for x,r,t in a)
  rows2.append([y,a[0][0],a[-1][1],s])
 return rows2
def find(p,lines):
 out=[]
 for y,x,r,s in lines:
  candidate=re.match(r'^.{0,2}([图表])\s?([0-9IlioO语lJ丨]+)[~-]([0-9IOoGilL]+)',s)
  if candidate:
   k,a,b=candidate.groups()
   clean=lambda z:re.sub('[IiLJl丨]','1',re.sub('[Oo]','0',z)).replace('G','6')
   a=clean(a);b=clean(b)
   if not a.isdigit()or not b.isdigit():continue
   title=s[candidate.end():];idx=int(b)
   out.append(dict(p=p,y=round(y),x=x,r=r,s=s,k=k,n=int(a),j=idx,title=title,course=byPage[p],iscenter=abs((r+x)/2-298)<65))
 return out
if __name__=='__main__':
 doc=fitz.open(src)
 lines={p:scan(p)for p in range(1,731)}
 (base/'lines.json').write_text(json.dumps(lines,ensure_ascii=False,separators=(',',':')))
 records=[v for p,ls in lines.items()for v in find(p,ls)]
 (base/'matches.json').write_text(json.dumps(records,ensure_ascii=False,separators=(',',':')))
 print(len(records),len([t for t in records if t['iscenter']]))
 for n in range(1,25):
  rs=[t for t in records if t['n']==n and t['iscenter'] and chap[t['p']]==n]
  print(n,len(rs),' '.join(str(t['p'])+t['s'][:19]for t in rs))
