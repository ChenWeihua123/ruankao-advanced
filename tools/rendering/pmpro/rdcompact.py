"""Write a compact, lossless copy. The input is not overwritten. Compare decoded images, text and links before publishing."""
import fitz,hashlib,sys,os,json,time,shutil
from pathlib import Path
from PIL import Image
import zlib
from multiprocessing import get_context
base=Path('/workspace/sites/ke-du/dist/print')
store=Path('/workspace/scratch/pmpro/board/books')
store.mkdir(parents=True,exist_ok=True)
def tag(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def compact(src,dest):
 d=fitz.open(src)
 imgs={s[0]:s[2:6] for p in d for s in p.get_images()}
 qr=0;streams=0;total=0
 for j in range(1,d.xref_length()):
  if not d.xref_is_stream(j):continue
  obj=d.xref_object(j)
  if '/ASCII85Decode'not in obj:continue
  raw=d.xref_stream(j)
  packed=d.xref_stream_raw(j)
  assert '/FlateDecode'in obj
  if j in imgs and imgs[j][0]==imgs[j][1] and imgs[j][2]==8 and imgs[j][3]=='DeviceRGB'and len(set(raw))==2:
   assert set(raw)=={0,255} and raw[::3]==raw[1::3]==raw[2::3]
   w,h,*_=imgs[j]
   im=Image.frombytes('L',(w,h),raw[::3])
   b=im.convert('1',dither=Image.Dither.NONE)
   assert b.convert('RGB').tobytes()==raw
   raw=b.tobytes()
   d.xref_set_key(j,'ColorSpace','/DeviceGray')
   d.xref_set_key(j,'BitsPerComponent','1')
   qr+=1
  if len(zlib.compress(raw,9))<len(packed):
   d.update_stream(j,raw,compress=True)
   total+=len(packed)-len(d.xref_stream_raw(j));streams+=1
 if d.metadata['format']=='PDF 1.4':d.xref_set_key(d.pdf_catalog(),'Version','/1.5')
 d.save(dest,garbage=4,deflate=True,deflate_fonts=True,deflate_images=True,use_objstms=1,compression_effort=95)
 d.close()
 buf=dest.read_bytes()
 if buf.startswith(b'%PDF-1.4'):
  dest.write_bytes(b'%PDF-1.5'+buf[8:])
 assert dest.read_bytes().startswith(b'%PDF-1.5')
 return qr,streams,total
def check(src,dest):
 a=fitz.open(src);b=fitz.open(dest)
 assert len(a)==len(b)and a.get_toc()==b.get_toc()and {k:v for k,v in a.metadata.items() if k!='format'}=={k:v for k,v in b.metadata.items() if k!='format'}
 def attr(l):
  return [(r.get('kind'),r.get('uri'),r.get('page'),r.get('to'),r.get('from'))for r in l.get_links()]
 def images(pg):
  out=[]
  for item in pg.get_images():
   pix=fitz.Pixmap(pg.parent,item[0])
   if pix.n==1:pix=fitz.Pixmap(fitz.csRGB,pix)
   out.append((pix.width,pix.height,hashlib.sha256(pix.samples).hexdigest()))
  return out
 for i,(u,v)in enumerate(zip(a,b)):
  assert u.rect==v.rect and u.get_text()==v.get_text(),(src.name,i,'text')
  assert attr(u)==attr(v),(src.name,i,attr(u)[:2],attr(v)[:2])
  assert images(u)==images(v),(src.name,i,'image')
  for scale in (1.05,1.66):
   cfg={'matrix':fitz.Matrix(scale,scale)}
   assert u.get_pixmap(**cfg).samples==v.get_pixmap(**cfg).samples,(src.name,i,'pix',scale)
 return len(a)
def run(key):
 src=store/('orig-'+key+'.pdf')
 if not src.exists():shutil.copyfile(base/(key+'.pdf'),src)
 dest=store/(key+'.pdf');meta=dest.with_suffix('.json')
 if meta.exists() and dest.exists():
  saved=json.loads(meta.read_text())
  if saved['old']==tag(src)and saved['new']==tag(dest):return saved
 qr,s,est=compact(src,dest)
 print(key,qr,s,est,src.stat().st_size,dest.stat().st_size,flush=True)
 pp=check(src,dest)
 info=dict(key=key,pages=pp,old=tag(src),new=tag(dest),oldSize=src.stat().st_size,size=dest.stat().st_size,delta=src.stat().st_size-dest.stat().st_size,qr=qr,streams=s)
 meta.write_text(json.dumps(info))
 print('verified',key,info['delta'],flush=True)
 return info
if __name__=='__main__':
 keys=sys.argv[1:]or [p.stem for p in sorted(base.glob('*.pdf'))]
 with get_context('fork').Pool(2,maxtasksperchild=4)as pool:info=pool.map(run,keys,chunksize=1)
 print('all',len(info),sum(x['pages']for x in info),sum(x['qr']for x in info),sum(x['delta']for x in info))
