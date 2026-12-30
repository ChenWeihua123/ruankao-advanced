"""Repair received takes in place on a sample-accurate working copy by borrowing verified words."""
from mix import *
from scipy.signal import resample_poly
from math import gcd
import wave
settings=Path('content/splices.json')
def src(name):
 if name[:2]=='ch':return Path('public/voice')/(name+'.m4a')
 return Path('work/takes')/(name+'.wav')
def extract(track,a,b):
 assert 0<=a<b
 cache=audioDir/'wordcache'/(track+'.raw')
 if src(track).suffix=='.wav':
  with wave.open(str(src(track)))as h:
   if h.getframerate()==R and h.getsampwidth()==2:
    h.setpos(round(a*R))
    data=np.frombuffer(h.readframes(round((b-a)*R)),dtype='<i2').reshape(-1,h.getnchannels())
    return np.mean(data,axis=1,dtype=np.float32)/32768
 if cache.exists():
  with cache.open('rb')as f:
   f.seek(2*round(a*R))
   return np.frombuffer(f.read(2*round((b-a)*R)),dtype='<i2').astype(np.float32)/32768
 return pcm(src(track),max(0,a),b-a)
def volume(a):
 sig=np.square(a)
 return float(np.mean(sig[sig>np.percentile(sig,65)*.012])**.5+1.e-8)
def patch(take,start,end,x,hdb=0,cross=.013,stretch=False):
 """Fit on the same track or borrow up to 95 ms of adjacent room tone."""
 lo=round(start*R);hi=round(end*R)
 out=take[lo:hi]
 if len(x)==0:raise ValueError("source too short")
 # Use WSOLA via the local FFmpeg atempo filter. Speech pitch is retained.
 if abs(len(x)-len(out))>round(.015*R) and stretch:
  factor=min(1.4,max(.72,len(x)/len(out)))
  raw=sp.check_output(['ffmpeg','-v','error','-nostdin','-threads','1','-filter_threads','1','-f','f32le','-ar',str(R),'-ac','1','-i','pipe:0','-af','atempo='+str(factor),'-f','f32le','pipe:1'],input=x.tobytes())
  x=np.frombuffer(raw,np.float32).copy()
 g=volume(out)/volume(x)
 x=x*min(3.0,max(.26,g))*10**(hdb/20)
 fit=np.zeros(len(out),np.float32)
 centre=(len(out)-len(x))//2
 fit[max(0,centre):min(len(out),centre+len(x))]=x[max(0,-centre):min(len(x),len(out)-centre)]
 band=fade(np.ones_like(fit),cross,cross)
 out*=1.-band
 out+=fit*band
def splice(name,edits,save=True):
 t=get_raw(name)
 for entry in edits:
  if entry[0]=='silence':
   _,a,b=entry
   t[round(a*R):round(b*R)]*=1-fade(np.ones(round(b*R)-round(a*R),np.float32),.006,.006)
   continue
  if entry[0]=='blend':
   # A matched consonant transfers without level matching the following vowel.
   _,a,b,fromid,c,d,gain,left,right=entry
   x=extract(fromid,c,d);out=t[round(a*R):round(b*R)]
   assert len(x)==len(out)
   band=fade(np.ones_like(x),left,right)
   out[:]=x*(10**(gain/20))*band+out*(1.-band)
   continue
  a,b,fromid,c,d,*extras=entry
  x=extract(fromid,c,d)
  patch(t,a,b,x,*extras)
 if save:wavfile.write(str(audioDir/(name+'-edit.wav')),R,mastered(t))
 return t
def get_raw(name):
 sources=j('content/readings.json')
 return extract(sources.get(name,name),0,1000)
def audit(data,out):
 a=[]
 for segment in data:
  if len(segment)==3:
   k,l,r=segment;x=extract(k,l,r)
  elif len(segment)==4:
   k,l,r,s=segment;x=get_take(k)[round(l*R):round(r*R)]
  else:
   k=segment[0]
   x=get_take(k)
  a.extend([fade(normal(x.copy(),-18.7)),np.zeros(round(.24*R),np.float32)])
 s=mastered(np.concatenate(a))
 wavfile.write(str(audioDir/(out+'.wav')),R,s)
 print(out,round(len(s)/R,3),'s')
if __name__=='__main__':
 if not settings.exists():raise FileNotFoundError(settings)
 q=j(settings)
 for name in sys.argv[1:] or q:
  x=splice(name,q[name])
  print(name,round(len(x)/R,3),len(q[name]))
