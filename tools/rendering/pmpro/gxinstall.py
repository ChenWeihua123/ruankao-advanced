from pathlib import Path as P
import subprocess as sp,zlib,zopfli.zlib as zl,json,base64,shutil,hashlib,os
prod=P('/workspace/sites/ke-du/dist')
live=prod/'data'
src=P('terms/major-reading.pdf')
title='信息系统项目管理师-专业英语精读.pdf'
meta=json.loads(P('terms/book.json').read_text())
assert meta['pages']==121 and src.stat().st_size==meta['size']
assert src.read_bytes()==(P('terms/output')/title).read_bytes()
assert not json.loads(P('tmp/pdfs/qa-信息系统项目管理师-专业英语精读.json').read_text())['errors']
def install(p,dst):
 if dst.exists()and p.read_bytes()==dst.read_bytes():return
 assert not dst.is_symlink()
 tmp=dst.with_suffix('.part')
 shutil.copyfile(p,tmp);tmp.replace(dst)
install(src,prod/'print/major-reading.pdf')
install(src,P('/workspace/output/pdf')/title)
def raw(name):
 saved=P('terms/work')/('old-'+name+'.js')
 if not saved.exists():shutil.copyfile(live/(name+'.js'),saved)
 return saved.read_text()
def pack(s):
 r=s.encode();a=zl.compress(r,numiterations=17);b=base64.b64encode(a).decode()
 assert zlib.decompress(base64.b64decode(b)).decode()==s
 return f"readStudyTable('{b}',{len(s.encode('utf-16-le'))//2})"
def put(name,s):
 p=live/(name+'.js');print(name,p.stat().st_size-len(s.encode()))
 p.write_text(s)
covers=raw('covers')
for key in ['patterns','data']:
 a,b=covers.split('const '+key+'=',1)
 _,n=json.JSONDecoder().raw_decode(b)
 covers=a+'const '+key+'='+pack(b[:n])+b[n:]
put('covers',covers)
src=raw('print-major')
head,data=src.split('=',1)
d=json.loads(data.strip().rstrip(';'))
assert len(d)==13
d['major-reading']=meta;v=json.dumps(d,separators=(',',':'),ensure_ascii=False)
put('print-major',head+'='+pack(v)+';\n')
P('terms/work/print-major.js').write_text(head+'='+v+';\n')
sp.run(['node','-e',r"""
const fs=require('fs'),a=require('node:assert/strict'),dir='/workspace/sites/ke-du/dist/data/';
const compiled=(f,v,old='')=>new Function('let module, exports,define;\n'+fs.readFileSync(dir+'unpack.js','utf8')+'\n'+fs.readFileSync((old?'terms/work/'+old.slice(1):dir)+f+'.js','utf8')+'\nreturn '+v)();
const cs=compiled('covers','pmCovers'),p=compiled('covers','pmCovers','xold-');
const meta=compiled('print-major','pmPrintData');
a.deepEqual(meta,compiled('print-major','pmPrintData','x'));
let total=0;
for(const f of fs.readdirSync('/workspace/sites/ke-du/dist/series/')){
 if(!f.endsWith('.mp4'))continue;
 const k=f.slice(0,-4);
 a.equal(cs.svg(k),p.svg(k));total++
}
a.equal(total,147);console.log('Verified 147 unchanged SVGs and all',Object.keys(meta).length,'books')
"""],check=True)
