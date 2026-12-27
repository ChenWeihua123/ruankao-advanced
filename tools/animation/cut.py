from selections import *
from collections import defaultdict,Counter
from functools import lru_cache
import hashlib,json,math,subprocess as sp,wave,sys,os
from difflib import SequenceMatcher
stage=Path('draft');out=Path('final')
def table(name):return json.loads((P/f'deep/plain/{name}.js').read_text().split('=',1)[1].strip().rstrip(';'))
lib=read('source/library.json')
vals={k:(P/p,pts) for k,p,pts in lib}
art={t['key']:t for i in range(1,25)for t in read(P/f'charts/mix/a{i}.json')['items']}
wk=defaultdict(list)
# Read the actual voiced intervals from the edited workshop soundtrack. Some intermediate clips include additional source dialogue and do not match the final subtitles.
for qn in range(1,25):
 m=read(P/f'exercise/work/e{qn}.json')
 path=P/f'exercise/work/e{qn}.wav'
 assert path.exists(),path
 for r in m['items']:
  if r.get('silent'):continue # Keep four independent written exercises in the lesson companion.
  timed=r['caption']
  if not timed or not ''.join(a[2]for a in timed).strip():continue
  assert all(b>a for a,b,t in timed)
  wk[r['unit']].append((path,timed,r))
bqs={q['scope']:q for vv in read(P/'bridge/lessons.json')for q in vv['qs']}
lookup=defaultdict(list)
for c in B:
 if B[c].get('s'):lookup[B[c]['s']].append(c)
scale=48000
def frames(x):return round(x*scale)
# Cut at quiet boundaries. Preserve breathing and syllable tails. Retain the time map for captions.
def bands(sig):
 a=sig[:len(sig)//240*240].reshape(-1,240);z=np.sqrt((a*a).mean(1))
 return z
def speak(sig,marks):
 amp=bands(sig);threshold=max(.00065,np.percentile(amp,88)*.012)
 v=np.flatnonzero(amp>threshold)
 if len(v)<=1:raise ValueError('bad audio')
 ist=max(0,v[0]*240-rc(.048));iend=min(len(sig),v[-1]*240+rc(.089))
 diffs=[(a*240+rc(.165),b*240-rc(.137))for a,b in zip(v,v[1:])if b-a>105]
 def remap(t):
  t=max(ist,min(iend,rc(t)))
  return (t-ist-sum(max(0,min(t,y)-x)for x,y in diffs))/R
 def edge(y):
  y=y.copy();m=min(192,len(y)//5)
  if m:y[:m]*=np.linspace(0,1,m);y[-m:]*=np.linspace(1,0,m)
  return y
 y=norm(np.concatenate([edge(sig[a:b]) for a,b in zip([ist]+[b for a,b in diffs],[a for a,b in diffs]+[iend])]))
 pts=[]
 for i,(a,b,t)in enumerate(marks):
  start=remap(a);stop=remap(b)
  if not i:start=0
  if i==len(marks)-1:stop=len(y)/R
  assert stop>start,(t,marks,diffs)
  pts.append([start,stop,t])
 return y,pts
def sourceAudio(path,pts):
 assert len(pts)>0,path
 x=take(str(path))
 a,b=max(0,pts[0][0]-.042),min(len(x)/R,pts[-1][1]+.048)
 pts=[[i-a,j-a,s] for i,j,s in pts]
 return speak(x[rc(a):rc(b)],pts)
def optimalBreak(t,L=21):
 if len(t)<=L:return [t]
 good=[]
 for m in re.finditer('[，、。？！；,：]',t):
  i=m.end()
  if 4<=i<=L and len(t)-i>=4:good.append(i)
 if good:
  v=min(good,key=lambda j:abs(max(len(t)/2,11)-j))
 else:
  v=min(L,math.ceil(len(t)/math.ceil(len(t)/L)))
 return [t[:v]]+optimalBreak(t[v:],L)
def weight(t):return sum(1 if c not in '。，、？！；：'else .38 for c in t)
def qs(pts):
 res=[]
 for i,(a,b,t)in enumerate(pts):
  t=t.strip()
  if not t:continue
  end=pts[i+1][0]if i+1<len(pts)else b
  broken=optimalBreak(t)
  agg=sum(map(weight,broken))
  at=a
  for j,s in enumerate(broken):
   e=at+(end-a)*weight(s)/agg if j<len(broken)-1 else end
   if len(s)<5 and res and len(res[-1][2])+len(s)<=20 and res[-1][2][-1] not in '？！。':
    res[-1][1]=e;res[-1][2]+=s
   else:res.append([at,e,s])
   at=e
 return res
def chbits(c,kind='main'):
 row=B[c];z=series[c];u=texts[c];n=row['n']
 toks=[e.split('~',1) for e in z['cue']]
 return dict(c=c,n=n,h=row['title'],s=u['section'],group=u.get('parent') or (u['title'] if 'key'in u else '本章练习'),t=z['name'].replace('章末推演 · ',''),p=[row.get('p',0),row.get('e',0)],key=row['theme'],d=z['diagram'],nodes=toks,scope=row.get('s') or '',type=row['type'])
def procid(c):
 if not B[c].get('proc'):return
 return int(B[c]['proc'][0][1:])
def ts(t):
 sec=int(t//1000);return f'{sec//3600:02}:{sec//60%60:02}:{sec%60:02},{int(t%1000):03}'
def exportsubs(lines):
 return '\n\n'.join(f'{j+1}\n{ts(t[0])} --> {ts(t[1])}\n{t[2]}' for j,t in enumerate(lines))+'\n'
recipes=read('recipe.json')if Path('recipe.json').exists()else {}
def nclip(c,slug=None):
 k=slug or c;path=Path('takes/'+k+'.wav')
 if not path.is_file():return None
 if c in recipes:
  s=recipes[c]
  if s=="skip":return None
  from reme import splitdata
  x,t=splitdata(c,s)
 else:x,t=splitcuts(k)
 return speak(x,t)
class Collector:
 def __init__(self,n):
  self.n=n;self.out=[];self.v=[];self.length=0;self.cs=[]
 def app(self,sig):self.out.append(sig);self.length+=len(sig)
 def tick(self):return round(self.length/48)
 def segment(self,c,kind,label,pair,tags=None,pause=.18,ref=''):
  if pair is None:return None
  y,pts=pair
  if not len(pts):return
  self.app(np.zeros(rc(.12 if self.length==0 else pause)))
  now=self.tick()
  self.app(y)
  cues=[[now+round(a*1000),now+round(b*1000),str(s).strip()]for a,b,s in qs(pts)]
  if not cues:return
  cues[0][0]=now;cues[-1][1]=self.tick()
  for j,line in enumerate(cues):
   if j:line[0]=cues[j-1][1]
   assert line[1]>line[0],(c,kind,label,line)
  seg=dict(c=c,k=kind,h=label,a=now,b=self.tick(),q=cues)
  if tags:seg['m']=tags
  if ref:seg['ref']=ref
  self.v.append(seg)
  return seg
 def named(self,c,kind,key,label,tags=None,pause=.18):
  if key not in vals:return
  path,pts=vals[key]
  if pts:self.segment(c,kind,label,sourceAudio(path,pts),tags,pause,key)
 def finish(self,base,writewaves=True):
  from captions import assemble
  assemble(self,create=writewaves or ('align' in sys.argv))
  for part in self.v:
   if part['k'] in ('point','term'):
    lines=part.pop('idx')
    segtime=part.get('tm',[])
    nch=sum(len(t[2])for t in part['q'])
    part['marks']=[part['a']+max(0,(segtime[l]if l<len(segtime)else round((part['b']-part['a'])*l/nch))-101)if l else part['a']for l in lines]
    assert len(part['marks'])==len(part['m'])
  self.app(np.zeros(rc(.21)))
  x=np.concatenate(self.out)
  if len(x)%48:x=np.pad(x,(0,48-len(x)%48))
  lines=[l for s in self.v for l in s['q']]
  assert all(a[1]<=b[0]for a,b in zip(lines,lines[1:]))
  sil=0;v=np.flatnonzero(bands(x)>.0019)
  if len(v):sil=max(np.diff(v)-1)*.005
  for i,o in enumerate(self.cs):
   o['a']=min(s['a']for s in self.v if s['c']==o['c'])
   o['b']=max(s['b']for s in self.v if s['c']==o['c'])
   o['start']=max(0,o['a']-96)
  dur=len(x)//48
  d=dict(n=self.n,title=names[self.n],units=self.cs,steps=self.v,total=dur)
  write(str(base)+'.json',d)
  Path(str(base)+'.srt').write_text(exportsubs(lines))
  if writewaves:save(str(base)+'.wav',x)
  print(base,self.n,len(self.cs),len(self.v),len(lines),round(dur/1000,1),'longest gap',round(sil,3),'peak',round(max(np.max(x),-np.min(x)),4),flush=True)
  return d

def origin(sel,kind="q"):
 return vals.get(kind+sel)
def split_scenes(v,c,fromidx=None,toidx=None,label=None,typ='story',pos=.215):
 path,times=main['u'+c]
 data=times[fromidx:toidx]
 if not data:return
 v.segment(c,typ,label or series[c]['name'].replace('章末推演 · ',''),sourceAudio(path,data),pause=pos,ref='u'+c)
def exercise(v,c):
 n=B[c]['n'];a=read(P/f'solutions/work/{n}.json')
 if n==25:return
 ask={t['q']:t['plot']for t in a['scenes']if t['kind']=='ask'}
 for t in a['scenes']:
  if t['kind']!='film':continue
  pts=[r for r in a['subs']if t['start']/12-.02<(r[0]+r[1])/2<t['stop']/12+.02]
  if not pts:continue
  v.segment(c,'example',t['head'],sourceAudio(P/f'solutions/work/{n}.wav',pts),[t['fact'],t['step'],ask[t['q']]],pause=.198,ref='s'+str(n)+'.'+str(t['index']))
def miss(c):
 return bool(Path('omit.json').exists()and c in read('omit.json'))
def select(c):
 s=series[c]
 if c=='10.7.2':return c+'r'
 if miss(c):return None
 return c
def addvoice(v,c,name=None):
 key=select(c)
 if not key:return
 if not Path('qa',key+'.json').exists():return
 pair=nclip(c,key)
 if not pair:return
 x,times=pair
 if Path('clipcuts.json').exists():
  limits=read('clipcuts.json').get(key)
  if limits:
   meta=read('meta/'+key+'.json')
   tx=meta['transcript']
   parts=[]
   for a,b in limits:
    q=times[a:b]
    if not q:continue
    t0,t1=q[0][0],q[-1][1]
    s=speak(x[rc(t0):rc(t1)],[[i-t0,j-t0,t]for i,j,t in q])
    parts.append(s)
   if not parts:return
   pts=[];arr=[];tick=0
   for y,t in parts:
    if arr:arr.append(np.zeros(rc(.189)));tick+=.189
    pts.extend([[a+tick,b+tick,u]for a,b,u in t]);arr.append(y);tick+=len(y)/R
   pair=np.concatenate(arr),pts
 return v.segment(c,'lens',name or B[c]['theme'],pair,pause=.24,ref='m'+key)
def addfig(v,c,limit=5):
 n=B[c]['n'];refs=[]
 for f in fig[c]:
  k=f[7];key='ca'+str(n)+'-'+k
  if key not in vals:continue
  refs.append((k,key,f))
 if not refs:return
 for x,(k,key,f) in enumerate(refs):
  if x>=limit:break
  v.named(c,'atlas',key,f[1].replace('　',' · '),[f[9],f[11],f[12],f[8],k],.195)
plans=defaultdict(list)
for f in Path('source').glob('b[0-9]*.json'):
 for item in read(f):plans[item["key"]].append(item)
plusRecipe=read('plus-recipe.json')if Path('plus-recipe.json').exists()else {}
def addplus(v,c):
 from reme import splitdata
 for rec in plans.get(c,[]):
  key=rec['id']
  spec=plusRecipe.get(key)
  if not spec or spec=='skip':continue
  sig,pts=splitdata(key,spec)
  labels=rec['notes']
  if spec.get('rows'):
   labels=[p for k,l in spec['rows'] for p in labels[k:l]]
  assert len(pts)==len(labels),(rec,spec)
  seg=v.segment(c,'point',rec['label'],speak(sig,pts),tags=labels,pause=.17,ref=key)
  seg['idx']=[sum(len(t[2])for t in pts[:j])for j in range(len(pts))]
terms={}
for f in Path('source').glob('j[0-9]*.json'):
 for entry in read(f):terms[entry['key']]=entry
termRecipe=read('term-recipe.json')if Path('term-recipe.json').exists()else {}
def addterms(v,c):
 from reme import splitdata
 if c not in terms:return
 p=terms[c];key=p['id']
 s=termRecipe.get(key)
 tag=['输入','工具与技术','输出'][p['mode']]
 base=[p['label'],p['mode'],p['terms']]
 if not s or s=='skip':
  # The original spoken example carries the terminology in this section.
  ref=max([item for item in v.v if item['c']==c and item['k']in ('story','lens')],key=lambda x:(x['k']=='lens' and x['b']-x['a']>=8100,x['b']-x['a']))
  ref['echo']=base
  return
 sig,pts=splitdata(key,s)
 labels=[];icon=[];idx=[]
 pos=0;start=0;raw=''.join(p['rows'])
 limits=np.cumsum([len(x)for x in p['rows']])
 j=-1
 for t0,t1,line in pts:
  # Split recordings may use two timed sentences per visual.
  at=raw.find(line.strip(),start)
  if at<0:at=start
  row=min(int(np.searchsorted(limits,at,side='right')),len(limits)-1)
  if j!=row:
   labels.append(p['notes'][row]);icon.append(p['glyphs'][row]);idx.append(pos)
   j=row
  start=at+len(line);pos+=len(line.strip())
 seg=v.segment(c,'term',p['label']+' · '+tag,speak(sig,pts),tags=labels,pause=.195,ref=key)
 seg['idx']=idx;seg['term']=base+[''.join(icon)]
@lru_cache(maxsize=50)
def procmeta(i):
 l=read(P/f'weave/mix/p{i}.json')['lesson']
 return [l['title'],l['decision'],l['yes'],l['figure'],[v[1]for v in l['anchors']],l['why']]
@lru_cache(maxsize=8)
def goalmeta(group):
 d={}
 for g in read(P/f'board/mix/d{group}.json')['lesson']['goals']:
  num=g['calc']
  d[g['id']]=[g['concept'],g['title'],[[row[0],row[1],num['ab'][m]]for m,row in enumerate(g['inputs'])],list(zip(num['labels'],num['answers'])),g['limit'],g['target'],g['check'],num['status'],num['steps'],g['ask'],num['take']]
 return d

def addproc(v,c):
 i=procid(c)
 if i:
  pid=B[c]['proc'][0]
  units=[q for q in chapter(v.n) if procid(q)==i]
  j=units.index(c)
  x=next(x for x in L['evidence']if x[0]==pid)
  takeid=['case','view','answer'][j]if j<3 else 'answer'
  choices=['case','answer']if j==0 else ['view']if j==1 else []
  for opt in choices:
   vid='wp'+str(i)+'-'+opt
   v.named(c,'process',vid,'流动图书馆 · '+B[c]['proc'][1],[opt,[row[0]for row in B[c]['proc'][4]],pid,*procmeta(i)],.19)
 if not B[c].get('targets'):return
 group=int(c.split('.')[1]);cp=int(c.split('.')[2])-1
 goals=B[c]['targets']
 for j,target in enumerate(goals):
  if j%3!=cp:continue
  for key in (target[0],target[0]+'a'):
   ref='bd'+str(group)+'-'+key
   v.named(c,'goal',ref,target[1],[target[0],group,1 if key.endswith('a')else 0,*goalmeta(group)[target[0]]],.18)
def more(v,c,tight=False):
 a=B[c]
 q=a.get('test')
 if q and c==lookup[a['s']][-1]:
  v.named(c,'test','bc'+str(v.n)+'-'+q[0]+'a',q[2],[q[3],q[4],q[5],q[6],q[1]],.216)
 if c in wk and not tight:
  for w,(path,pts,row)in enumerate(wk[c]):
   if row['code'] in ('1.1','1.2'):
    orig=P/f'exercise/work/{row["code"]}.wav'
    lines=next(z[10]for m in table('workshop')if m['n']==1 for z in m['items'] if z[2]==row['q'])
    pts=[[(a-lines[0][0])/12,((lines[j+1][0]-lines[0][0])/12 if j+1<len(lines)else len(take(str(orig)))/R),text]for j,(a,text)in enumerate(lines)]
    path=orig
   v.segment(c,'desk',{'1.1':'先找不依赖电脑的记录','1.2':'记录数值，补上单位与对象'}.get(row['code'],row['why']),sourceAudio(path,pts),[row['q'],row['how'],row['ans'],row['pg']],ref='w'+row['code'],pause=.205)
 if main['q'+c][1]:
  v.named(c,'check','q'+c,a['check'][4],[a['check'][0],a['check'][1],a['check'][2]],.235)
def outline(k):
 i=Collector(B[k]['n']);makeUnit(i,k);return i
def makeUnit(v,c):
 u=chbits(c);v.cs.append(u);n=v.n
 if c=='1.1.1':
  addvoice(v,c,'八点、八箱，还是八度？')
  split_scenes(v,c,0,5,typ='story')
  split_scenes(v,c,5,None,'四选一，得几比特？','story2')
 elif c=='1.1.3':
  split_scenes(v,c,0,3)
  addvoice(v,c,'图书馆里的六个要素')
 elif c=='10.7.2':
  split_scenes(v,c,0,5,'两条线，到底等哪条？')
  split_scenes(v,c,5,None,'正着算与倒着算','story2')
  addvoice(v,c,'哪条路缩短一天才有用？')
 else:
  split_scenes(v,c)
  addvoice(v,c)
 if u['type']=='exercise':
  exercise(v,c)
  addfig(v,c,8)
  addplus(v,c)
 else:
  addplus(v,c)
  addterms(v,c)
  addproc(v,c)
  addfig(v,c,8)
 more(v,c)
def make(n,keys=None,dest=None,savewaves=True):
 v=Collector(n)
 for c in keys or chapter(n):makeUnit(v,c)
 return v.finish(dest or Path(f'final/ch{n:02}'),savewaves)
def sample():
 for k,i in [('1.1.1',1),('1.1.2',1),('1.1.3',1),('10.7.2',10)]:
  d=make(i,[k],Path('draft/x'+k))
  print([(s['k'],s['h'][:13],s['a']/1000,s['b']/1000)for s in d['steps']])
if __name__=='__main__':
 if 'sample'in sys.argv:sample()
 elif 'align'in sys.argv:
  for k in sys.argv[2:]:make(int(k),dest='draft/test'+k,savewaves=False)
 elif 'scan'in sys.argv:
  for n in range(1,27):make(n,dest='draft/test'+str(n),savewaves=False)
 else:
  for n in sys.argv[1:]:make(int(n))

