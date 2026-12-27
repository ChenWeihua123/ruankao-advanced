from manualprocess import *
from fgcompact import tag
import shutil
stage=Path('charts/books')
qa=json.loads((root/('qa-'+name+'.json')).read_text())
w=json.loads((root/(name+'.json')).read_text())['where']
assert not qa['errors']
queue=[]
k='major-process'
src=stage/(k+'.pdf')
meta=json.loads((stage/(k+'.json')).read_text())
data=jsread('print-major.js')
dest=web/'data/print-major.js'
data[k]={'title':'过程拆解','size':src.stat().st_size,'pages':260,'items':{**{t['id']:[w[qkey(t)],w[akey(t)]] for t in programs},**{l['k']:[w['q'+l['proc']],w[l['sheet']]] for l in items.values()}},'toc':{k:w[k]for k in ['toc','toc2','log','r1','pair1','index1']}}
assert len(data[k]['items'])==716 and max(max(v)for v in data[k]['items'].values())==234
assert meta['new']==tag(src) and src.stat().st_size==meta['size'] and meta['pages']==data[k]['pages']
for p in (web/'print'/src.name,out/(name+'.pdf')):
 if p.exists():assert tag(p)in [meta['new'],meta['old']],p
 else:assert p.parent==web/'print'
 queue.append((p,src,meta['new']))
prefix=dest.read_text().split('=',1)[0]
print(list(data),data[k]['toc'],src.stat().st_size)
data=prefix+'='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n'
temp=stage/'print-major.js';temp.write_text(data);queue.append((dest,temp,tag(temp)))
for dest,src,sha in queue:
 if not dest.exists()or tag(dest)!=sha:shutil.copyfile(src,dest)
 assert tag(dest)==sha
print('Verified and copied',len(queue),'files. Total size',sum(p.stat().st_size for p in (web/'print').glob('*.pdf')))
