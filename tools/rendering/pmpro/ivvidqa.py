from ivvideo import *
from ivaudio import online,tag,share
from concurrent.futures import ThreadPoolExecutor
import re
def dec(file,visual=False):
 opts=['ffmpeg','-nostdin','-v','error','-xerror','-threads','1','-i',str(file),'-map','0:a:0','-ac','1','-ar','16000','-f','f32le','pipe:1']
 if visual:opts+=['-map','0:v:0','-an','-threads','1','-fps_mode','vfr','-f','null','-']
 return np.frombuffer(sp.check_output(opts),dtype='<f4')
def rms(v):return float(np.sqrt(np.mean(v*v)))
def corr(a,b,n=5):
 ra=0
 for s in range(-n,n+1):
  diff=np.dot(a[n:-n],b[n+s:len(a)-n+s])/(np.linalg.norm(a[n:-n])*np.linalg.norm(b[n+s:len(a)-n+s])+1e-10)
  ra=max(ra,float(diff))
 return ra
def quick(path):
 assert path.read_bytes().find(b'moov')<path.read_bytes().find(b'mdat')
def inspect(n):
 key=f'p{n}';src=audio/(key+'.json');info=read(src)
 m4a=online/(key+'.m4a');mp4=video/(key+'.mp4');s1=mp4.with_suffix('.srt');s2=src.with_suffix('.srt')
 quick(mp4);quick(m4a)
 with av.open(str(mp4)) as inp:
  v=inp.streams.video[0];a=inp.streams.audio[0]
  assert v.codec_context.name=='h264'and a.codec_context.name=='aac' and v.codec_context.width==1280 and v.codec_context.height==720
  assert a.metadata['language']=='zho'and a.codec_context.sample_rate==32000 and not v.start_time and not a.start_time
  assert abs(v.time_base*v.duration*F-info['frames'])<.001 and abs(a.time_base*a.duration-info['seconds'])<.018
  last=-1;idx=set();intro=set()
  for p in inp.demux(v):
   if p.pts is None:continue
   k=round(v.time_base*p.pts*F)
   assert last<k<=last+12 and abs(v.time_base*p.pts*F-k)<.001
   if p.is_keyframe:intro.add(k)
   last=k;idx.add(k)
  assert last==info['frames']-1 and len(idx)==v.frames and len(intro)>=sum(len(o['t'])-1 for o in info['items'])
 with av.open(str(m4a)) as inp:
  a=inp.streams.audio[0]
  assert a.codec_context.name=='aac' and a.metadata['language']=='zho' and not a.start_time and a.codec_context.sample_rate==24000
  assert abs(a.time_base*a.duration-info['samples']/R)<.02
 assert srtstr(info['subs'])==s1.read_text(encoding='utf-8-sig')
 assert srtstr(info['captions'])==s2.read_text(encoding='utf-8-sig')
 assert len(info['subs'])==len(info['captions'])==sum(len(o['subs'])for o in info['items'])
 assert ''.join(t[2] for t in info['subs'])==''.join(t[2]for t in info['captions'])==''.join(c['label']for c in info['clips'])
 for c in info['clips']:
  path=pack/(c['clip']+'.wav')
  assert path.exists()and path.with_suffix('.dat').stat().st_size>15000
 x=dec(src.with_suffix('.wav'));y=dec(mp4,True);z=dec(m4a)
 assert abs(len(x)-info['samples']/3)<=1 and abs(len(y)-info['seconds']*16000)<660 and abs(len(z)-len(x))<830
 assert np.max(abs(y))<1 and np.max(abs(z))<1
 prev=0;cap=0;xa=[];xb=[]
 for i,o in enumerate(info['items']):
  t=o['t'];v=o['v'];dur=o['length']
  assert t[0]==prev and all(x<y for x,y in zip(t,t[1:]))and set(t[:-1])<=intro and o["index"]==i
  if 4<=i<len(info['items'])-1:
   txt=info["lesson"]["lines"][i-4]
   assert o["key"]==txt["id"][4:].replace('.','-') and txt["answer"].count("【")==txt["answer"].count("】")==1
  assert bool(dur)==(i<3)
  prev=t[-1]
  start=(t[0]+6)/F;point=round(start*16000)
  assert rms(y[round(16000*(start+dur+.18)):round(16000*t[-1]/F)])<.0001
  if dur:
   assert o['subs'] and 0<v<v+dur<len(x)/16000 and start+dur+.6<t[1]/F
   for fr,to,s in o['subs']:
    assert 0<=fr<to<=dur+.001 and to-fr>=.46 and s,(o['key'],fr,to,dur)
    assert all(t[0]+6+math.ceil(r*F-1e-7)in idx for r in [fr,to])
    assert info['subs'][cap]==[round(start+fr,3),round(start+to,3),s] and info['captions'][cap]==[round(v+fr,3),round(v+to,3),s]
    cap+=1
   a=round(v*16000);l=round(dur*16000)
   base=x[a:a+l];one=corr(base,y[point:point+l]);two=corr(base,z[a:a+l])
   assert rms(base)>.023 and one>.94 and two>.90,(n,o['key'],rms(base),one,two)
   xa.append(one);xb.append(two)
  else:assert not o['subs'] and rms(y[point:round(t[1]*16000/F)])<.00001
 assert prev==info['frames']and len(xa)==info['parts'] and cap==len(info['captions'])
 result=dict(n=n,file=mp4.name,track=m4a.name,frames=len(idx),secs=info['seconds'],total=info['frames'],items=len(info['items']),parts=info['parts'],subtitles=cap,voice=info['voice'],size=m4a.stat().st_size,origSize=mp4.stat().st_size,hash=tag(m4a),original=tag(mp4),srt=tag(s1),voiceSrt=tag(s2),meta=tag(src),videoCorr=min(xa),voiceCorr=min(xb),peak=float(max(np.max(abs(y)),np.max(abs(z)))))
 write(audio/(key+'.qa.json'),result)
 print(n,result['items'],result['subtitles'],round(min(xa),5),round(min(xb),5),flush=True)
 return result
if __name__=='__main__':
 ns=[int(s)for s in sys.argv if s.isdigit()]
 if 'all'in sys.argv:ns=list(range(1,50))
 with ThreadPoolExecutor(max_workers=2)as pool:rs=list(pool.map(inspect,ns))
 print('totals',{k:round(sum(t[k]for t in rs),4)for k in ('size','origSize','frames','secs','total','voice','items','parts','subtitles')})
 if len(rs)==49:
  assert sum(t['items']for t in rs)==912
  write(root/'qa.json',rs)
