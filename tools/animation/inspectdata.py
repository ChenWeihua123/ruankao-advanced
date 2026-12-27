import json,glob,os,collections,sys
from pathlib import Path
os.chdir('/workspace/scratch/pmpro')
def r(name):return json.load(open(name))
series={}
for f in Path('work').glob('[0-9]*.json'):
 if '-' in f.name:continue
 data=r(f)
 if type(data)!=dict or 'units' not in data:continue
 for x in data['units']:series[x['code']]=x
print(len(series))
t=collections.Counter(type(z.get("theory")).__name__ for z in series.values())
print(t,collections.Counter((x.get('theory')or{}).get('spoken')for x in series.values()))
for i in ['1.1.1','1.1.2','1.1.3','2.2.1','4.2.3','6.1','8.3.1','9.3.2','10.7.2','10.7.3','10.8.1','11.5.2','15.6.2','18.2','21.2.2','24.2.1','24.3']:
 if not i in series:continue
 print(i,series[i]['name'],series[i]['cue'])
 n=i.split('.')[0];v=r(f'deep/plans/{n}.json')
 for a in v['items']:
  if a['key'][1:]==i.replace('.','-'):
   print(a['kind'],''.join(c for x,y,c in v['cues']if a['start']<=(x+y)*.006<a['stop']))
print('DURATIONS')
for p in ['bridge','weave','board','charts','exercise']:
 ls=[r(f) for f in Path(p+'/mix').glob('*.json')if '.qa.'not in f.name and isinstance(r(f),dict) and 'items' in r(f)]
 items=[a for l in ls for a in l['items']]
 print(p,len(ls),len(items),sum(float(a.get('length',0))for a in items),items[0].keys()if items else '')
