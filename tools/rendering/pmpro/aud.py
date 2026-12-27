from build import *
import math,sys,numpy as np, wave, functools, difflib as dl
R=48000
F=12
FR=R//F
pack=Path('sound/takes')
qa=Path('sound/qa')
track=Path('work')
scenes={s['id']:s for s in lines('plan.jsonl')+lines('episodes.jsonl')}
scripts={s['key']:''.join(r['text'] for r in s['rows'])for s in lines('plan.jsonl')+lines('short.jsonl')}
fullTheory=read('fullTheory.json')
copies,drop={},set()
for line in Path('decisions.txt').read_text().strip().splitlines():
 line=line.strip()
 if not line or line.startswith('#'):continue
 if line.startswith('!'):
  drop.add(line[1:]);continue
 if '@'in line:
  k,raw=line.split('@')
  prt,cpy=raw.split(' ',1);start,stop=prt.split('-')
  copies.setdefault(k,[]).append((float(start) if start else 0,float(stop)if stop else None,cpy))
 else:
  assert line in scripts
  copies.setdefault(line,[]).append((None,None,scripts[line]))
def getpieces(u,key=None):
 c=u['code']
 if key:
  if key+'r' in copies:key+='r'
  if key in drop:return []
  keys=[key]
 elif u['chapter']<3:
  keys=[k for k in copies if re.sub('[a-z]+$','',k)==c]
 else:keys=[c+s+('r'if c+s+'r'in copies else '')for s in 'de']
 if not key and c=='12.3.2':keys=['12.3.2dr','12.3.2d','12.3.2e']
 ret=[]
 for k in keys:
  if k in drop:continue
  p=pack/(k+'.wav');assert p.is_file() and p.with_suffix('.dat').is_file(),k
  info=read(qa/(k+'.json'))
  if k=='23.2.1d':
   # Match the lecturer's new cut, including the alignment of the follow-up question.
   filtered=[(t if t<3.690 else round(t-.906,3),s)for t,s in zip(info['ts'],info['tokens'])if not 3.69<=t<4.596]
   info={**info,'ts':[t for t,s in filtered],'tokens':[s for t,s in filtered]}
  for a,b,s in copies.get(k,[(None,None,('书库的人找一本书，平均只要两分钟。读者第二天才拿到。两分钟和一天差在哪里？' if k=='23.2.1d' else scripts[k]))]):
   ret.append((p,info.get('trim',0)if a is None else a,b,s,info))
 assert ret,c
 return ret
@functools.lru_cache(maxsize=3)
def fetch(p):
 with wave.open(str(p),'rb') as f:
  assert f.getframerate()==R and f.getsampwidth()==2
  a=np.frombuffer(f.readframes(f.getnframes()),dtype=np.int16).reshape(-1,f.getnchannels())
  x=a.mean(1,dtype=np.float64)/32768
  # 1 ms blocks
  en=np.mean(x[:len(x)//48*48].reshape(-1,48)**2,axis=1)
  av=np.convolve(en,np.ones(29)/29,mode='same')
  return x,av
def gapnear(pos,e,win=.089):
 p=int(pos*1000)
 if p<40:return 0
 if p>len(e)-40:return len(e)*48
 idx=np.arange(max(16,p-round(1000*win)),min(len(e)-16,p+round(1000*win)))
 # soft preference to stay close to human cuts while avoiding fricatives
 cost=10*np.log10(2e-9+e[idx])+((idx-p)/(win*1000))**2*9.5
 return int(idx[np.argmin(cost)]*48)
from clean import patch
def raw(p,a,b):
 x,env=fetch(p)
 x=patch(p,x,fetch)
 low=gapnear(a,env,.103)if a else 0
 high=gapnear(b,env,.087)if b else len(x)
 assert high-low>.20*R,(p,a,b)
 y=x[low:high].copy()
 y-=np.mean(y)
 if not low and np.sqrt(np.mean(y[:2450]**2))<.005:
  y[:2300]=0
  y[2300:2850]*=np.sin(np.linspace(0,np.pi/2,550))**2
 active=np.flatnonzero(np.abs(y)>max(.0015,np.max(np.abs(y))*.009))
 margin=round(.038*R)
 off=max(0,active[0]-margin)
 y=y[off:active[-1]+2*margin]
 n=min(400,len(y)//5)
 y[:n]*=np.sin(np.linspace(0,np.pi/2,n))**2
 y[-n:]*=np.cos(np.linspace(0,np.pi/2,n))**2
 e=np.mean(y[:len(y)//480*480].reshape(-1,480)**2,axis=1)
 norm=np.sqrt(np.mean(e[e>np.max(e)*.002]))
 gain=min(7,.103/norm)
 y*=gain
 mask=np.abs(y)>.66
 y[mask]=np.sign(y[mask])*(.66+.21*np.tanh((np.abs(y[mask])-.66)/.21))
 return y,(low+off)/R
sys.path.insert(0,'../asr')
sys.path.insert(0,'../asr-core')
from pypinyin import lazy_pinyin,Style
def norm(s):
 return lazy_pinyin(re.sub('[^一-鿿A-Za-z0-9]','',s),style=Style.NORMAL)
def subtitles(s,start,L,inf):
 ts=[(w,t-start)for w,t in zip(inf['tokens'],inf['ts']) if start-.035<t<start+L-.025]
 targets=norm(s)
 seq=[];times=[]
 for w,t in ts:
  x=norm(w);times.extend([max(t,0)]*len(x));seq+=x
 assert ts and targets,s
 match=dl.SequenceMatcher(None,targets,seq,autojunk=False)
 pos={i+j:times[h+j]for i,h,k in match.get_matching_blocks()for j in range(k)}
 pos.setdefault(0,.0);pos[len(targets)]=L
 # Chinese readable chunks with at least 5 characters and a preference to break at punctuation
 q=sorted(pos)
 boundaries=np.interp(np.arange(len(targets)+1),q,[pos[n]for n in q])
 spans=re.findall('[一-鿿a-zA-Z0-9][^一-鿿a-zA-Z0-9]*',s)
 assert len(spans)==len(targets),(s,spans,targets)
 count=len(targets)
 @functools.lru_cache(None)
 def find(i):
  if i==count:return 0,[]
  best=1e7;result=None
  for j in range(i+1,min(i+24,count)+1):
   t=''.join(spans[i:j])
   if len(t)>26:break
   run=boundaries[j]-boundaries[i]
   cost=((j-i)-15)**2*.065 + (max(.95-run,0)*15)**2
   if j!=count and spans[j-1][-1]not in '，。？！、':cost+=20
   if any(l in t[:-1]for l in '。？！'):cost+=2
   if j-i<4 and count>=6:cost+=25
   nxt,rest=find(j)
   if cost+nxt<best:best,result=cost+nxt,[(i,j,t)]+rest
  return best,result
 chosen=find(0)[1]
 out=[]
 for i,j,t in chosen:
  a=0 if not i else max(0,boundaries[i]-.081)
  b=L if j==count else boundaries[j]-.081
  out.append([float(a),float(b),t])
 return out
def timecode(sec,sep=','):
 t=int(round(sec*1000))
 return '%02d:%02d:%02d%s%03d'%(t//3600000,t//60000%60,t//1000%60,sep,t%1000)
def srtstr(rows):
 return ''.join('%d\n%s --> %s\n%s\n\n'%(i+1,timecode(s),timecode(e),t)for i,(s,e,t)in enumerate(rows))
def nframes(sec):return round(sec*F)
def boards(u):
 c=u['code']
 if c=='18.5.2':
  return [('协调方案  ·  保留最终联调','先用模拟环境排练，再回到真实接口验证','和对方约好数据格式、异常返回和可用时间。先用模拟环境演练借还流程，记录结果。真实接口就绪后，逐项复核边界数据、超时处理与端到端结果。',13.4),('考点辨析',u['key'],u['trap'],max(7.2,2.4+len(u['trap'])/6.45))]
 if 'process'in u:
  t='、'.join(u['items'])
  return [('表 '+u['sourceTable']+'  ·  '+u['title'],u['key'],t,max(6.6,2.6+len(t)/6.2))]
 if 'targets'in u:
  items=[a for a,b in u['targets']]
  return [('效果检查  ·  '+str(len(items))+' 项预期目标',u['key'],'　'.join(str(k+1)+'. '+a for k,a in enumerate(items)),max(8,2+len(''.join(items))/6.2))]
 if u.get('exercise'):
  q,a,p=u['tasks'][0]
  listing=[('案例材料  ·  先找条件',q,u['story'],max(12,2+(len(q)+len(u['story']))/7.0)),('参考作答  ·  第 1 问',p,a,max(9,1.8+(len(a)+len(p))/7.0))]
  for j,(q,a,p) in enumerate(u['tasks'][1:],2):
   listing.extend([('暂停作答  ·  第 '+str(j)+' 问',q,p,max(6,2+len(q)/6.6)),('参考作答  ·  第 '+str(j)+' 问',q,a,max(10,2+(len(a)+len(q))/7.2))])
  return listing
 return [('考点辨析',u['key'],u['trap'],max(7.2,2.4+len(u['trap'])/6.45))]
def make(g):
 whole=[]
 units=[]
 subs=[]
 L=0
 def push(x):
  nonlocal L
  whole.append(x)
  L+=len(x)
 def advance(sec):
  target=math.ceil((L/R+sec)*F)
  if target*FR>L:push(np.zeros(target*FR-L))
  return target
 for idx,u in enumerate(groups[g]):
  code=u['code']
  s=scenes[code].copy()
  if code=='12.6':s['name']='符合规格，就说明过程受控吗'
  lead={
   '5.1.4':('修过的缺陷为什么又出现了？','周四修好缺陷并通过测试，周五读者再次遇到同一个问题。请先核对测试用的版本号与实际发布的版本号。',8.5),
   '15.6.2':('花两万元降低风险，值得吗？','一项故障有 30% 的概率造成 20 万元损失。花 2 万元可把概率降到 10%，单次损失不变。按期望成本应怎样选择？',10.5)
  }.get(code)
  begin=advance(0)
  if lead:
   s['opening']={'tag':'情境题  ·  先读条件，再看讲解','title':lead[0],'body':lead[1],'f0':begin,'f1':advance(lead[2])}
  advance(.45)
  spoken=[]
  def sectionAudio(p,a,b,words,inf,after):
   y,orig=raw(p,a,b)
   if after:
    wait=.135 if spoken[-1]['k']==p.stem else .36
    if len(spoken)==1 and spoken[0]['label'][-1] in '。？！':wait+=.14
    push(np.zeros(round(wait*R)))
   off=L/R
   spans=subtitles(words,orig,len(y)/R,inf)
   for lower,upper,t in spans:subs.append([round(lower+off,3),round(upper+off,3),t])
   spoken.append(dict(k=p.stem,label=words,fromTime=round(off,3),duration=round(len(y)/R,3),wavtrim=round(orig,3)))
   push(y)
  for part in getpieces(u):sectionAudio(*part,bool(spoken))
  drawing_end=advance(max(.75,9.5-(L/R-begin/F)))
  text=fullTheory['z'+code]
  narr=getpieces(u,'z'+code)
  advance(.34)
  for j,part in enumerate(narr):sectionAudio(*part,j)
  tm=advance(max(.81,1.68+len(text)/5.6-(L/R-drawing_end/F)))
  theory=dict(text=text,f0=drawing_end,f1=tm,spoken=bool(narr))
  cards=[]
  for key,title,content,dur in boards(u):
   tf=advance(0)
   cards.append(dict(tag=key,title=title,body=content,f0=tf,f1=advance(dur)))
  end=advance(0)
  units.append(dict(code=code,opening=s.get('opening'),start=begin,middle=drawing_end,theory=theory,pause=tm,end=end,name=s['name'],diagram=s['diagram'],cue=s['cue'],parts=spoken,boards=cards))
 assert L%FR==0
 x=np.concatenate(whole)
 assert len(x)==L and all(b>a and a>=0 and b<=L/R for a,b,c in subs)
 assert all(b<=c+.001 for (a,b,_),(c,d,__)in zip(subs,subs[1:]))
 for a,b,c in subs:
  if b-a<.52:print('Short',g,a,b,c)
 with wave.open(str(track/(g+'.wav')),'wb')as w:
  w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes(np.round(x*32767).astype('<i2').tobytes())
 write(track/(g+'.json'),dict(section=g,title=main[g]['title'],fps=F,length=L//FR,units=units,subs=subs))
 (track/(g+'.srt')).write_text(srtstr(subs))
 voice=sum(p['duration']for s in units for p in s['parts'])
 print(g,main[g]['title'],len(units),'%.2f / %.2fs'%(voice,L/R),len(subs),'cues',flush=True)
 return L/R
def select(keys):
 return [g for g in groups if g in keys or g.split('.')[0]in keys]
if __name__=='__main__':
 vals=[make(g)for g in select(sys.argv[1:])]
 print(len(vals),'videos, seconds',sum(vals))
