from manual import *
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
 if n==fname:
  for i,u in enumerate(us):
   code=codeid(u)
   start=w[code];end=w[codeid(us[i+1])] if i+1<len(us) else len(doc)+1
   body=''.join(txt[start-1:end-1])
   a=[u.get(k,'') for k in ['caption','lead','ask','answer','teach','theory','example','trap','story','key']]
   a+=u.get('detail',[])+u.get('items',[])
   a+=[s for k in ['more','bookTasks','targets','tasks','cue'] for pair in u.get(k,[]) for s in pair]
   for line in a:
    if norm(line) not in body:errors.append([start,'missing',u['code'],str(line)[:90]])
  for item in exam.values():
   if norm(item['title'])not in ''.join(txt[3:13]):errors.append(['index',item['scope']])
  for key in ['10-7-2','18-8-3','26-2','1-1-1','25']:
   assert plink('major/watch/'+key) in webLinks
 else:
  for row in data['lexicon']:
   for item in row[1:]:
    if norm(item) not in alltext:errors.append(['English',item[:45]])
  for e in linked['trackArchive']:
   if not e['url'] in webLinks:errors.append(['source',e['id']])
   if norm(e['answer'])not in alltext:errors.append(['answer',e['id']])
  for e in data['essays']:
   if norm(e['title'])not in alltext:errors.append(['essay',e['id']])
 print(n,len(doc),'pages',len(doc.get_toc()),'toc',len(alltext),'chars',inLinks,'internal links',len(webLinks),'different URLs',len(qr),'QR',len(errors),'errors',flush=True)
 print(collections.Counter(s[1]for s in errors),errors[:12])
 (root/('qa-'+n+'.json')).write_text(json.dumps({'links':sorted(webLinks),'errors':errors},ensure_ascii=False))
 if errors:sys.exit(2)
if __name__=='__main__':qa(sys.argv[1]if len(sys.argv)>1 else fname)
