from prep import *
from collections import Counter
for k in [1,8,10,18,21]:
 print('title',names[k])
 for val in ['1.1.2','1.6','8.3.1','8.3.2','8.3.3','10.7.2','18.1.1','18.2.2','21.2.1']:
  a=B[val]
  if k!=a['n']:continue
  print(val,' '.join((str(a.get(l))[:126]for l in ['title','theme','proc','targets','test'])) )
 if k==1:
  x=read(P/f'solutions/work/{k}.json')
  print('film',x.keys(),str(x['scenes'][2])[:580])
  print('w',str(read(P/'exercise/merged.json'))[:349])
 if k>6: print([(x,B[x]['proc'][0])for x in chapter(k)if B[x].get('proc')][:12])
print('special',Counter(x['type'] for x in B.values()))
print('v',len(read(P/'exercise/merged.json')))
print('filmmap',[(i,len(read(P/f'solutions/work/{i}.json')['scenes'])) for i in range(1,27) if (P/f'solutions/work/{i}.json').exists()])
print('nu',[(u['c'],u['n'])for u in B.values() if not u.get('s') and u['type']!='exercise'])
print('chk',sum(1 for c in B if len(series[c]['cue'])!=3))
