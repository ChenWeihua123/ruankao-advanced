from build import *
import sys
projectData=read('linked.json')
questionsExtra=read('quiz.json')
glossary=read('glossary.json')
writePages=read('essays.json')
info=read('caseMeta.json')
archives=read('archiveMap.json')
targets=read('focusMap.json')
assert len(targets)==112 and all(t and len(t)==len(set(t)) and all(c in bycode for c in t) for t in targets)
assert all(bycode[t[0]]['section']==g for t,g in zip(targets,archives))
full='--draft'not in sys.argv
sourceNotes=read("fullTheory.json")
extras=read("supplements.json") if Path('supplements.json').exists() else {}
workshops=read("workshops.json") if Path('workshops.json').exists() else {}
intros=read('intros.json')
def key(s):return s.replace('.','-')
def uid(code):return 'pmd25-ethics' if code=='25' else 'pmd'+key(code)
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
  if not full and src.with_suffix('.srt').read_bytes()!=(LESSONS/(name+'.srt')).read_bytes():src=Path('quick')/src
  av=read(src);f=av['fps']
  if full:assert all(s.get('theory')for s in av['units']),sid
  assert (LESSONS/(name+'.mp4')).stat().st_size>80000 and (LESSONS/(name+'.srt')).read_bytes()==src.with_suffix('.srt').read_bytes()
  assert [x['code']for x in us]==[s['code']for s in av['units']]
  durations[sid]=round(av['length']/f,3)
  for u,s in zip(us,av['units']):
   a=round(s['start']/f,3);b=round(s['end']/f,3)
   subs=[(t,text)for t,t2,text in av['subs']if t>=a and t<b]
   assert subs
   idx[u['code']]={'opening':(s.get('opening')or{}).get('body'),'start':a,'pause':round(s.get('pause',s['middle'])/f,3),'theoryAt':round(s['middle']/f,3) if 'theory'in s else None,'theory':sourceNotes['z'+u['code']],'theoryVoice':s.get('theory',{}).get('spoken',False),'boards':[[round(x['f0']/f,3),x['tag'],x['body'] if u['code']=='18.5.2' else '']for x in s['boards']],'stop':b,'hook':s['name'],'cue':[v.split('~') for v in s['cue']],'subs':subs}
 assert not full or (len(idx)==429 and len(durations)==147)
 assert set(intros)==set(groups)
 assert set(extras)=={u['code'] for u in lecture if not u.get('exercise')}
 assert set(workshops)=={u['code']for u in lecture if u.get('exercise')}
 assert sum(map(len,workshops.values()))==238
 rows=[]
 for u in lecture:
  c=u['code'];n=u['chapter']
  s=dict(u,id=uid(c),caption=label(u))
  if c in extras:s['more']=extras[c]
  if c in workshops:s['bookTasks']=workshops[c]
  if 'exercise'in s:
   s['key']=label(u)
   if n<24:s['end']-=1
  if groups[u['section']][0]['code']==u['code']:
   s['lead']=intros[u['section']]
   if n<25:s['leadPage']=main[u['section']]['page']
  s.update(idx.get(c,{}));rows.append(s)
 assert not set(range(1,731))-set(p for u in rows if 'page'in u for p in range(u.get('leadPage',u['page']),u['end']+1))
 ix=dict(titles=titles,scopeNames=ref["chapters"],exam=tests,req=req,headings=ref['outline'],sections={k:[v['title'],v.get('page'),durations.get(k)]for k,v in main.items()},units=rows,quiz=questionsExtra,lexicon=glossary,essays=writePages,ethics=info['ethics'],tips=info['hints'],sources=archives,mapping=targets)
 js(DIST/'data/major.js','pmSeries',ix)
 print(len(idx),'units',len(durations),'films',sum(durations.values()),'seconds')
 print('sizes',len(encode(ix)),'Unicode', (DIST/'data/major.js').stat().st_size)
