from caseweb import *
import hashlib
from multiprocessing import get_context
from qcodec import tag
location=Path('charts/bench')
def test(n,planlist):
 m=read(store/f'{n}.json')
 src=root/'web'/f'film{n}.mp4'
 with av.open(str(src)) as inp:
  v=inp.streams.video[0];wanted={round(p.pts*v.time_base*F):p.is_keyframe for p in inp.demux(v)if p.pts is not None}
 runs=[]
 for opt in planlist:
  folder=location/str(opt);folder.mkdir(exist_ok=True,parents=True)
  dest=folder/src.name;tmp=dest.with_suffix('.tmp.mp4');js=dest.with_suffix('.json')
  if js.exists():continue
  out=av.open(str(tmp),'w')
  stream=out.add_stream('libx264',rate=F)
  cc=stream.codec_context;cc.width=WIDTH;cc.height=HEIGHT;cc.pix_fmt='yuv420p'
  cc.time_base=Fraction(1,F);cc.colorspace=1;cc.color_primaries=1;cc.color_trc=1
  cc.thread_count=1
  cc.options={'preset':'slow','qp':str(opt),'x264-params':'threads=1:lookahead-threads=1:bframes=0:scenecut=0:aq-mode=0:ipratio=1.0:deblock=-1,-1:rc-lookahead=24:ref=5'}
  cc.gop_size=2000
  runs.append((out,stream,tmp,dest,js,opt))
 if runs:
  cv=VideoReformatter();count=0;lastI=-999;lastAt=-999
  for si,s in enumerate(m['scenes']):
   active=s['kind']=='film'
   stamp=None;duration=s['stop']-s['start']
   for i in range(duration):
    f=s['start']+i;u=i/duration;sub=next((t for a,b,t in m['subs']if a<=f/F<b),'')
    token=(round(12*clip(u*1.27)) if active else min(8,math.floor(8.9*u)),sub)
    if token==stamp and f-lastAt<F*3 and f+1!=m['length']:continue
    if token!=stamp:
     pic=drawcase(m,s,u,sub)
     stamp=token
    frame=av.VideoFrame.from_ndarray(np.asarray(pic),format='rgb24')
    frame=cv.reformat(frame,format='yuv420p',dst_colorspace='ITU709',src_color_range='JPEG',dst_color_range='MPEG',threads=1)
    frame.pts=f;frame.time_base=Fraction(1,F)
    if wanted[f]:frame.pict_type=av.video.frame.PictureType.I
    count+=1;lastAt=f
    for out,stream,*_ in runs:
     for pkg in stream.encode(frame):out.mux(pkg)
  assert lastAt==m['length']-1 and count==len(wanted)
  def summary(f):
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
  ref=summary(src)
  for out,stream,tmp,dest,js,opt in runs:
   for pkg in stream.encode():out.mux(pkg)
   out.close()
   sp.run(['ffmpeg','-v','error','-nostdin','-y','-i',str(tmp),'-i',str(src),'-map','0:v:0','-map','1:a:0','-map_metadata','1','-c','copy','-metadata:s:a:0','language=zho','-metadata:s:a:0','handler_name=普通话讲解','-movflags','+faststart',str(dest)],check=True)
   tmp.unlink()
   assert summary(dest)==ref
   stats=dest.with_suffix('.log')
   sp.run(['ffmpeg','-hide_banner','-nostdin','-threads','1','-i',str(src),'-threads','1','-i',str(dest),'-filter_complex_threads','1','-filter_complex','ssim=stats_file='+str(stats),'-an','-fps_mode','vfr','-f','null','-'],capture_output=True,check=True)
   values=[float(s.split('All:')[1].split(' ')[0]) for s in stats.read_text().splitlines()]
   assert len(values)==count
   size=dest.stat().st_size
   data=dict(n=n,mode=opt,source=tag(src),original=tag(root/src.name),file=src.name,hash=tag(dest),sound=ref[2],size=size,delta=src.stat().st_size-size,count=count,score=round(np.mean(values),6),minimum=min(values))
   write(js,data);print(n,opt,data['delta'],data['score'],data['minimum'],flush=True)
 return [read(location/str(k)/f'film{n}.json')for k in planlist]
if __name__=='__main__':
 opts=list(map(int,sys.argv[1].split(',')));nums=list(map(int,sys.argv[2:]))
 with get_context('fork').Pool(3,maxtasksperchild=6)as pool:out=pool.starmap(test,[(n,opts)for n in nums],chunksize=1)
 for opt in opts:
  sel=[next(t for t in row if t['mode']==opt) for row in out]
  print('total',opt,sum(i['delta']for i in sel),min(i['score']for i in sel),min(i['minimum']for i in sel),flush=True)
