from pathlib import Path
import json
from collections import defaultdict
P=Path('/workspace/scratch/pmpro')
W=Path('/workspace/ruankao-advanced')
H=W/'信息系统项目管理师/高项专题'
site=Path('/workspace/sites/zhixu-mg/dist')
old=Path('/workspace/sites/ke-du/dist')
def read(f):return json.loads(Path(f).read_text())
def write(file,x):Path(file).write_text(json.dumps(x,ensure_ascii=False,separators=(',',':')))
L=read(P/'pocket/lib.json')
B={v['c']:v for v in L['notes']}
series={}
for f in (P/'work').glob('[0-9]*.json'):
 if '-' in f.name:continue
 data=read(f)
 if type(data)!=dict or 'units' not in data:continue
 for x in data['units']:series[x['code']]=x
all0=read(P/'all.json')
texts={t['code']:t for t in all0}
notes=list(B)
names=dict(L['chapters'])
chapter=lambda n:[c for c,t in B.items()if t['n']==n]
book=defaultdict(list)
for a in L['physical']:book[a[1]].append(a)
fig=defaultdict(list)
for a in L['figures']:fig[a[0]].append(a)
def base(n):
 src=read(P/f'deep/plans/{n}.json')
 d={};items=src['items'];parts=src['cues']
 for block in items:
  key=block['key']
  if block['kind'] not in ('series','clinic','intro'):continue
  mid=[(round((x/1000)-block['start']/12+block['a']/12,4),round((y/1000)-block['start']/12+block['a']/12,4),s) for x,y,s in parts if block['start']<=(x+y)*.006<block['stop']]
  f=block['file'].split('/')[-1][:-4];f= P/'work'/(f.replace('-','.')+'.wav')if block['kind']=='series' else P/'clinic/work'/(f+'.wav')if block['kind']=='clinic' else P/f'deep/audio/i{n}.wav'
  if mid:assert f.exists(),f
  d[key.replace('-','.')]=(str(f),mid)
 return d
main={k:v for n in range(1,27)for k,v in base(n).items()}
def oldline(c):
 return ''.join(s for x,y,s in main['u'+c][1])
if __name__=="__main__":
 for n in range(1,27):
  fields=[]
  for c in chapter(n):
   u=B[c];s=series[c];o=texts[c]
   fields.append(dict(c=c,sub=u['title'],name=s['name'],key=o.get('key','练习'),cue=s['cue'],spoken=oldline(c),example=o.get('example'),check=u['check'][:4],core=o.get('teach'),trap=o.get('trap',''),detail=o.get('detail',[])))
  write(f'source/c{n}.json',fields)
 print(len(B),len(main),len(series),len(names),max(len(oldline(c))for c in B))
 print('silent',[(c,series[c]['theory']['text'])for c in B if not series[c]['theory']['spoken']])
 print('other silent',[(c,len(main['u'+c][1]),len(main['q'+c][1]))for c in B if not main['u'+c][1]or not main['q'+c][1]])
 print('q',[(c,str(B[c]['check'])[:245]) for c in ('1.1.1','1.1.2','1.1.3')])
