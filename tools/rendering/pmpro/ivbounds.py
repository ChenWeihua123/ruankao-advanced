from ivbuild import *
rows=json.loads((out/'raw.json').read_text())
candidates={}
for r in rows:
 k=r['id'];a=r['start'];b=r['end']
 x=body[a:b]
 if page(a)<page(b-1):
  t=body[pages[page(b-1)]:b].replace('\n','')
  if len(t)<51:candidates[k]=t
 if k.endswith('3.1')and len(x)>3500:print('long',k,len(x))
print('Candidates',len(candidates))
for k,t in candidates.items():print(k,t)
