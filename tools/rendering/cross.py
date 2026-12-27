import json
from pathlib import Path
path=Path("/workspace/scratch")
items=[]
for k in ['pm','arch','sa']:
 for line in (path/('cross-'+k+'.txt')).read_text().splitlines():
  n,id,title,story,a,b,c,label,parts,question,answer=line.split('|')
  rows=[entry.split('/',1) for entry in parts.split('^')]
  assert len(rows)==3 and all(len(e)==2 and len(e[1])>6 for e in rows)
  items.append(dict(track=k,ref=k+n,practice=k+'c'+id,title=title,story=story,points=[a,b,c],label=label,rows=rows,question=question,answer=answer))
print(len(items),'case walkthroughs',len(set(i['title'] for i in items)),sum(len(''.join(i['points'])) for i in items))
Path("dist/data/cross.js").write_text('const crossTopics='+json.dumps(items,ensure_ascii=False,indent=1)+';\n')
