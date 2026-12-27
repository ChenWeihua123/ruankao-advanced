from manualtrial import *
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
 assert len(qr)==138 and len(doc)==141
 def has(wanted,body,idx,key):
  if norm(wanted) not in body:errors.append([idx,key,str(wanted)[:59]])
 def jumps(p):
  return set(int(l['page'])+(0 if l['kind']==4 else 1) for l in doc[p-1].get_links() if 'page'in l)
 def links(p):
  return set(l['uri']for l in doc[p-1].get_links()if l.get('uri'))
 assert len(q['layouts'])==176
 li={i:{}for i in topics}
 for v,i,mode,h in q['layouts']:li[i][mode]=v
 for num,grp in programs.items():
  assert w[grp[0]['sheet']] in jumps(w['toc'])and w[grp[0]['ans']] in jumps(w['toc'])
  assert plink(base+'/set/'+str(num))in links(w['toc'])
  for o in grp:
   key=o['id'];a=w[o['ans']];p=w[o['sheet']]
   assert li[key]=={'q':p,'a':a} and 4<=p<=52 and 54<=a<=141
   assert p in jumps(a)and a in jumps(p),(key,a,p)
   assert qr[a][0]==plink(o['video'])
   assert qr[p][0]==plink(sheets[o['sheet']][0]['path'])
   assert plink(o['path']) in links(a) and plink(o['path'])in links(p)
   assert all(w[target(k)] in jumps(a) for k in o['links']),(key,a)
   for v in [p,a]:
    for t in [key,o['name']]:has(t,txt[v-1],v,key)
   has(o['q'],txt[p-1],p,key)
   for t in [o['title'],o['error'],o['stamp'],o['review'],*o['keys'],*o['lessons'],*map(clean,o['points'])]:
    has(t,txt[a-1],a,key)
    if len(t)>19 and norm(t)in txt[p-1]:errors.append([p,'leaked',key])
   for u in o['sources']:
    assert plink(watch(u))in links(a) and plink(quick(u))in links(a)
   assert plink(o['bookPath']) in links(a)
 targets=[1,2,3,4,5,11,29,52,53,54,57,71,76,85,98,102,129,133,141]
 Path('trial/proof').mkdir(exist_ok=True)
 for it in targets:
  doc[it-1].get_pixmap(matrix=fitz.Matrix(1.36,1.36)).save(f'trial/proof/pdf{it}.png')
 print(n,len(doc),'pages',len(doc.get_toc()),'toc',len(alltext),'chars',inLinks,'internal links',len(webLinks),'different URLs',len(qr),'QR',len(errors),'errors',flush=True)
 print(collections.Counter(s[1]for s in errors),errors[:12])
 (root/('qa-'+n+'.json')).write_text(json.dumps({'links':sorted(webLinks),'errors':errors},ensure_ascii=False))
 if errors:sys.exit(2)
if __name__=='__main__':qa(name)
