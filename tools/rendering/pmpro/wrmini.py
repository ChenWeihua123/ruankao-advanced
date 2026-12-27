import pikepdf,zopfli.zlib as zlib,re,sys,os,shutil,json,hashlib,collections,zlib as builtin
from pathlib import Path
from rdcompact import check,tag
base=Path('/workspace/sites/ke-du/dist/print')
store=Path('writing/optim')
def lit(b):
 v=int(b[1],8)
 return bytes([v]) if v<=255 and v not in (40,41,10,13,92) else b[0]
def change(q):return re.sub(rb'(?<!\\)\\([0-7]{3})',lit,q)
def pack(b,itr=5):return zlib.compress(b,numiterations=itr)
def page(q,itr):
 t=change(q)
 def canon(s):return pikepdf.unparse_content_stream(pikepdf.parse_content_stream(pikepdf.Stream(tmp,s)))
 if t!=q:assert canon(q)==canon(t)
 return min([pack(t,itr),builtin.compress(q,9)],key=len)
tmp=pikepdf.Pdf.new()
def process(key):
 src=store/('prior-'+key+'.pdf')
 if not src.exists():shutil.copyfile(base/(key+'.pdf'),src)
 dest=store/(key+'.pdf');meta=dest.with_suffix('.json')
 if meta.exists() and dest.exists():
  saved=json.loads(meta.read_text())
  if saved['old']==tag(src)and saved['new']==tag(dest):return saved
 d=pikepdf.open(src);n=0;sz=[0,0];cnt=0
 for p in d.pages:
  s=p.Contents
  if not isinstance(s,pikepdf.Stream):assert len(s)==1;s=s[0]
  assert s.Filter==pikepdf.Name.FlateDecode
  q=s.read_bytes()
  c=page(q,6);cnt+=1
  if len(c)<len(s.read_raw_bytes()):
   sz[0]+=len(s.read_raw_bytes())-len(c)
   s.write(c,filter=pikepdf.Name.FlateDecode)
  if cnt%100==0:print('progress',key,cnt,sz,flush=True)
 ids={p.Contents.objgen for p in d.pages if isinstance(p.Contents,pikepdf.Stream)}
 for x in d.objects:
  if not isinstance(x,pikepdf.Stream)or x.objgen in ids or x.get('/Filter')!=pikepdf.Name.FlateDecode or x.get('/Type') in (pikepdf.Name.XRef,pikepdf.Name.ObjStm) or '/DecodeParms'in x:continue
  old=x.read_raw_bytes()
  if len(old)<480:continue
  v=pack(x.read_bytes(),5)
  if len(v)<len(old):
   sz[1]+=len(old)-len(v)
   x.write(v,filter=pikepdf.Name.FlateDecode);n+=1
 assert not d.get_warnings()
 d.save(dest,object_stream_mode=pikepdf.ObjectStreamMode.generate,deterministic_id=True)
 d.close()
 print(key,n,sz,src.stat().st_size-dest.stat().st_size,flush=True)
 with pikepdf.open(dest)as f:assert not f.check_pdf_syntax()
 pp=check(src,dest)
 info=dict(key=key,pages=pp,old=tag(src),new=tag(dest),oldSize=src.stat().st_size,size=dest.stat().st_size,delta=src.stat().st_size-dest.stat().st_size)
 meta.write_text(json.dumps(info))
 print('verified',key,info['delta'],flush=True)
 return info
if __name__=='__main__':
 from multiprocessing import get_context
 if sys.argv[1]=='probe':
  for f in base.glob('*.pdf'):
   s=pikepdf.open(f);tot=0
   for p in s.pages:
    x=p.Contents
    if not isinstance(x,pikepdf.Stream):x=x[0]
    b=x.read_bytes()
    tot+=max(0,len(x.read_raw_bytes())-len(builtin.compress(change(b),9)))
   print(f.stem,tot)
  sys.exit(0)
 keys=sys.argv[1:]if sys.argv[1]!='all'else [p.stem for p in sorted(base.glob('*.pdf'))]
 with get_context('fork').Pool(3,maxtasksperchild=2)as pool:info=pool.map(process,keys,chunksize=1)
 print('all',len(info),sum(x['pages']for x in info),sum(x['delta']for x in info))
