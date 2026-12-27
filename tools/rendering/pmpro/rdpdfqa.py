from manualboard import *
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
 assert len(qr)==48 and len(doc)==101
 def has(wanted,body,idx,key):
  if norm(wanted) not in body:errors.append([idx,key,str(wanted)[:59]])
 def jumps(p):
  return set(int(l['page'])+(0 if l['kind']==4 else 1) for l in doc[p-1].get_links() if 'page'in l)
 def links(p):
  return set(l['uri']for l in doc[p-1].get_links()if l.get('uri'))


 for p in lessons:
  v=w[p['id']]
  assert w['toc']==2 and v in jumps(2) and v in qr
  assert qr[v][0]==plink(vpath(p))and plink(vpath(p))in links(v)
  for t in ['lead','entry','remember','connect']:
   has(p[t],txt[v-1],v,t)
  b=w['w'+p['id']]
  has(p['prompt'],txt[b-1],b,'prompt')
  has(p['answer'],txt[b-1],b,'answer')
  for g in p['goals']:
   y,z=w["q"+g["id"]],w[ans(g)]
   assert y in jumps(v) and z in jumps(v)
   assert z in jumps(y)and y in jumps(z)
   assert plink(path(g))in links(y) and plink(path(g))in links(z)
   assert qr[z][0]==plink(vpath(p,g['id']))and plink(vpath(p,g['id'])) in links(z)
   assert plink('major/process/'+g['p'])in links(z)
   a=g['calc']
   for t in [g['title'],g['limit'],a['desc'],g['ask']]+[c[0]for c in g['options']]+[alts(g,cc)for cc in g['extra']]:has(t,txt[y-1],y,'topic')
   for t in [g['name'],a['status'],a['take'],g['action'],g['test'],g['fallacy']]+a['steps']+a['answers']+[c[1]for c in g['options']]+[t1 for cc in g['extra']for t1 in cc['answers']+[cc['status']]]:has(t,txt[z-1],z,'answer')
   has(g['review'],txt[b-1],b,'review')
   has(g['prompt'],txt[b-1],b,'prompt')
   has('ABC'[g['index']]+'选',txt[z-1],z,'choice')
 targets=[1,2,3,4,7,8,10,12,14,21,23,33,46,47,50,51,54,66,69,71,72,78,80,82,85,86,88,89,90,91,95,99,100,101]
 Path('board/proof').mkdir(exist_ok=True)
 if '--lite'not in sys.argv:
  for it in targets:
   doc[it-1].get_pixmap(matrix=fitz.Matrix(1.265,1.265)).save(f'board/proof/pdf{it}.png')
 print(n,len(doc),'pages',len(doc.get_toc()),'toc',len(alltext),'chars',inLinks,'internal links',len(webLinks),'different URLs',len(qr),'QR',len(errors),'errors',flush=True)
 print(collections.Counter(s[1]for s in errors),errors[:12])
 (root/('qa-'+n+'.json')).write_text(json.dumps({'links':sorted(webLinks),'errors':errors},ensure_ascii=False))
 if errors:sys.exit(2)
if __name__=='__main__':qa(name)
