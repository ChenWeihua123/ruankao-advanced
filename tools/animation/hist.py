from cut import *
for k in [1,2,3,4,5,6,9,11,13,18,21,22,23,24]:
 u=table('workshop')[k-1]['items']
 print(k,len(u),sum(len(wk[c])for c in chapter(k)),len(list((P/'exercise/work').glob(str(k)+'.*.wav'))))
print('silent',[(t.name,t.read_text())for t in Path('qa').glob('*.status')if t.read_text()!='saved'])
print('vol23',[(str(k),v[0].name)for k,v in vals.items()if k.startswith('bd')][:5])
print('count',Counter(k[:2] for k in vals))
print('a',list(bqs['1.1.1'].keys()))
print('steps',[(q['key'],q.get('v'),q['length']) for q in read(P/'weave/mix/p18.json')['items']if q['length']])
print('v2',B['8.4.2'].keys())
print('T3',len([x for x in WK_SOURCE]) if 'WK_SOURCE'in globals()else '-')
