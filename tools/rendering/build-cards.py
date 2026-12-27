import json
from pathlib import Path
new=[]
for k in ('pm','arch','sa'):
 for i,s in enumerate(Path('/workspace/scratch/cards-'+k+'.txt').read_text().strip().split('\n')):
  n,q,a,keys=s.split('|')
  assert all(v in a for v in keys.split('^')),(n,a,keys)
  new.append([k+n,q,a,keys.split('^')])
 assert i==49
Path('dist/data/review.js').write_text('const coreReview='+json.dumps(new,ensure_ascii=False,separators=(',',':'))+';\n')
