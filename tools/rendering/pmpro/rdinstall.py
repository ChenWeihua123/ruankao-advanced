from manualboard import *
from rdcompact import tag
import shutil
stage=Path('board/books')
qa=json.loads((root/('qa-'+name+'.json')).read_text())
w=json.loads((root/(name+'.json')).read_text())['where']
assert not qa['errors']
queue=[]
for fn in ['print-major','print']:
 data=jsread(fn+'.js')
 dest=web/'data'/(fn+'.js')
 if fn=='print-major':
  data['major-board']={'title':'绩效推演','size':0,'pages':101,'items':{g['id']:[w[q(g)],w[ans(g)]]for p,g in byId.values()},'toc':{k:w[k]for k in ['toc','log','write','bridge','index','index2']+[p['id'] for p in lessons]+['w'+p['id'] for p in lessons]}}
 for k,v in data.items():
  if not (stage/(k+'.json')).exists():continue
  meta=json.loads((stage/(k+'.json')).read_text())
  src=stage/(k+'.pdf')
  paths=[web/'print'/src.name]
  if 'title'in v:paths.append(out/('信息系统项目管理师-'+v['title']+'.pdf'))
  assert meta['new']==tag(src) and src.stat().st_size==meta['size'] and meta['pages']==v['pages']
  assert v['size'] in [meta['oldSize'],meta['size']] or k=='major-board'
  for p in paths:
   if p.exists():
    assert tag(p)in [meta['new'],meta['old']]+(['17edb1e57081cfa8b632764ae2f3e809e99967fa541173b47a7bda30b68cb86a'] if k=='major-board' else []),p
   else:assert k=='major-board'and p.parent==web/'print'
   queue.append((p,src,meta['new']))
  v['size']=meta['size']
 prefix=dest.read_text().split('=',1)[0]
 data=prefix+'='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n'
 temp=stage/(fn+'.js');temp.write_text(data);queue.append((dest,temp,tag(temp)))
for dest,src,sha in queue:
 if not dest.exists()or tag(dest)!=sha:
  tmp=dest.with_name(dest.name+'.append')
  shutil.copyfile(src,tmp);tmp.replace(dest)
 assert tag(dest)==sha
print('Verified and copied',len(queue),'files. Total size',sum(p.stat().st_size for p in (web/'print').glob('*.pdf')))
