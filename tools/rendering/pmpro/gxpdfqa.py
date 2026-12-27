from manualenglish import *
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



 assert len(qr)==53
 assert len(doc)==121 and len(doc.get_toc())==124
 targets=[1,2,3,4,5,9,14,19,26,30,31,32,40,41,52,56,57,60,69,73,96,107,118,119,120,121]
 for i,p in enumerate(items):
  a=w[ques(p)];b=w[ans(p)];t0=txt[a-1];t1=txt[b-1]
  assert a==5+i and b==31+i and b in jumps(a) and a in jumps(b)
  for s in [p['en'],p['body']]:has(s,t0,a,'passage')
  for s in [p['title'],p['zh'],*p['lens']]:has(s,t1,b,'recap')
  assert plink(qrPath(p)+'/test') in links(a)
  assert plink(qrPath(p)+'/vtalk') in links(b)
  for j,(task,ls,correct,raw,hint,why) in enumerate(p['qs']):
   for s in [task,*ls]:has(s,t0,a,'question')
   for s in [raw,hint,why,ls[correct]]:has(s,t1,b,'answer')
   assert plink(qrPath(p)+'/a'+str(j+1))in links(b)
   assert norm(why)not in t0
   has(n2(j+1)+LET[correct]+hint,t1,b,'choice')
  has(''.join(LET[qq[2]]for qq in p['qs']),txt[-1],121,'answer index')
 for i,(p,j,t)in enumerate(terms):
  a=w[cardpage(i)]
  assert a==57+i//6
  for s in t[1:]:has(s,txt[a-1],a,'word')
  assert plink(qrPath(p)+'/w'+str(j+1))in links(a)
  assert plink('major/deep/'+str(p['num'])+'/p'+str(t[0])) in links(a)
 fdata={'pages':len(doc),'title':'专业英语精读','size':fn.stat().st_size,'toc':w}
 Path('terms/book.json').write_text(json.dumps(fdata,ensure_ascii=False,separators=(',',':')))
 dest=Path('terms/pics');dest.mkdir(exist_ok=True)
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
