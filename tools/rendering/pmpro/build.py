from pathlib import Path
import json, re, os, collections, copy
HERE=Path(__file__).resolve().parent
os.chdir(HERE)
PWD=Path('/workspace/ruankao-advanced/信息系统项目管理师')
DIST=Path('/workspace/sites/ke-du/dist')
LESSONS=DIST/'series'
SERIES='https://zhixu-ruankao-studio.lattercroft2.chatgpt.site/#pm/major'
def read(f):return json.loads(Path(f).read_text())
def encode(o):return json.dumps(o,ensure_ascii=False,separators=(',',':'))
def write(f,d):Path(f).write_text(encode(d)+'\n')
def js(f,name,d):Path(f).write_text('const '+name+'='+encode(d)+'\n')
def lines(f):return[json.loads(s)for s in Path(f).read_text().splitlines()if s.strip()]
ref,site=read('indexbook.json'),read('site.json')
toc=ref['toc']
titles={int(n):str(t)for n,t in ref['chapters'].items()}
main={r['section']:r for r in toc if r['code']==r['section']}
leaves=copy.deepcopy(ref['leaves'])
for ent in ref['exam'][-3:]:
 code=ent['code']
 r=dict(**ent,chapter=int(code.split('.')[0]),scope=code,kind='extra',section=code)
 leaves.append(r);main[code]=r
assert len(leaves)==429 and len(main)==147
bysec={p['section']:p for p in site['processTables']}
facts={k['code']:k['title'] for k in ref['exam']}
lecture=[]; entries={};tasks=[]
for file in sorted(Path('book').glob('*.json')):
 for u in read(file):
  assert u['code'] not in entries,u['code']
  entries[u['code']]=u
assert set(entries)==set(t['code']for t in leaves),(len(entries),set(entries)-set(t['code']for t in leaves),set(t['code']for t in leaves)-set(entries))
for u in leaves:
 c=u['code'];a=entries[c];n=u['chapter'];u.update(a)
 if u.get('exercise'):
  assert u['kind']=='exercise' and len(u['tasks'])==3 and u['story'] and all(len(q)==3 and all(q)for q in u['tasks']),c
  tasks.extend(q[0]for q in u['tasks'])
 else:
  assert u['scope'] in facts and all(u[k]for k in 'key teach detail example trap ask answer'.split()) and all(u['detail']),c
  if u['section'] in bysec:
   p=bysec[u['section']];k=int(c.split('.')[-1])-1
   u['process']=p['i'];u['sourceTable']=p['table'];u['tablePage']=p['page']
   u['items']=p['columns'][k].copy()
   u['detail'].insert(0,'表 '+p['table']+'　'+u['title']+'包括'+'、'.join(u['items'])+'。')
  if n==18 and c.endswith('.3'):
   u['targets']=copy.deepcopy(site['goals']['pm18'+chr(96+int(c.split('.')[1]))])
  tasks.append(u['ask'])
 lecture.append(u)
assert len(set(tasks))==len(tasks)==477
assert len(set(u['key']for u in lecture if 'key' in u))==405
assert sum('process'in r for r in lecture)==147
assert sum(len(r.get('targets',[]))for r in lecture)==39
assert set(u['scope']for u in lecture if 'scope'in u)==set(facts)
bycode={u['code']:u for u in lecture}
groups={g:[u for u in lecture if u['section']==g] for g in main}
assert all(groups.values())
chapters={n:[u for u in lecture if u['chapter']==n]for n in titles}
tests=[dict(scope=f['code'],title=f['title'],chapter=int(f['code'].split('.')[0]),units=[u['code']for u in lecture if u.get('scope')==f['code']])for f in ref['exam']]
requirements=(PWD/'考试大纲.md').read_text().split('### 2. 考试要求')[1].split('### 3. 考试科目设置')[0]
req=[[s.strip(),list(range(b,e+1))] for s,(b,e) in zip(re.findall(r'^\d+\. (.+)$',requirements,re.M),[(1,1),(2,2),(3,4),(5,5),(6,19),(20,20),(21,23),(24,24),(25,25),(26,26)])]
assert len(req)==10
def summary():
 print('units',len(leaves),'groups',len(groups),'exam points',len(tests),'exercises',sum(bool(u.get('exercise'))for u in lecture),'questions',len(tasks),'goals',sum(len(u.get('targets',[]))for u in lecture),'process table items',sum(len(u.get('items',[]))for u in lecture))
 for a in ['detail','teach','key','ask','example','trap','answer','story']:
  p=[(len(s),u['code']) for u in lecture if a in u for s in (u[a] if a=='detail'else [u[a]])]
  print(a,len(p),sum(i[0]for i in p),min(p),max(p))
 print('different scope names',[(f['scope'],f['title'],main[f['scope']]['title'])for f in tests if f['scope']in main and f['title']!=main[f['scope']]['title']])
 print('punctuation',[(a,encode(lecture).count(a))for a in '；：'])
 print('Chinese characters, body',len(re.findall('[一-鿿]',encode(entries))))
 for k in ('teach','answer','example','trap'):
  ctr=collections.Counter(u[k]for u in lecture if u.get(k))
  print('repeats',k,[a for a in ctr if ctr[a]>1][:4])
if __name__=='__main__':
 summary()
 write('all.json',lecture)
