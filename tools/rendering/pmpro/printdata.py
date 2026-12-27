from pathlib import Path
import shutil,re,json
root=Path('/workspace/sites/ke-du/dist')
dt=Path('tmp/pdfs')
out={}
for short,title in [('major','全书精讲'),('major-practice','专题训练'),('major-lab','案例讲评与计算推演'),('major-clinic','考点辨析课'),('major-workshop','章末讲评'),('major-margin','逐页精读'),('major-evidence','案例联训')]:
 name="信息系统项目管理师-"+title
 index=json.load(open(dt/(name+'.json')))
 p=Path('/workspace/output/pdf')/(name+'.pdf')
 m=index['where']; count=max(m.values())
 assert count==len(index['pages'])
 out[short]={'title':title,'size':p.stat().st_size,'pages':count}
 if short=='major':
  starts=[(k[1:],v) for k,v in m.items() if re.fullmatch(r'u[0-9-]+',k)]
  assert len(starts)==429
  u={k:[p,q-1] for (k,p),(_,q) in zip(starts,starts[1:]+[(None,count+1)])}
  assert all(p<=q for p,q in u.values())
  out[short]['units']=u
  out[short]['guides']={k:m['u'+k+'guide0'] for k in u if 'u'+k+'guide0' in m}
  assert len(out[short]['guides'])==24
 elif short=='major-clinic':
  out[short]['items']={k[1:]:[p,m['a'+k[1:]]] for k,p in m.items() if re.fullmatch(r'q[0-9-]+',k)}
  out[short]['toc']={k:m[k]for k in ('toc','log','answers')}
  assert len(out[short]['items'])==429
  assert set(p[0] for p in out[short]['items'].values())==set(range(4,m['answers']))
  assert set(p[1] for p in out[short]['items'].values())==set(range(m['answers']+1,count+1))
 elif short=='major-margin':
  assert not json.load(open(dt/('qa-'+name+'.json')))['errors']
  rows={}
  for pg,i,mode,h in index['layouts']:rows.setdefault(i,{})[mode]=pg
  assert set(rows)==set(range(788)) and all({'a','q'}==set(g)for g in rows.values())
  out[short]['items']=[[rows[i]['q'],rows[i]['a']]for i in range(788)]
  out[short]['toc']={k:m[k]for k in ('toc','log','answers')}
  assert set(v['q']for v in rows.values())==set(range(4,m['answers']))
  assert set(v['a']for v in rows.values())==set(range(m['answers']+1,count+1))
 elif short=='major-evidence':
  assert not json.load(open(dt/('qa-'+name+'.json')))['errors']
  rows={}
  for pg,i,mode,h in index['layouts']:rows.setdefault(i,{})[mode]=pg
  assert list(rows)==['P%02d'%i for i in range(1,50)]+['G%02d'%i for i in range(1,40)] and all({'a','q'}==set(g)for g in rows.values())
  out[short]['items']={k:[v['q'],v['a']]for k,v in rows.items()}
  out[short]['toc']={k:m[k]for k in ('toc','log','answers')}
  assert set(v['q']for v in rows.values())==set(range(4,m['answers']))
  assert set(v['a']for v in rows.values())==set(range(m['answers']+1,count+1))
 elif short=='major-workshop':
  assert not json.load(open(dt/('qa-'+name+'.json')))['errors']
  ch={}
  rows={}
  for pg,c,mode,h in index['layouts']:
   rows.setdefault(c,{})[mode]=pg
   ch.setdefault(int(c.split('-')[0]),{}).setdefault(mode,[]).append(pg)
  assert len(ch)==24 and len(rows)==238 and all({'a','q'}==set(g)for g in rows.values())
  out[short]['chapters']={k:{v:[min(pages),max(pages)] for v,pages in modes.items()}for k,modes in ch.items()}
  out[short]['items']={code:[v['q'],v['a']]for code,v in rows.items()}
  out[short]['toc']={k:m[k]for k in ('toc','log','answers')}
  assert set(v['q']for v in rows.values())==set(range(4,m['answers']))
  assert set(v['a']for v in rows.values())==set(range(m['answers']+1,count+1))
 elif short=='major-lab':
  sheets=json.load(open(dt/'math.json'))
  pairs=[('C%02d'%row['n'],row['path']) for row in sheets['films']]
  pairs+=[('J%02d'%(i+1),row['path']) for i,row in enumerate(sheets['sets'])]
  pairs.extend([('J65','major/lab/crash'),('J66','major/lab/irr')])
  assert len(pairs)==91
  lookup={url:{'id':id,'q':[m[id],m[id]],'a':[m['a'+id],m['a'+pairs[j+1][0]]-1 if j+1<len(pairs) else count]} for j,(id,url) in enumerate(pairs)}
  assert sorted(p for pair in lookup.values()for r in [pair['q'],pair['a']] for p in range(r[0],r[1]+1))==list(range(6,count+1))
  out[short]['sets']=lookup
 else:
  out[short]['toc']={k:v for k,v in m.items() if '_' not in k}
 shutil.copyfile(p,root/'print'/(short+'.pdf'))
 print(title,count,p.stat().st_size)
(root/'data'/'print-major.js').write_text('const pmPrintData='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
