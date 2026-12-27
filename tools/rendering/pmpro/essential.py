
from pathlib import Path
import sys, wave, os, subprocess as sp, json, hashlib, math, shutil
import numpy as np
sys.path.insert(0,'../video')
from make import episodes,frame,fps,site,captions
from concurrent.futures import ThreadPoolExecutor
from multiprocessing import get_context
import av
from av.video.reformatter import VideoReformatter
from fractions import Fraction
destination=Path('essentials')
destination.mkdir(exist_ok=True)
original=Path('/workspace/ruankao-advanced/web/media')
audio_dir=Path('/workspace/scratch/audio/tracks')
sheets=json.loads((site/'data/videos.js').read_text().split('=',1)[-1].strip().strip(';'))
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def ff(a,b=False):
 ret=sp.check_output(['ffmpeg','-nostdin','-v','error','-xerror','-threads','1','-i',str(a),'-map','0:a','-ac','1','-ar','16000','-f','f32le','pipe:1']+(['-map','0:v','-an','-threads','1','-f','null','-']if b else[]))
 return np.frombuffer(ret,dtype='<f4')
def run(ep):
 stem=ep['id'];a=audio_dir/(stem+'.wav');base=original/(stem+'.mp4')
 equivalent=next(i for i in sheets if i['id']==stem)
 def verify():
  q=equivalent.copy();q.pop("voice")
  q['scenes']=[{a:b for a,b in s.items()if a!='spoken'} for s in q['scenes']]
  assert ep==q
  def ahash(src):return hashlib.sha256(sp.check_output(['ffmpeg','-v','error','-i',str(src),'-map','0:a','-c','copy','-f','adts','-'])).hexdigest()
  assert ahash(base)==ahash(a.with_suffix('.mp4')),stem
  moviesub=Path('subtitles')/(stem+'.srt')
  assert (original/moviesub).read_bytes()==(site/'media'/moviesub).read_bytes()
 verify()
 subs=(original/'subtitles'/(stem+'.srt')).read_text(encoding='utf-8-sig').strip().split('\n\n')
 assert len(subs)==len(ep['scenes'])
 for j,b in enumerate(ep['scenes']):
  b['caption']=equivalent['scenes'][j]['spoken']
  assert captions(b['caption'])==subs[j].splitlines()[2:],stem
 num=int(ep['seconds']*fps)
 origsize=base.stat().st_size
 mid=destination/(stem+'-raw.mp4')
 final=destination/(stem+'.mp4')
 report=destination/(stem+'.json')
 if report.exists()and final.exists():
  prev=json.loads(report.read_text())
  if prev.get('spoken') and prev['hash']==sha(final)and prev['original']==sha(base):return prev
 cv=VideoReformatter()
 with av.open(str(mid),'w')as out:
  stream=out.add_stream('libx264',rate=fps)
  cc=stream.codec_context;cc.width=1280;cc.height=720;cc.pix_fmt='yuv420p'
  cc.time_base=Fraction(1,fps);cc.thread_count=1;cc.colorspace=1;cc.color_primaries=1;cc.color_trc=1
  cc.options={'preset':'medium','crf':'26.5','x264-params':'threads=1:lookahead-threads=1:bframes=0:scenecut=0:aq-mode=2:aq-strength=0.6:deblock=-1,-1:rc-lookahead=15:ref=3'}
  cc.gop_size=1000
  jumps=[];l=0
  for j,s in enumerate(ep['scenes']):
   assert l==round(s['fromSec']*fps)
   jumps.append(l)
   n=round(s['seconds']*fps)
   for f in range(n):
    rgba=np.asarray(frame(ep,s,f/n,j))
    obj=av.VideoFrame.from_ndarray(rgba,format='rgb24')
    obj=cv.reformat(obj,format='yuv420p',dst_colorspace='ITU709',src_color_range='JPEG',dst_color_range='MPEG',threads=1)
    obj.pts=l;obj.time_base=Fraction(1,fps)
    if not f:obj.pict_type=av.video.frame.PictureType.I
    for chunk in stream.encode(obj):out.mux(chunk)
    l+=1
  for chunk in stream.encode():out.mux(chunk)
  assert l==num
 sp.run(['ffmpeg','-v','error','-y','-i',str(mid),'-i',str(a),'-i',str(base),'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-ar','32000','-b:a','48k','-map_metadata','2','-metadata:s:a:0','language=zho','-metadata:s:a:0','handler_name=普通话讲解','-movflags','+faststart',str(final)],check=True)
 with av.open(str(final))as obj:
  v,aud=obj.streams
  assert v.frames==num and abs(float(v.time_base*v.duration)-ep['seconds'])<.0001
  assert v.codec_context.width==1280 and v.codec_context.height==720 and v.codec_context.name=='h264' and aud.codec_context.name=='aac'and aud.metadata['language']=='zho'
  assert abs(float(aud.duration*aud.time_base)-ep['seconds'])<.005 and not aud.start_time and not v.start_time
  keys=[round(p.pts*v.time_base*fps) for p in obj.demux(v) if p.is_keyframe]
  assert keys==jumps,(keys,jumps)
 y=ff(a);x=ff(final,True)
 assert max(abs(x))<1.0
 stats=[]
 for s in ep['scenes']:
  i=round(s['fromSec']*16000);k=round(s['seconds']*16000)+i
  lt=min(len(x),k,len(y));x1=x[i:lt];y1=y[i:lt]
  if not np.any(y1):
   assert np.max(abs(x1))<.001
   continue
  match=float((x1*y1).sum()/np.sqrt((x1*x1).sum()*(y1*y1).sum()))
  stats.append(match)
 assert min(stats)>.957,(stem,stats)
 r={'spoken':True,'id':stem,'size':final.stat().st_size,'origSize':origsize,'hash':sha(final),'original':sha(base),'seconds':ep['seconds'],'frames':num,'correlation':min(stats)}
 report.write_text(json.dumps(r));mid.unlink()
 print(stem,r['size'],r['origSize'],round(r['correlation'],5),flush=True)
 return r
if __name__=='__main__':
 selected=[t for t in episodes()if t['id'] in sys.argv or 'all'in sys.argv]
 with get_context('fork').Pool(3,maxtasksperchild=5)as p:out=p.map(run,selected,chunksize=1)
 print(len(out),sum(q['size'] for q in out),sum(q['origSize']for q in out),min(q['correlation']for q in out))
 if len(out)==37:(destination/'qa.json').write_text(json.dumps(out))
