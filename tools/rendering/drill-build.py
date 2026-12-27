from pathlib import Path
import re,json,random
out=[]
for i,k in enumerate(['pm','arch','sa']):
    rows=Path('/workspace/scratch/questions-'+k+'.txt').read_text().strip().splitlines()
    r=random.Random(2005+i)
    order=[(i+x)%4 for x in range(75)]
    r.shuffle(order)
    assert len(rows)==len(order)
    for j,row in enumerate(rows):
        code,q,correct,a,b,c,sol=row.split('|')
        opts=[a,b,c]
        r.shuffle(opts)
        opts.insert(order[j],correct)
        assert len(set(opts))==4 and len(q)>10 and sol and all(opts) and all(x['prompt']!=q for x in out),row
        out.append(dict(id=k+'d'+str(j+1),track=k,refId=k+code,subject='综合知识',isDrill=True,prompt=q,options=opts,correct=order[j],answer=sol))
Path('dist/data/drills.js').write_text("'use strict';\nconst drills=[\n"+',\n'.join(json.dumps(o,ensure_ascii=False,separators=(',',':'))for o in out)+'\n];\n')
