from fgscan import *
lines=json.loads((base/'lines.json').read_text())
rs=json.loads((base/'matches.json').read_text())
pic={}
for n in range(1,25):
 for kind,key in [('图','f'),('表','t')]:
  sel={r['j']:r['p'] for r in rs if r['n']==n and r['k']==kind and r['iscenter'] and chap[r['p']]==n}
  if sel:
   vals=[sel.get(i,'?') for i in range(1,max(sel)+1)]
   print(key+str(n),len(vals),','.join(map(str,vals)))
   pic[key+str(n)]=vals
for r in rs:
 if not (1<=r['n']<=24 and r['iscenter'] and chap[r['p']]==r['n']):print(r['p'],r['s'][:30])
(base/'rough.json').write_text(json.dumps(pic))
print('count',sum(map(len,pic.values())))
