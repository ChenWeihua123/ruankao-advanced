from cut import *
print('units',len(B))
print('clips',[(k,round(len(take(p))/R,3))for k,(p,pt)in vals.items()if k in ['wp18-case','bd1-G01','ca1-f1-2','bc1-T001a','q1.1.1']])
print('map',[(n,x['v'],round(x['length'],2)) for n in (1,10)for x in read(P/f'charts/mix/a{n}.json')['items'][:2]])
print('one',[(k,t['type'],t.get('title'))for k,t in B.items()if t['type']=='extra'])
print('mats',[(t['key'],t['index'])for t in read(P/'board/mix/d1.json')['items']][:8])
print('last',B['1.1.1']['test'][:3],len(B['1.1.1']['test']))
print('fig props',fig['1.1.2'][0][8:12])
print('v',[(c,B[c]['type'],len(series[c]['cue']))for c in list(B)[-4:]])
