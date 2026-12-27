from manualfull import *
import fitz,collections,unicodedata
def norm(t):
 return ''.join(unicodedata.normalize('NFKC',str(t)).split()).replace('–','-').replace('—','-')
def jsonsafe_link(l):
 return l.get('uri','') or str(l.get('page',''))

def qa(n):
 fn=out/(n+'.pdf');q=json.loads((root/(n+'.json')).read_text())
 w=q['where'];qr={a:(b,x,y,size)for a,b,x,y,size in q['checks']}
 doc=fitz.open(fn)
 errors=[];txt=[];webLinks=set();inLinks=0
 assert len(q['pages'])==len(doc)
 order=[];place=0
 for i,p in enumerate(doc):
  v=i+1
  links=p.get_links()
  if v in qr:
   want,x,y,s=qr[v]
   good=None
   for scale in (3.3,5,6):
    pix=p.get_pixmap(clip=fitz.Rect(x-1,y-1,x+s+1,y+s+1),matrix=fitz.Matrix(scale,scale),colorspace=fitz.csGRAY)
    a=zx.read_barcode(np.frombuffer(pix.samples,np.uint8).reshape(pix.height,pix.width))
    if a and a.text==want:
     good=True;break
   if not good:errors.append([v,'qr',want])
  text=norm(p.get_text())
  if v>1 and f'{v:03d}/{len(doc):03d}' not in text: errors.append([v,'pgnum',text[-40:]])
  txt.append(text)
  for l in links:
   if l.get('uri'):
    webLinks.add(l['uri'])
    if not l['uri'].startswith(('https://','http://')):errors.append([v,'url',l['uri']])
   elif not 1<=int(l.get('page',-1))+(0 if l['kind']==4 else 1)<=len(doc):errors.append([v,'jump',jsonsafe_link(l)])
   else:inLinks+=1
  draw=p.get_text('dict',flags=fitz.TEXTFLAGS_DICT & ~fitz.TEXT_PRESERVE_IMAGES)
  rects=[]
  for b in draw['blocks']:
   for line in b.get('lines',[]):
    for sp in line['spans']:
     if not sp['text'].strip():continue
     h=sp['size'];x,y=sp['origin'];x2=sp['bbox'][2]
     if h<7.2 or x<32 or x2>W-32 or y>H-15 or y<14:errors.append([v,'bounds',sp['text']])
     if '�' in sp['text']:errors.append([v,'tofu',sp['text']])
     rects.append((fitz.Rect(x+.4,y-h*.85,x2-.4,y+.5),sp['text']))
  for g,(r,s) in enumerate(rects):
   for t,b in rects[g+1:]:
    if r.intersects(t) and (r&t).get_area()>9:errors.append([v,'overlap',s,b])
 alltext=''.join(txt)
 def has(wanted,body,idx,key):
  if norm(wanted) not in body:errors.append([idx,key,str(wanted)[:59]])
 def jumps(p):
  return set(int(l['page'])+(0 if l['kind']==4 else 1) for l in doc[p-1].get_links() if 'page'in l)
 def links(p):
  return set(l['uri']for l in doc[p-1].get_links()if l.get('uri'))



 assert len(qr)==13
 targets={1,2,3,4,len(doc),w['scope1'],len(doc)-1}
 for z in each:
  p=sets[z-1];a=w[f'paper{z}'];b=w[f'end{z}'];k=w[f'keys{z}'];e=w[answer(z,79)]
  print(z,a,b,k,e)
  assert a%2 and not b%2
  assert a in jumps(2) and k in jumps(2)
  assert plink(link(z))in links(a)
  for i,o in enumerate(p['q'],1):
   code,t,opts,h,why=o
   pp=w[question(z,i)]
   ap=w[answer(z,i)]
   assert a<pp<=b and k<ap<e
   has(t,txt[pp-1],pp,'题干')
   for op in opts:has(op,txt[pp-1],pp,'选项')
   has(why,txt[ap-1],ap,'讲解')
   has(n2(i)+'ABCD'[h]+'题面',txt[ap-1],ap,'选项答案')
   assert pp in jumps(ap) and ap in jumps(k) and pp in jumps(a)
   assert plink(videos[code])in links(ap)
  for j,c0 in enumerate(p['c'],76):
   pp=w[question(z,j)];ap=w[answer(z,j)]
   assert pp in jumps(ap) and ap in jumps(k)
   assert plink(link(z,j))in links(ap)
   for t in [c0['t'],*c0['m'],*[v for r in c0['g']for v in r]]:has(t,txt[pp-1],pp,'材料')
   for s in c0['s']:
    has(s['q'],txt[pp-1],pp,'子问题')
    assert plink(videos[s['code']])in links(ap)
    for row in s.get('b',s.get('v')):
     has(row[-1],txt[ap-1],ap,'解析')
     if 'v'in s:
      has(row[1],txt[pp-1],pp,'计算题')
      has(row[1],txt[ap-1],ap,'计算题解')
      has(f"{row[4]:.{row[3]}f}",txt[ap-1],ap,'计算结果')
  pp=w[question(z,79)];ap=w[answer(z,79)]
  assert pp in jumps(ap) and ap in jumps(k)
  for row in p['e']['p']:has(row[0],txt[pp-1],pp,'论题')
  for t in [*p['e']['a'],*p['rubric']]:has(t,txt[ap-1],ap,'自评')
  if z==1:targets.update({a,a+1,a+3,pp-1,pp-2,pp-3,pp,pp+1,b,k,k+1,k+7,ap,ap-1,ap-2,ap-3})
  if z in(3,4,6):targets.update([pp-2,ap-2,w[question(z,71)]])
 for code,ls in R.items():
  l=plink(base+'/lane/s'+code.replace('.','-'))
  hit=next(v for v in range(w['scope1'],w['fix'])if l in links(v))
  has(exam[code]['title'],txt[hit-1],hit,'考纲定位')
  for z,i in ls:assert w[question(z,i)] in jumps(hit)
 for a,u in src['refs']:assert u in links(3)
 dest=Path('fulltests/proof');dest.mkdir(exist_ok=True)
 if '--lite'not in sys.argv:
  for it in targets:
   doc[it-1].get_pixmap(matrix=fitz.Matrix(1.23,1.23)).save(str(dest/f'pdf{it}.png'))
  for idx in range(0,len(doc),40):
   small=Image.new('RGB',(8*143,5*201),'#c0ced8')
   for pos in range(idx,min(idx+40,len(doc))):
    pix=doc[pos].get_pixmap(matrix=fitz.Matrix(.23,.23))
    small.paste(Image.frombytes('RGB',(pix.width,pix.height),pix.samples),((pos%8)*143+2,(pos-idx)//8*201+3))
   small.save(str(dest/f'sheet{idx//40}.png'))
 print(n,len(doc),'pages',len(doc.get_toc()),'toc',len(alltext),'chars',inLinks,'internal links',len(webLinks),'different URLs',len(qr),'QR',len(errors),'errors',flush=True)
 print(collections.Counter(s[1] for s in errors),errors[:12])
 (root/('qa-'+n+'.json')).write_text(json.dumps({'links':sorted(webLinks),'errors':errors},ensure_ascii=False))
 if errors:sys.exit(2)
if __name__=='__main__':qa(name)
