from manualbridge import *
import fitz,collections,unicodedata
def norm(t):
 return ''.join(unicodedata.normalize('NFKC',str(t)).split()).replace('–','-').replace('—','-')
def jsonsafe_link(l):
 return l.get('uri','') or str(l.get('page',''))
qid=q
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


 assert len(qr)==27
 targets={1,2,len(doc),len(doc)-1}
 for p in lessons:
  v=w[guide(p)]
  assert v in jumps(2)and v in qr
  assert w[p['id']] in jumps(2) and w[p['id']] in jumps(v)
  assert qr[v][0]==plink(vid(p))and plink(vid(p)) in links(v)
  for k in ['title','lead','next','frame','prompt']:has(p[k],txt[v-1],v,k)
  has(p['answer'],txt[w['w'+p['id']]-1],v,'answer')
  if p['num']in (1,5,10,23,25,26):targets.add(v)
  for g in p['qs']:
   y,z=w[qid(g)],w[ans(g)]
   assert y in jumps(v)and z in jumps(v)and y in jumps(z)and z in jumps(y)
   assert plink(exercise(g)) in links(y)and plink(apply(g))in links(y)
   for atp,vidkey in [(v,g['anchor']),(y,g['anchor']),(z,g['anchor']+'a')]:
    assert plink(vid(p,vidkey)) in links(atp)
   for u in checkunits(g):
    assert plink(quick(u)) in links(z)
    has(u['key'],txt[z-1],z,'key')
    has(u['caption'],txt[z-1],z,'caption')
   for k in ['scope','topic','anchor']:has(g[k],txt[v-1],v,k)
   for t in [g['anchor'],g['name'],g['claim'],g['red'],g['proof'],g['setup'],g['swap'][2],time(g)]:has(t,txt[y-1],y,'topic')
   for t in [point(g),sol(g),g['why'],g['voice'],time(g,True),*g['swap']]:has(t,txt[z-1],z,'answer')
   if g['i']in(1,15,83,113,156,217,255,269,270):targets.update([y,z])
   k=g['anchor']
   if k in extra:
    a,b=w[chart(g)],w['j'+k]
    assert a in jumps(b)and b in jumps(a)and a in jumps(z)
    has(g['setup'],txt[a-1],a,'calc-setup')
    has(extra[k][0],txt[a-1],a,'calc-ask')
    has(extra[k][1],txt[b-1],b,'calc-solution')
    targets.update([a,b])
 targets.add(w['oral-0'])
 Path('bridge/proof').mkdir(exist_ok=True)
 if '--lite'not in sys.argv:
  for it in targets:
   doc[it-1].get_pixmap(matrix=fitz.Matrix(1.265,1.265)).save(f'bridge/proof/pdf{it}.png')
 print(n,len(doc),'pages',len(doc.get_toc()),'toc',len(alltext),'chars',inLinks,'internal links',len(webLinks),'different URLs',len(qr),'QR',len(errors),'errors',flush=True)
 print(collections.Counter(s[1]for s in errors),errors[:12])
 (root/('qa-'+n+'.json')).write_text(json.dumps({'links':sorted(webLinks),'errors':errors},ensure_ascii=False))
 if errors:sys.exit(2)
if __name__=='__main__':qa(name)
