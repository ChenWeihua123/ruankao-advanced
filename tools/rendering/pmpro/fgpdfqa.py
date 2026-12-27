from manualatlas import *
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
 assert len(qr)==340 and len(doc)==445
 def has(wanted,body,idx,key):
  if norm(wanted) not in body:errors.append([idx,key,str(wanted)[:59]])
 def jumps(p):
  return set(int(l['page'])+(0 if l['kind']==4 else 1) for l in doc[p-1].get_links() if 'page'in l)
 def links(p):
  return set(l['uri']for l in doc[p-1].get_links()if l.get('uri'))

 assert len(q['layouts'])==678
 li={i:{}for i in topics}
 for v,i,mode,h in q['layouts']:li[i][mode]=v
 for num,grp in programs.items():
  assert w[grp[0]['sheet']] in jumps(w['toc'])and w[grp[0]['ans']]in jumps(w['toc'])
  assert plink(grp[0]['video'])in links(w['toc'])
  for o in grp:
   key=o['x'];a=w[o['ans']];p=w[o['sheet']]
   assert li[key]=={'q':p,'a':a} and 4<=p<=97 and 98<=a<=436
   assert p in jumps(a)and a in jumps(p),(key,a,p)
   assert qr[a][0]==plink(o['video'])
   assert plink(o['path']) in links(a) and plink(o['path'])in links(p)
   m=o['relation']
   if m:assert w[m] in jumps(a)
   for v in (p,a):
    for t in [o['code'],o['pages'],o['name'],o['q'],o['hint']]:has(t,txt[v-1],v,key)
   for t in [o['title'],o['read'],o['note'],o['a'],o['trap'],o['stamp'],o['key']]:
    has(t,txt[a-1],a,key)
    if len(t)>24 and norm(t)in txt[p-1]:errors.append([p,'leaked',key])
   for it in fg[key]:
    if it[0]=='t':
     # Layout engine may group adjacent rows when one contains multiple items.
     if norm(it[3]) not in txt[a-1] and norm(it[3]) not in norm(doc[a-1].get_text(sort=False)):
      errors.append([a,'vector',it[3]])
   assert all(plink(s)in links(a)for s in [o['video'],o['book'],watch(o['unit']),quick(o['unit'])])
 for x,(k,_,_,_) in prc.items():
  assert w[mark(x)] in jumps(w['proc'])
  assert plink('major/evidence/'+k)in links(w['proc'])and plink('major/evidence/'+k)in links(w[mark(x)])
 for x,ls in tar.items():
  assert w[mark(x)]in jumps(w['goals'])
  for k,_,t in ls:
   assert plink('major/evidence/'+k) in links(w['goals'])
   has(t,txt[w['goals']-1],w['goals'],k)
 for j,p,code,nm,desc in bundle['standards']:
  i=w['std'+str(max(1,j))]
  assert plink('major/page/'+str(p))in links(i)
  for t in [code,nm,desc]:has(t,txt[i-1],i,'standard')
 targets=[1,2,3,4,34,47,85,97,98,99,118,153,202,234,275,291,327,365,399,424,436,*range(437,446)]
 for x in ['t10-3','t21-6','t21-16','t15-3','f10-25','t6-7','f8-6','f10-14','f15-8','f18-6','t21-12','f21-9','t24-1']:
  for k in ['ans','sheet']:targets.append(w[topics[x][k]])
 targets=sorted(set(targets))
 Path('charts/proof').mkdir(exist_ok=True)
 for it in targets:
  doc[it-1].get_pixmap(matrix=fitz.Matrix(1.36,1.36)).save(f'charts/proof/pdf{it}.png')
 print(n,len(doc),'pages',len(doc.get_toc()),'toc',len(alltext),'chars',inLinks,'internal links',len(webLinks),'different URLs',len(qr),'QR',len(errors),'errors',flush=True)
 print(collections.Counter(s[1]for s in errors),errors[:12])
 (root/('qa-'+n+'.json')).write_text(json.dumps({'links':sorted(webLinks),'errors':errors},ensure_ascii=False))
 if errors:sys.exit(2)
if __name__=='__main__':qa(name)
