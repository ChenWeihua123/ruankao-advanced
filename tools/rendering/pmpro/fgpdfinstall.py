from manualatlas import *
from fgcompact import tag
import shutil
stage=Path('charts/books')
qa=json.loads((root/('qa-'+name+'.json')).read_text())
w=json.loads((root/(name+'.json')).read_text())['where']
assert not qa['errors']
queue=[]
for fn in ['print-major','print']:
 data=jsread(fn+'.js')
 dest=web/'data'/(fn+'.js')
 if fn=='print-major':
  data['major-atlas']={'title':'图表精讲','size':0,'pages':445,'items':{x:[w[o['sheet']],w[o['ans']]] for x,o in topics.items()},'toc':{k:w[k]for k in ['toc','log','proc','goals','crash','haul','profit','std1','std2','std3','std4']}}
 for k,v in data.items():
  meta=json.loads((stage/(k+'.json')).read_text())
  src=stage/(k+'.pdf')
  paths=[web/'print'/src.name]
  if 'title'in v:paths.append(out/('信息系统项目管理师-'+v['title']+'.pdf'))
  assert meta['new']==tag(src) and src.stat().st_size==meta['size'] and meta['pages']==v['pages']
  assert v['size'] in [meta['oldSize'],meta['size']] or k=='major-atlas'
  for p in paths:
   if p.exists():
    assert tag(p)in [meta['new'],meta['old']]+(['1ee42e4da0dd4a79a82e21f044e0ae8b0575bb974da7bdaa9162ba228e137039']if k=='major-atlas'else[]),p
   else:assert k=='major-atlas'and p.parent==web/'print'
   queue.append((p,src,meta['new']))
  v['size']=meta['size']
 prefix=dest.read_text().split('=',1)[0]
 data=prefix+'='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n'
 temp=stage/(fn+'.js');temp.write_text(data);queue.append((dest,temp,tag(temp)))
for dest,src,sha in queue:
 if not dest.exists()or tag(dest)!=sha:shutil.copyfile(src,dest)
 assert tag(dest)==sha
print('Verified and copied',len(queue),'files. Total size',sum(p.stat().st_size for p in (web/'print').glob('*.pdf')))
