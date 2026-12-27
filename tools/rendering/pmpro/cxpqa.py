from manualclinic import *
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
 assert len(qr)==195 and len(doc)==198
 def has(wanted,body,idx,key):
  if norm(wanted) not in body:errors.append([idx,key,str(wanted)[:59]])
 def jumps(p):
  return set(int(l['page'])+(0 if l['kind']==4 else 1) for l in doc[p-1].get_links() if 'page'in l)
 def links(p):
  return set(l['uri']for l in doc[p-1].get_links()if l.get('uri'))
 assert len(every)==429
 for n0,arr in records.items():
  assert w[id1(n0)] in jumps(w['toc']) and w[id1(n0,True)] in jumps(w['toc'])
  assert plink(base+str(n0)+'/film') in links(w['toc'])
  has(n2(n0)+''.join(r['ans']for r in arr)+str(w[id1(n0,True)]),txt[w['answers']-1],w['answers'],n0)
  for j,group in enumerate(sizes[n0]):
   a=id1(n0,True,j)
   assert qr[w[a]][0]==plink(group[0]['play'])
   qpg=w[id1(n0,False,j)];assert qr[qpg][0]==plink(base+'mark/p'+str(qpg))
   assert w[a] in jumps(w['answers'])
 for r in every:
  qp=w[markcode(r)];ap=w[markcode(r,True)];start=txt[qp-1];ans=txt[ap-1];key=r['code']
  assert ap in jumps(qp) and qp in jumps(ap)
  for p,body in [(qp,start),(ap,ans)]:
   has(n2(r['idx'])+key,body,p,key)
   has(pgLink(r),body,p,key)
   assert plink(r['url']) in links(p),(key,p)
  has(r['q']+''.join(abc[i]+a for i,a in enumerate(r['options'])),start,qp,key)
  has(key+r['ans']+r['options'][r['key']]+r['time'],ans,ap,key)
  for a in [r['clue'],r['ex']]:has(a,ans,ap,key)
  for route in [r['play'],r['read'],'major/page/'+str(r['pg'])if r['pg']else 'major/syllabus/'+str(r['n'])]:
   assert plink(route)in links(ap),(route,ap)
 assert len(set(r['code'] for r in every))==len(every)
 print(n,len(doc),'pages',len(doc.get_toc()),'toc',len(alltext),'chars',inLinks,'internal links',len(webLinks),'different URLs',len(qr),'QR',len(errors),'errors',flush=True)
 print(collections.Counter(s[1]for s in errors),errors[:12])
 (root/('qa-'+n+'.json')).write_text(json.dumps({'links':sorted(webLinks),'errors':errors},ensure_ascii=False))
 if errors:sys.exit(2)
if __name__=='__main__':qa(clinicName)
