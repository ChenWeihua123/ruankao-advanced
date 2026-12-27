from manualprocess import *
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
 assert len(qr)==50 and len(doc)==260
 def has(wanted,body,idx,key):
  if norm(wanted) not in body:errors.append([idx,key,str(wanted)[:59]])
 def jumps(p):
  return set(int(l['page'])+(0 if l['kind']==4 else 1) for l in doc[p-1].get_links() if 'page'in l)
 def links(p):
  return set(l['uri']for l in doc[p-1].get_links()if l.get('uri'))


 assert len(q['layouts'])==1334
 li={i:{}for i in items}
 for v,i,mode,h in q['layouts']:li[i][mode]=v
 where=[]
 for p in programs:
  code=p['id']
  a,b=w[qkey(p)],w[akey(p)]
  toc=w['toc'if p['num']<=25 else'toc2']
  assert a in jumps(toc) and b in jumps(toc)and w[p['spreads'][0]]in jumps(toc)
  assert plink(vurl(p))in links(toc)
  assert a in jumps(b)and b in jumps(a)and qr[b][0]==plink(vurl(p))
  assert plink(ask(p))in links(a)
  for t in [p['name'],p['decision'],p['yes']]:
   for y in [a,b]:has(t,txt[y-1],y,code)
  for t in [p['why'],p['figure'][1],*p['words'],*[x[1]for x in p['figure'][2]],*[x[1]for x in p['anchors']]]:
   has(t,txt[b-1],b,code)
  assert norm(p['why'])not in txt[a-1]
  for o in p['lines']:
   key=o['k'];v=w[o['sheet']]
   assert li[key]=={'q':a,'a':v} and 5<=a<=53 and 54<=v<=234
   assert v in jumps(a)and a in jumps(v)and b in jumps(v),(key,a,v)
   has(o['hint'],txt[a-1],a,key)
   for t in [o['title'],o['hint'],o['answer'],o['tm'],o['pg'],o['short'],o['terms']]:
    has(t,txt[v-1],v,key)
   if norm(o['answer'])in txt[a-1]:errors.append([a,'leak',key])
   assert all(plink(s)in links(v)for s in [o['video'],o['word'],o['exercise'],o['online'],'major/page/'+str(o['p'])])
 for t in bundle['traces']:
  x=w[t['id']]
  for a,b,term,why in t['items']:
   assert w[items[a]['sheet']]in jumps(x)and w[items[b]['sheet']]in jumps(x)
   for s in [term,why]:has(s,txt[x-1],x,'handoff')
   assert plink(base+'/term/'+terms[term])in links(x)
 for j,(a,b,question,ex) in enumerate(bundle['pairs']):
  x=w['pair'+str(j//4+1)]
  for s in [question,ex]:has(s,txt[x-1],x,'comparison')
  for n0 in [a,b]:assert w[akey(procs[asid(n0)])]in jumps(x)
 for nm,code,groups in refs:
  x=w[ixmap[nm]]
  for s in [nm,ixvalues(groups)]:has(s,txt[x-1],x,'index')
  assert plink(base+'/term/'+code) in links(x)
 targets=[1,2,3,4,5,15,22,34,47,53,54,55,59,91,92,98,128,145,155,163,183,217,221,234,235,240,246,247,251,252,255,260]
 for p in programs:
  if p['num'] in [2,6,11,16,18,23,24,26,31,34,39,41,43,49]:
   targets.extend([w[akey(p)],w[p['spreads'][0]]])
 targets=sorted(set(targets))
 Path('weave/proof').mkdir(exist_ok=True)
 if '--lite'not in sys.argv:
  for it in targets:
   doc[it-1].get_pixmap(matrix=fitz.Matrix(1.265,1.265)).save(f'weave/proof/pdf{it}.png')
 print(n,len(doc),'pages',len(doc.get_toc()),'toc',len(alltext),'chars',inLinks,'internal links',len(webLinks),'different URLs',len(qr),'QR',len(errors),'errors',flush=True)
 print(collections.Counter(s[1]for s in errors),errors[:12])
 (root/('qa-'+n+'.json')).write_text(json.dumps({'links':sorted(webLinks),'errors':errors},ensure_ascii=False))
 if errors:sys.exit(2)
if __name__=='__main__':qa(name)
