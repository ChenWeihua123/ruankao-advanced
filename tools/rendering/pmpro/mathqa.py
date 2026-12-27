from manualmath import *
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
   elif int(l.get('page',-1))<0 or int(l['page'])>len(doc):errors.append([v,'jump',jsonsafe_link(l)])
   else:inLinks+=1
  draw=p.get_text('dict',flags=fitz.TEXTFLAGS_DICT & ~fitz.TEXT_PRESERVE_IMAGES)
  rects=[]
  for b in draw['blocks']:
   for line in b.get('lines',[]):
    for sp in line['spans']:
     if not sp['text'].strip():continue
     h=sp['size'];x,y=sp['origin'];x2=sp['bbox'][2]
     if h<7.2 or x<30 or x2>W-30 or y>H-15 or y<14:errors.append([v,'bounds',sp['text']])
     if '�' in sp['text']:errors.append([v,'tofu',sp['text']])
     rects.append((fitz.Rect(x+.4,y-h*.85,x2-.4,y+.5),sp['text']))
  for g,(r,s) in enumerate(rects):
   for t,b in rects[g+1:]:
    if r.intersects(t) and (r&t).get_area()>9:errors.append([v,'overlap',s,b])
 alltext=''.join(txt)
 assert len(qr)==92
 def has(wanted,body,idx,key):
  if norm(wanted) not in body:errors.append([idx,key,str(wanted)[:59]])
 for ident,s in txts+extraPairs+cases:
  start=w[ident];sa=w['a'+ident]
  stop=sa
  while stop<len(txt) and q['pages'][str(stop+1)][0].startswith('a'+ident+'_'):stop+=1
  question=txt[start-1];solution=''.join(txt[sa-1:stop])
  has(s['title'],question,start,ident);has(s['title'],solution,sa,ident)
  if plink(s['path'])not in webLinks:errors.append([start,'path',s['path']])
  if ident.startswith('C'):
   has(s['story'],question,start,ident)
   for t in s['data']:
    a,b,d=t['task'];has(a,question,start,ident)
    for v in [b,d,*[str(j)for p in t['topics'] for j in p[1:]]]:has(v,solution,sa,ident)
    assert plink(s['path']+'/'+str(t['num']))in webLinks
  elif 'ask'in s:
   has(s['ask'],question,start,ident)
   for p in s['steps']:
    has(p['title'],solution,sa,ident);has(p['body'],solution,sa,ident)
    for item in p['parts']:
     for t in item.get('rows',[]):
      for v in t:has(fmt(v),solution,sa,'table')
   for b in s['answers']:
    has(b['t'],question,start,ident);has(b['printed'],solution,sa,ident)
   for v in ['comment','trap','end']:has(s[v],solution,sa,ident)
  assert any(int(l.get('page',-8))==(sa if l.get('kind')==4 else sa-1) for l in doc[start-1].get_links()),ident
  assert any(int(l.get('page',-8))==(start if l.get('kind')==4 else start-1) for l in doc[sa-1].get_links()),ident
 print(n,len(doc),'pages',len(doc.get_toc()),'toc',len(alltext),'chars',inLinks,'internal links',len(webLinks),'different URLs',len(qr),'QR',len(errors),'errors',flush=True)
 print(collections.Counter(s[1]for s in errors),errors[:12])
 (root/('qa-'+n+'.json')).write_text(json.dumps({'links':sorted(webLinks),'errors':errors},ensure_ascii=False))
 if errors:sys.exit(2)
if __name__=='__main__':qa(sys.argv[1]if len(sys.argv)>1 else calcName)
