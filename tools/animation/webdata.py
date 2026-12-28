from prep import *
from collections import Counter
from functools import lru_cache
from math import ceil
import sys,os,re,shutil
OUT=W/'信息系统项目管理师'/'趣味讲义-从入门到精通'
public='https://zhixu-pm-motion.lattercroft2.chatgpt.site/'
slug=lambda n:f'ch{n:02d}'
name=lambda n:f'{n:02d}-'+names[n]
def bookpath(n):
 fo=Path('final')/(slug(n)+'.json')
 if fo.exists():return fo
 return Path('draft/test'+str(n)+'.json')
course={n:read(bookpath(n)) for n in range(1,27)}
allunits={u['c']:u for b in course.values()for u in b['units']}
questions={q['scope']:q for vv in read(P/'bridge/lessons.json')for q in vv['qs']}
byScope=defaultdict(list)
for c,x in B.items():
 if x.get('s'):byScope[x['s']].append(c)
byTerm={r['key']:r for n in range(8,18)for r in read(f'source/j{n}.json')}
targets={t['id']:t for n in range(1,9)for t in read(P/f'board/mix/d{n}.json')['lesson']['goals']}
extra=defaultdict(list)
for n in range(1,27):
 for x in read(f'source/b{n}.json'):extra[x['key']].append(x)
wk=defaultdict(list)
for item in L['works']:wk[item[1]].append(item)
sc=[]
for line in (P/'exam.txt').read_text().strip().splitlines():
 k,h=line.strip().split(None,1)
 codes=byScope[k]
 if not codes:raise Exception('no lesson '+k)
 q=questions[k]
 n=int(k.split('.')[0]);area=['综合知识']
 if 3<=n<=20 or n in (24,25):area.append('案例')
 if 5<=n<=20:area.append('论文')
 sc.append(dict(id=k,h=h,codes=codes,n=n,tag=names[n]+'　·　'+' / '.join(area)+'　·　'+q['name'],area=area))
assert len(sc)==len(questions)==len(byScope)==271
assert len(allunits)==429 and list(allunits)==list(B)
def companion(c):
 e=B[c];u=allunits[c];n=u['n'];z=course[n]
 out={k:e.get(k,'')for k in ['explain','attention','ask','answer','story']}
 out['detail']=e.get('detail',[])
 out['extra']=e.get('extra',[]) or e.get('tasks',[])
 out['scope']=e.get('s')
 out['check']=e['check'][:5]
 out['hub']=L['public']+e['clip']
 if not out['explain']:
  out['explain']=e['story']
 if not out['detail'] and e['type']=='exercise':
  out['detail']=[r[0]+'。'+r[1]for r in u['nodes']]
 out['plus']=extra[c];out['pages']=[dict(p=p,h=h,q=q,a=a,extra=x)for p,k,h,q,a,x,*_ in book[c]]
 out['figures']=[dict(h=z[1],p=z[2],id=z[7],nodes=z[9],desc=z[10],q=z[11],a=z[12],mistake=z[13]) for z in fig[c]]
 out['works']=[dict(title=z[4],q=z[5],hint=z[6],how=z[7],answer=z[8],more=z[12],p=z[2],id=z[3])for z in wk[c]]
 if c in byTerm:
  p=byTerm[c]
  out['process']=dict(id=p['pid'],title=p['label'],mode=['输入','工具与技术','输出'][p['mode']],body=''.join(p.get('detail')or p['rows']),terms=[[title,ask,answer]for title,_,ask,answer,*extras in e['proc'][4]])
  assert len(out['process']['terms'])==len(p['terms']),c
 if e.get('targets'):
  out['targets']=[]
  for k,label,*_ in e['targets']:
   t=targets[k];out['targets'].append([label,t['target'],t['test'],t['check']])
 if e.get('test'):
  t=e['test']
  out['test']=dict(id=t[0],case=t[3],claim=t[4],truth=t[5],clue=t[6],proof=t[7],variant=t[8],answer=t[9])
 f=Path('meta')/(c+'.json')
 if f.exists():out['lens']=''.join(x['text']for x in read(f)['transcript'])
 return out
def textItem(x):
 if isinstance(x,str):return x
 if isinstance(x,list):return ' '.join(textItem(r)for r in x)
 if isinstance(x,dict):return ' '.join(textItem(v)for k,v in x.items()if k not in ('hub','source','clip','more','id','check'))
 return ''
def jsfile(f,s,x):
 f.parent.mkdir(exist_ok=True,parents=True)
 f.write_text(s+json.dumps(x,ensure_ascii=False,separators=(',',':')).replace('\u2028','\\u2028').replace('\u2029','\\u2029')+';\n')
def makeWeb(done=False):
 a=read('source/blurbs.json');near=[];ful=[];find={};cc={};ok={};allLessons={};counts=Counter()
 for n,z in course.items():
  k=slug(n);isready=bookpath(n).parent.name=='final'and (site/'voice'/(k+'.m4a')).exists()
  if done:assert isready,n
  if isready:near.append(n)
  header=dict(n=n,title=names[n],units=z['units'],total=z['total'])
  ful.append(header)
  lesson={}
  for u in z['units']:
   c=u['c'];e=lesson[c]=companion(c)
   allLessons[c]=e
   find[c]=textItem(e)+' '+textItem(e['check'])
   cc[c]=[[x[0]-u['start'],x[2]]for p in z['steps']if p['c']==c for x in p['q']]
   assert all(t[0]>=0 for t in cc[c])
   assert 0<=e['check'][2]<len(e['check'][1]),c
   ok[c]=e['check'][2]
   counts['detail']+=len(e['detail'])
   counts['figures']+=len(e['figures'])
   counts['works']+=len(e['works'])
   counts['pages']+=len(e['pages'])
   counts['plus']+=len(e['plus'])
   counts['term']+=len((e.get('process')or{}).get('terms',[]))
  jsfile(site/'data'/(k+'.js'),'window.SESSIONS=window.SESSIONS||{};window.SESSIONS['+str(n)+']=',dict(book=z,lesson=lesson))
 courseMap=dict(chapters=ful,cc=cc,find=find,correct=ok,summaries=a,outline=sc,outlink=L['public']+'outline',notice='视频覆盖各教学单元。教材图表、过程条目、参考例题另配文字自查与讲义，部分补充案例只提供文字。教材与大纲的原文和勘误请以出版机构发布的版本为准。')
 courseMap['anchors']={p['ref']:p['a']-allunits[p['c']]['start']for z in course.values()for p in z['steps']if p['k']=='point'}
 for item in read('source/math-labs.json'):
  u=allunits[item['c']]
  p=next(p for p in course[u['n']]['steps']if p['c']==u['c']and(p['k']=='story'if item['ref']=='story'else p['ref']==item['ref']))
  if item['ref']!='story':assert p['a']-u['start']==courseMap['anchors'][item['ref']]
  find[u['c']]+=' '+item['name']+' '+item['task']
 jsfile(site/'library.js','window.COURSE=',courseMap)
 print('coverage',dict(counts),'ready',len(near),'duration',round(sum(z['total']for z in course.values())/3600000,3))
 print('library', (site/'library.js').stat().st_size, 'data',sum(p.stat().st_size for p in (site/'data').glob('*.js')))
 for k,size in [('term',667),('pages',788),('figures',339),('works',238)]: assert counts[k]==size,(k,counts[k])
 return allLessons
if __name__=='__main__':makeWeb('release'in sys.argv)
