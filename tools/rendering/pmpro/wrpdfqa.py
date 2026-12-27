from manualstudio import *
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


 assert len(qr)==37 and len(doc)==118
 targets={1,2,3,4,5,11,20,24,25,31,40,44,45,46,60,61,62,65,67,76,89,102,109,113,114,115,116,117,118}
 for o in N:
  a=cases[o];v=w[qid(o)];z=w[aid(o)];assert v in jumps(2) and z in jumps(2)
  assert v in jumps(z) and z in jumps(v)
  assert qr[v][0]==plink(path(o))and plink(path(o))in links(v)
  for t in [a['title'],a['lead'],*a['records'],*[r[1]for r in a['q']],a['task'],a['calc'][0]]:has(t,txt[v-1],v,'题纸')
  for t in [*[r[1]for r in a['q']],*[r[2]for r in a['q']],a['calc'][3],a['sample'],*a['keys']]:has(t,txt[z-1],z,'讲评')
  if o not in M:continue
  s=essays[o];u=w[essay(o)];b=briefs[o];assert u in jumps(2)and u in jumps(z)and u in qr
  assert qr[u][0]==plink(read(o))and plink(read(o))in links(u)
  for t in [b['title'],s['hook'],s['title'],s['weak'],s['fix'],b['artifacts'],b['focus'],*b['seq'],*[cell for row in s['grid']for cell in row]]:has(t,txt[u-1],u,'拆题')
  for i,(code,title,reason,ps)in enumerate(s['sections']):
   pg=w['p'+str(o)+'-'+str(i+1)]
   assert pg==u+1+i//2
   for t in [title,reason,*ps]:has(t,txt[pg-1],pg,'正文')
   has(asks[o][i],txt[w['tasks'+str(o//4)]-1],pg,'练笔')
 for t in tree:has(t,txt[w['wbs']-1],w['wbs'],'分解')
 assert all(r[3] in webLinks for r in refs)
 Path('writing/proof').mkdir(exist_ok=True)
 if '--lite'not in sys.argv:
  for it in targets:
   doc[it-1].get_pixmap(matrix=fitz.Matrix(1.1,1.1)).save(f'writing/proof/pdf{it}.png')
 print(n,len(doc),'pages',len(doc.get_toc()),'toc',len(alltext),'chars',inLinks,'internal links',len(webLinks),'different URLs',len(qr),'QR',len(errors),'errors',flush=True)
 print(collections.Counter(s[1]for s in errors),errors[:12])
 (root/('qa-'+n+'.json')).write_text(json.dumps({'links':sorted(webLinks),'errors':errors},ensure_ascii=False))
 if errors:sys.exit(2)
if __name__=='__main__':qa(name)
