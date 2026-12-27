from manualbridge import *
import shutil,fitz
from rdcompact import compact,check,tag as digest
src=out/(name+'.pdf')
dst=Path('bridge/books/major-bridge.pdf')
dst.parent.mkdir(exist_ok=True)
bkp=dst.with_name('orig-'+dst.name)
if not bkp.exists() or digest(src)!=digest(dst):
 shutil.copyfile(src,bkp)
 print('Compact print',compact(bkp,dst),src.stat().st_size,dst.stat().st_size,flush=True)
 n=check(bkp,dst)
 shutil.copyfile(dst,src)
else:n=len(fitz.open(src))
info=json.loads((root/(name+'.json')).read_text())
w=info['where']
assert len(info['pages'])==n
dest=web/'data/print-major.js'
data=jsread('print-major.js')
data['major-bridge']={'title':'考纲跟学','pages':n,'size':dst.stat().st_size,'items':{g['anchor']:[w[q(g)],w[ans(g)]]for p,g in byId.values()},'toc':{p['id']:w[p['id']]for p in lessons},'diagrams':{k:[w['z'+k],w['j'+k]]for k in extra},'guide':{p['id']:w[guide(p)]for p in lessons},'log':w['log']}
prefix=dest.read_text().split('=',1)[0]
assert len(data)==11
dest.write_text(prefix+'='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n')
shutil.copyfile(dst,web/'print'/dst.name)
print('Verified',digest(src),n,dst.stat().st_size,'bytes')
