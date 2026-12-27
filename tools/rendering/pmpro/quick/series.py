from build import *
import sys
projectData=read('linked.json')
questionsExtra=read('quiz.json')
glossary=read('glossary.json')
writePages=read('essays.json')
info=read('caseMeta.json')
archives=read('archiveMap.json')
full='--draft'not in sys.argv
def key(s):return s.replace('.','-')
def uid(code):return 'pmd'+key(code)
def locationTo(s):return SERIES+'/read/'+key(s)
def label(u):
 t=u['title']
 if u['kind']=='exercise':return info['titles'][u['chapter']-1]
 return u['parent']+' · '+t if 'parent'in u and (u['section']in bysec or u['chapter']==18)else t
def header(u):return u['code']+'　'+label(u)
if __name__=='__main__':
 assert len(archives)==len(projectData['trackArchive'])==112
 assert all(g in groups for g in archives)
 assert len(questionsExtra)==20 and len(writePages)==16 and len(glossary)==235
 durations={};idx={}
 for sid,us in groups.items():
  name=key(sid)
  src=Path('work/'+sid+'.json')
  if not full and (not src.is_file()or not(LESSONS/(name+'.mp4')).is_file()):continue
  av=read(src);f=av['fps']
  assert (LESSONS/(name+'.mp4')).stat().st_size>80000 and (LESSONS/(name+'.srt')).read_bytes()==src.with_suffix('.srt').read_bytes()
  assert [x['code']for x in us]==[s['code']for s in av['units']]
  durations[sid]=round(av['length']/f,3)
  for u,s in zip(us,av['units']):
   a=round(s['start']/f,3);b=round(s['end']/f,3)
   subs=[(t,text)for t,t2,text in av['subs']if t>=a and t<b]
   assert subs
   idx[u['code']]={'opening':(s.get('opening')or{}).get('body'),'start':a,'pause':round(s['middle']/f,3),'stop':b,'hook':s['name'],'cue':[v.split('~') for v in s['cue']],'subs':subs}
 assert not full or (len(idx)==429 and len(durations)==147)
 rows=[]
 for u in lecture:
  c=u['code'];n=u['chapter']
  s=dict(u,id=uid(c),caption=label(u))
  s.pop('end',None)
  if 'exercise'in s:s['key']=label(u)
  s.update(idx.get(c,{}));rows.append(s)
 ix=dict(titles=titles,scopeNames=ref["chapters"],exam=tests,req=req,headings=ref['outline'],sections={k:[v['title'],v.get('page'),durations.get(k)]for k,v in main.items()},units=rows,quiz=questionsExtra,lexicon=glossary,essays=writePages,ethics=info['ethics'],tips=info['hints'],sources=archives)
 js(DIST/'data/major.js','pmSeries',ix)
 print(len(idx),'units',len(durations),'films',sum(durations.values()),'seconds')
 print('sizes',len(encode(ix)),'Unicode', (DIST/'data/major.js').stat().st_size)
