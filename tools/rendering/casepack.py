import json,re
from pathlib import Path
root=Path('/workspace/scratch');dest=Path('dist/data/timed.js')
papers={}
for f in sorted(root.glob('sets-*.txt')):
 for line in f.read_text().splitlines():
  if not line:continue
  if line[0]=='@':
   k,tag,name,refs,topics=line[1:].split('|');section=papers.setdefault(k,{}).setdefault(tag,[])
   item={'title':name,'refs':[k+r for r in refs.split(',')],'related':[k+'y'+t for t in topics.split(',')],'context':[],'parts':[]}
   section.append(item)
  elif line[0]=='|':
   if not item['context'] or isinstance(item['context'][-1],str):item['context'].append([])
   row=line[1:].split('|')
   if item['context'][-1]:assert len(item['context'][-1][0])==len(row)
   item['context'][-1].append(row)
  elif line[0]=='?':
   part={'q':line[1:],'rubric':[]}
   item['parts'].append(part)
  elif re.match('[1-9]\\|',line):
   points,example=line.split('|');part['rubric'].append([int(points),example])
  else:
   assert not item['parts'];item['context'].append(line)
for k,p in papers.items():
 for code,v in p.items():
  for x in v:
   n=[sum(t[0]for t in i['rubric'])for i in x['parts']]
   assert sum(n)==25 and len(n)==3,(x['title'],n)
  print(k,code,len(v),sum(len(i['rubric'])for x in v for i in x['parts']))
dest.write_text('const timedSets='+json.dumps(papers,ensure_ascii=False,separators=(',',':'))+';\n')
