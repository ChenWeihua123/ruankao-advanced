from animate import *
import av,os,hashlib
from av.video.reformatter import VideoReformatter
from fractions import Fraction
from concurrent.futures import ThreadPoolExecutor
dir=Path('exercise/quality');dir.mkdir(exist_ok=True)
old=Path('compact');base=Path('/workspace/ruankao-advanced/web/series')
def tag(f):return hashlib.sha256(f.read_bytes()).hexdigest()
def prep(g,settings,rerun=False):
 original=g.replace('.','-');src=old/(original+'-web.mp4')
 data=read(track/(g+'.json'))
 defs=[]
 for key,q in settings.items():
  final=dir/(key+'/'+original+'.mp4')
  final.parent.mkdir(exist_ok=True,parents=True)
  if final.exists() and not rerun:continue
  initial=final.with_suffix('.tmp.mp4')
  out=av.open(str(initial),'w')
  stream=out.add_stream('libx264',rate=F)
  cc=stream.codec_context;cc.width=WIDTH;cc.height=HEIGHT;cc.pix_fmt='yuv420p'
  cc.time_base=Fraction(1,F);cc.colorspace=1;cc.color_primaries=1;cc.color_trc=1
  cc.thread_count=1
  params='threads=1:lookahead-threads=1:bframes=0:scenecut=0:deblock=-1,-1:rc-lookahead=24:ref=5'
  if 'q'in key:
   cc.options={'preset':'medium','qp':str(q),'x264-params':params+':aq-mode=0:ipratio=1.0'}
  else:cc.options={'preset':'slow','crf':str(q),'x264-params':params+':aq-mode=2:aq-strength=0.50'}
  cc.gop_size=2000
  defs.append((key,initial,final,out,stream))
 if not defs:return
 cv=VideoReformatter()
 with av.open(str(src)) as inp:
  v=inp.streams.video[0];allframes={round(p.pts*v.time_base*F):p.is_keyframe for p in inp.demux(v)if p.pts is not None}
 assert len(allframes) and max(allframes)==data['length']-1
 for f,pic in enumerate(vidframes(data)):
  if f not in allframes:continue
  frame=av.VideoFrame.from_ndarray(np.frombuffer(pic,dtype=np.uint8).reshape(HEIGHT,WIDTH,3),format='rgb24')
  frame=cv.reformat(frame,format='yuv420p',dst_colorspace='ITU709',src_color_range='JPEG',dst_color_range='MPEG',threads=1)
  frame.pts=f;frame.time_base=Fraction(1,F)
  if allframes[f]:frame.pict_type=av.video.frame.PictureType.I
  for _,_,_,out,stream in defs:
   for pkt in stream.encode(frame):out.mux(pkt)
 for key,initial,final,out,stream in defs:
  for pkt in stream.encode():out.mux(pkt)
  out.close()
  sp.run(['ffmpeg','-v','error','-nostdin','-y','-i',str(initial),'-i',str(src),'-map','0:v:0','-map','1:a:0','-map_metadata','1','-c','copy','-metadata:s:a:0','language=zho','-metadata:s:a:0','handler_name=普通话讲解','-movflags','+faststart',str(final)],check=True)
  initial.unlink()
 print(original,len(allframes),src.stat().st_size,[(k,f.stat().st_size,round(1-f.stat().st_size/src.stat().st_size,3))for k,t,f,o,s in defs],flush=True)
def comp(g,kind):
 original=g.replace('.','-');src=old/(original+'-web.mp4');dest=dir/kind/(original+'.mp4')
 def scan(f):
  with av.open(str(f)) as inp:
   v,a=inp.streams
   assert v.codec_context.name=='h264' and a.codec_context.name=='aac' and v.codec_context.width==1280 and v.codec_context.height==720
   assert v.start_time==0 and a.start_time==0
   assert a.metadata['language']=='zho'
   vs=[];hs=hashlib.sha256();aud=[]
   for p in inp.demux():
    if p.pts is None:continue
    if p.stream==v:vs.append((p.pts*v.time_base,p.is_keyframe))
    else:hs.update(bytes(p));aud.append(p.pts*a.time_base)
   return [vs,aud,hs.hexdigest(),v.duration*v.time_base,a.duration*a.time_base]
 srcdata=scan(src);outdata=scan(dest)
 assert srcdata==outdata,g
 stats=dest.with_suffix('.log')
 result=sp.run(['ffmpeg','-hide_banner','-nostdin','-threads','1','-i',str(src),'-threads','1','-i',str(dest),'-filter_complex_threads','1','-filter_complex','ssim=stats_file='+str(stats),'-an','-fps_mode','vfr','-f','null','-'],capture_output=True,check=True)
 values=[float(s.split('All:')[1].split(' ')[0]) for s in stats.read_text().splitlines()]
 assert len(srcdata[0])==len(values)
 rec=dict(g=g,mode=kind,web=tag(src),hash=tag(dest),original=tag(base/dest.name),sound=srcdata[2],size=dest.stat().st_size,delta=src.stat().st_size-dest.stat().st_size,n=len(values),score=round(np.mean(values),6),minimum=min(values))
 write(dest.with_suffix('.json'),rec)
 print(g,kind,rec['delta'],rec['score'],rec['minimum'],flush=True)
 return rec
def study(g):
 cfg={'q27':27,'q28':28,'c28':28,'c30':30,'q29':29}
 prep(g,cfg)
 for key in cfg:comp(g,key)
if __name__=='__main__':
 if 'test'in sys.argv:
  from multiprocessing import get_context
  ids=['1.1','7.3','8.4','10.7','15.11','18.6','21.2','22.2']
  with get_context('fork').Pool(2,maxtasksperchild=3)as pp:pp.map(study,ids,chunksize=1)

def basic(g):
 prep(g,{'q27':27})
 f=dir/'q27'/(g.replace('.','-')+'.json')
 return read(f) if f.is_file() else comp(g,'q27')
if __name__=='__main__'and'all'in sys.argv:
 from multiprocessing import get_context
 gs=sorted(groups,key=lambda g:-(old/(g.replace('.','-')+'-web.mp4')).stat().st_size)
 with get_context('fork').Pool(3,maxtasksperchild=10)as pool:rs=pool.map(basic,gs,chunksize=1)
 assert len(rs)==147
 write(dir/'selection.json',rs)
 print('summary',len(rs),sum(r['n']for r in rs),sum(r['delta']for r in rs),min(r['minimum']for r in rs),flush=True)
