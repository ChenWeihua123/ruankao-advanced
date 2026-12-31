"""Frame-locked Mandarin narration and light music cues. All stems are local WAV or M4A sources."""
import json, sys, subprocess as sp, os
from pathlib import Path
import numpy as np
from functools import lru_cache
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d,uniform_filter1d
from scipy.signal import sosfilt,butter
ROOT=Path(__file__).resolve().parents[1]
os.chdir(ROOT)
R=48000
mixes=Path('public/mix')
mixes.mkdir(exist_ok=True,parents=True)
audioDir=Path('work/audio')
audioDir.mkdir(exist_ok=True,parents=True)
def j(s):return json.loads(Path(s).read_text())
def pcm(s,a=None,dur=None,channels=1):
 cmd=['ffmpeg','-v','error','-nostdin','-threads','1','-filter_threads','1']
 if a is not None:cmd+=['-ss',str(a)]
 cmd+=['-i',str(s)]
 if dur is not None:cmd+=['-t',str(dur)]
 cmd+=['-vn','-ar',str(R),'-ac',str(channels),'-f','f32le','pipe:']
 arr=np.frombuffer(sp.check_output(cmd),dtype=np.float32).copy()
 return arr if channels==1 else arr.reshape(-1,channels)
def db(x):return 20*np.log10(max(x,1e-8))
def normal(data,target=-18.7):
 if not len(data):raise ValueError('silent asset')
 y=data.reshape(-1)
 s=y[:len(y)//4800*4800].reshape(-1,4800)
 p=np.mean(s*s,axis=1)
 gate=np.mean(p[p>np.quantile(p,.95)*.006])
 gain=10**(target/20)/max(.001,float(gate)**.5)
 return data*gain
def fade(data,sec0=.008,sec1=.008):
 ss=[min(round(x*R),len(data)//2)for x in (sec0,sec1)]
 for a,m in enumerate(ss):
  if not m: continue
  env=np.linspace(0,1,m,dtype=np.float32)
  env=env*env*(3-2*env)
  if data.ndim==2:env=env[:,None]
  if a:data[-m:]*=env[::-1]
  else:data[:m]*=env
 return data
def mastered(x,ceil=.755):
 # A 6 ms lookahead keeps plosives and the strongest piano attacks under the true-peak ceiling.
 L=len(x)
 for k in range(0,L,R*35):
  a=max(0,k-round(R*.13));b=min(L,k+round(R*35.13))
  y=np.abs(x[a:b])
  if y.ndim==2:y=np.max(y,axis=1)
  if np.max(y)<=ceil:continue
  amp=maximum_filter1d(y,round(R*.036),origin=round(R*.008),mode='nearest')
  mask=ceil/np.maximum(amp,ceil)
  mask=uniform_filter1d(mask,round(.011*R),mode='nearest')
  span=mask[k-a:min(L,k+35*R)-a]
  x[k:k+len(span)]*=span if x.ndim==1 else span[:,None]
 return x
@lru_cache(maxsize=2)
def recording(track):
 data=pcm(Path('public/voice',track+'.m4a'))
 return normal(data)
def get_take(name):
 choices=j('content/readings.json')
 path=Path('work/takes',choices.get(name,name)+'.wav')
 clean=audioDir/(name+'-edit.wav')
 if clean.exists():path=clean
 return normal(pcm(path),-18.4)
def add(x,stem,pos):
 if pos<0:stem=stem[-pos:];pos=0
 x[pos:pos+len(stem)]+=stem[:max(0,len(x)-pos)]
def targetfile(id):
 return mixes/(id+'.m4a')
def activity_music(plan):
 group=next(u for u in plan['units']if u.get('stage')=='field')
 length=plan['practiceLength']*R//plan['fps']
 track=pcm('work/takes/'+group['track']+'.wav',group['inMs']/1000,length/R)
 assert len(track)==length
 bed=fade(normal(track,-25.),.58,1.45)
 prop=pcm('work/takes/fx.wav')
 def effect(pos,a,b,peak):
  sound=prop[round(a*R):round(b*R)].copy()
  sound=fade(sound,.005,.083)
  sound*=10**(peak/20)/np.max(np.abs(sound))
  add(bed,sound,round(pos*R))
 # Click to start the viewer's clock, then lightly mark the visible answer.
 for c in plan['cuts']:
  if c['k']!='field':continue
  start=(c['fromFrame']-group['fromFrame']+c['lead'])/plan['fps']
  effect(start,7.971,8.312,-23.)
  effect(start+c['q'][1][0]/1000,7.973,8.264,-25.)
  if c['index']==c['steps']-1:
   effect(start+c['q'][2][0]/1000,15.30,16.29,-21.)
 assert abs(bed[0])<1.e-5 and abs(bed[-1])<1.e-5
 return bed
def save_mix(id,x,channels=1,rate='112k'):
 x=mastered(x)
 assert np.isfinite(x).all() and np.max(np.abs(x))<.82
 tmp=mixes/(id+'.building.m4a')
 cmd=['ffmpeg','-v','error','-threads','1','-nostdin','-y','-f','f32le','-ar',str(R),'-ac',str(channels),'-i','pipe:','-c:a','aac','-b:a',rate,
 '-metadata:s:a:0','language=zho','-movflags','+faststart',str(tmp)]
 enc=sp.Popen(cmd,stdin=sp.PIPE)
 for start in range(0,len(x),R*30):enc.stdin.write(x[start:start+R*30].astype(np.float32,copy=False).tobytes())
 enc.stdin.close();assert enc.wait()==0
 tmp.replace(targetfile(id))
 print(id,'mix',round(len(x)/R,3),'s',round(db(float(np.max(np.abs(x)))),1),'dB peak',round(targetfile(id).stat().st_size/1e6,2),'MB',flush=True)
def blend_one(id):
 from dialogue import polish
 plan=j('work/plans/'+id+'.json')
 fps=plan['fps']
 width=R//fps
 x=np.zeros(width*plan['frames'],dtype=np.float32)
 src=j('work/plans/'+id+'.audio.json')
 assert len(plan['cuts'])==len(src)
 voices={}
 used=[]
 for i,s in enumerate(src):
  if s['kind']=='instrumental':
   if not plan['cuts'][i]['index']:
    add(x,activity_music(plan)/1.27,s['start']*width)
   continue
  name=s['track']
  if s['kind']=='book':a=recording(name)
  else:
   if name not in voices:voices[name]=get_take(name)
   a=voices[name]
  l=round(s['inMs']*R/1000);r=l+round(s['lengthMs']*R/1000)
  assert l>=0 and r<=len(a)+round(.06*R),(id,name,l,r,len(a))
  z=a[l:r].copy()
  if s['kind']=='book':polish(name,z,s['inMs']/1000)
  fade(z,.006,.009)
  start=s['start']*width
  if used:assert start>=used[-1][1]
  add(x,z,start);used.append((start,start+len(z)))
 bed=pcm('work/takes/flight.wav')
 intro=plan['cuts'][0];outro=plan['cuts'][-1]
 # Short opening motif and a return for the conclusion, never under long explanations.
 l=round((intro['end']/fps+.39)*R)
 start=round(outro['fromFrame']*width)
 add(x,fade(normal(bed[:l].copy(),-33.9),.01,1.55),0)
 seg=normal(bed[round(24*R):round(24*R)+len(x)-start].copy(),-34.)
 rise=round(2.63*R)
 seg[-rise:]*=np.linspace(1.,2.05,rise,dtype=np.float32)
 add(x,fade(seg,.47,1.07),start)
 # All ticks and musical figures are taken from the original instrumental commission.
 # The first two notes give a reading cue. Let the rest of the question breathe.
 for i,a in enumerate(plan['cuts']):
  k=a['k']
  if k in ['test','check','review']:
   wait=a['lead']/fps
   left=int(a['fromFrame']*width)
   if k=='review':
    base=i-sum(o['k']=='field' for o in plan['cuts'][:i])
    music=bed[round((4.3+base%3*7.45)*R):round((4.3+base%3*7.45+wait+.28)*R)].copy()
    add(x,fade(normal(music,-35.3),.22,.88),left)
   else:
    startpoint=0 if k=='check' else 1.935
    tick=bed[round(startpoint*R):round((startpoint+1.42)*R)].copy()
    add(x,fade(normal(tick,-35 if k=='check' else -37),.013,.43),left+round(.18*R))
    if wait>6.1:
      tick=bed[round(.43*R):round(1.32*R)].copy()
      add(x,fade(normal(tick,-43),.016,.055),left+round((wait-1.51)*R))
  if a.get('stage')=='deep' and a.get('index')==0:
   add(x,fade(normal(bed[round(2.8*R):round(4.19*R)].copy(),-35),.07,.46),a['fromFrame']*width)
  # The last few seconds of a performance-domain problem are for working it out.
  if a.get('exercise')and a['tail']>=round(fps*2.4):
   duration=a['tail']/fps
   intro_time=6.4+(i%4)*9.8
   cue=bed[round(intro_time*R):round((intro_time+duration)*R)].copy()
   assert len(cue)==a['tail']*width
   add(x,fade(normal(cue,-36.5),.32,.57),(a['end']-a['tail'])*width)
 fade(x,.011,.161)
 save_mix(id,x*1.27)
if __name__=='__main__':
 for id in sys.argv[1:] or [c['id'] for c in j('work/plans/catalog.json')]:blend_one(id)
