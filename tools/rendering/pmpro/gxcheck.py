from pathlib import Path
import av,json,subprocess as sp,numpy as np,hashlib
from concurrent.futures import ThreadPoolExecutor
from bropt import decode,score
base=Path('terms')
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
def stamp(t):
 ms=int(t*1000+.50001);v,ms=divmod(ms,1000);mi,s=divmod(v,60);h,mi=divmod(mi,60)
 return f'{h:02}:{mi:02}:{s:02},{ms:03}'
def readSrt(p,o,offset):
 s=p.read_text(encoding='utf-8-sig').strip().split('\n\n')
 assert len(s)==len(o['subs'])
 for i,(x,y,t)in enumerate(o['subs']):
  assert s[i]==str(i+1)+'\n'+stamp(offset+x)+' --> '+stamp(offset+y)+'\n'+t
def verify(n):
 m=json.loads((base/f'plan/g{n}.json').read_text())
 h=base/'hq'/f'g{n}.mp4';w=base/'web'/f'g{n}.m4a'
 s=h.with_suffix('.srt')
 voice=next(o for o in m['items']if o['kind']=='talk')
 start=voice['start']/12+.5;sec=m['voice']
 readSrt(s,voice,start)
 clip=json.loads(sp.check_output(['ffprobe','-loglevel','error','-show_streams','-show_chapters','-show_format','-of','json',str(h)]))
 assert len(clip['chapters'])==len(m['items'])
 for ch,o in zip(clip['chapters'],m['items']):
  assert ch['tags']['title']==o['name'] and abs(float(ch['start_time'])-o['start']/12)<.001
 with av.open(str(h))as wav:
  stream=wav.streams.video[0]
  assert stream.width==1280 and stream.height==720 and stream.codec_context.name=='h264'
  assert len(wav.streams.audio)==1
  cur=-1;keys=set();ticks=set()
  for j,frame in enumerate(wav.decode(video=0)):
   assert not frame.is_corrupt
   t=frame.pts*frame.time_base*12
   assert int(t)==t and cur<t<=cur+12
   if frame.key_frame:keys.add(int(t))
   ticks.add(int(t));cur=t
  assert j+1==stream.frames and cur==m['frames']-1
  for o in m['items']:
   assert set(o['t'][:-1])<=keys and o['stop']-1 in ticks
   for a,b,_ in o['subs']:assert {o['start']+6+int(np.ceil(u*12-1e-7))for u in (a,b)}<=ticks
  count=j+1
 a=decode(h,16000);lo=round(start*16000)
 assert abs(len(a)-m['seconds']*16000)<1600
 stats=dict(n=n,file=h.name,original=sha(h),srt=sha(s),secs=m['seconds'],frames=count,voice=sec,subtitles=len(voice['subs']),parts=len(m['items']),start=start,size=h.stat().st_size)
 assert np.max(np.abs(a[:lo-1000]))<.0001 and np.max(np.abs(a[lo+round(16000*sec)+1000:]))<.0001
 if n==23:
  assert np.max(np.abs(a))<.0001 and not w.exists() and sec==0
 else:
  readSrt(w.with_suffix('.srt'),voice,0)
  b=decode(base/'audio'/f'n{n}.wav',16000)
  assert abs(len(b)-16000*sec)<15
  c=decode(w,16000);a=a[lo:lo+len(b)]
  assert abs(len(c)-len(b))<1600
  cues=[dict(fromTime=x,duration=y-x)for x,y,t in voice['subs']]
  m1=min(score(a,b,cues,16000));m2=min(score(c,b,cues,16000))
  print(n,m1,m2,float(np.max(np.abs(a-b))),float(np.max(np.abs(c[:len(b)]-b))),flush=True)
  assert m1>.99 and m2>.99 and np.max(np.abs(a-b))<.20
  stats.update(dict(track=w.name,hash=sha(w),voiceSrt=sha(w.with_suffix('.srt')),corr=m1,web=m2))
 return stats
if __name__=='__main__':
 with ThreadPoolExecutor(2)as pool:stats=list(pool.map(verify,range(1,27)))
 print('totals',[(k,round(sum(v[k]for v in stats),3))for k in ['frames','secs','voice','subtitles','parts','size']])
 (base/'qa.json').write_text(json.dumps(stats,separators=(',',':')))
