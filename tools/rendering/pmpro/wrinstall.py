from manualstudio import *
from rdcompact import compact,check,tag as digest
import shutil
stage=Path('writing/optim')
qa=json.loads((root/('qa-'+name+'.json')).read_text())
w=json.loads((root/(name+'.json')).read_text())['where']
assert not qa['errors']
key='major-studio'
dest0=out/(name+'.pdf')
draft=stage/('prior-'+key+'.pdf')
src=stage/(key+'.pdf')
print('Stage',compact(dest0,draft),flush=True)
assert check(dest0,draft)==118
import wrmini
info=wrmini.process(key)
assert info['pages']==118
shutil.copyfile(src,dest0)
queue=[]
meta0={'title':'从案例到论文','pages':118,'size':info['size'],'items':{n:[w[qid(n)],w[aid(n)]]+([w[essay(n)]]+[w['p'+str(n)+'-'+str(k)]for k in range(1,7)]if n in M else [])for n in N},'toc':{k:w[k]for k in ['toc','sources','wbs','network','mine','fix','log']+['tasks'+str(m)for m in range(1,6)]}}
for fn in ['print-major','print']:
 data=jsread(fn+'.js')
 dest=web/'data'/(fn+'.js')
 if fn=='print-major':data[key]=meta0
 for k,v in data.items():
  meta=json.loads((stage/(k+'.json')).read_text())
  p0=stage/(k+'.pdf');p1=web/'print'/p0.name
  assert meta['new']==digest(p0)and meta['size']==p0.stat().st_size and meta['pages']==v['pages']
  if k!=key:
   assert digest(p1)in [meta['old'],meta['new']]and v['size']in [meta['oldSize'],meta['size']]
  queue.append((p1,p0,meta['new']));v['size']=meta['size']
 prefix=dest.read_text().split('=',1)[0]
 temp=stage/(fn+'.js');temp.write_text(prefix+'='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n')
 queue.append((dest,temp,digest(temp)))
queue.append((Path('/workspace/output/pdf')/(name+'.pdf'),src,info['new']))
assert len(queue)==18
for dest,p0,h in queue:
 if not dest.exists()or digest(dest)!=h:
  tmp=dest.with_name(dest.name+'.v21')
  shutil.copyfile(p0,tmp);tmp.replace(dest)
 assert digest(dest)==h
print('Packaged',len(queue),'artifacts',info)
