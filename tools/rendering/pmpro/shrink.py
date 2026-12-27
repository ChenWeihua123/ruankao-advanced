from animate import *
import av
from av.video.reformatter import VideoReformatter
from fractions import Fraction
import tempfile,os
original=Path('/workspace/ruankao-advanced/web/series')
cache=Path('compact')
def prep(g,defs,folder=cache):
 data=read(track/(g+'.json'));dur=data['length']/F
 before=time.time();stem=g.replace('.','-');orig=original/(stem+'.mp4')
 assert orig.is_file();qs=[]
 for p,crf,aq in defs:
  tmp=folder/(stem+'-'+p+'.tmp.mp4')
  dest=folder/(stem+'-'+p+'.mp4')
  out=av.open(str(tmp),'w')
  stream=out.add_stream('libx264',rate=F)
  cc=stream.codec_context;cc.width=WIDTH;cc.height=HEIGHT;cc.pix_fmt='yuv420p'
  cc.time_base=Fraction(1,F);cc.colorspace=1;cc.color_primaries=1;cc.color_trc=1
  cc.thread_count=1
  cc.options={'preset':'medium','crf':str(crf),'x264-params':f'threads=1:lookahead-threads=1:bframes=0:scenecut=0:aq-mode=2:aq-strength={aq}:deblock=-1,-1:rc-lookahead=15:ref=3'}
  cc.gop_size=2000
  qs.append((tmp,dest,out,stream))
 cv=VideoReformatter();n=0;lastAt=-200;last=None
 seek={u['start']for u in data['units']};lastK=-500
 for f,pic in enumerate(vidframes(data)):
  if (pic is last or pic==last)and f not in seek and f!=data['length']-1 and f-lastAt<24:continue
  frame=av.VideoFrame.from_ndarray(np.frombuffer(pic,dtype=np.uint8).reshape(HEIGHT,WIDTH,3),format='rgb24')
  frame=cv.reformat(frame,format='yuv420p',dst_colorspace='ITU709',src_color_range='JPEG',dst_color_range='MPEG',threads=1)
  frame.pts=f;frame.time_base=Fraction(1,F)
  if f in seek or f-lastK>=F*49:frame.pict_type=av.video.frame.PictureType.I;lastK=f
  n+=1;lastAt=f;last=pic
  for _,_,out,stream in qs:
   for pack in stream.encode(frame):out.mux(pack)
 assert f+1==data['length'] and lastAt==f
 sizes=[]
 for tmp,dest,out,stream in qs:
  for packet in stream.encode():out.mux(packet)
  out.close()
  sp.run(['ffmpeg','-v','error','-y','-i',str(tmp),'-i',str(track/(g+'.wav')),'-i',str(orig),'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-ar','32000','-b:a','48k','-map_metadata','2','-metadata:s:a:0','language=zho','-metadata:s:a:0','handler_name=普通话讲解','-movflags','+faststart',str(dest)],check=True)
  tmp.unlink()
  ss=json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=duration,width,height,codec_name,nb_frames,bit_rate','-of','json',str(dest)]))['streams']
  sizes.append((round(dest.stat().st_size/orig.stat().st_size,3),int(ss[0]['bit_rate'])//1000,int(ss[1]['bit_rate'])//1000,float(ss[0]['duration'])-dur))
  assert int(ss[0]['nb_frames'])==n and all(abs(float(s['duration'])-dur)<.024 for s in ss),(ss,dur)
 print(g,round(dur,2),f+1,n,sizes,round(time.time()-before,1),flush=True)
def course(g):
 if (cache/(g.replace('.','-')+'-web.mp4')).exists():return
 prep(g,[('web',27,.56)])
if __name__=='__main__':
 if 'all' in sys.argv:
  from multiprocessing import get_context
  with get_context('fork').Pool(3,maxtasksperchild=18)as p:
   p.map(course,sorted(groups,key=lambda g:-(track/(g+'.wav')).stat().st_size),chunksize=1)
  print('done',sum(f.stat().st_size for f in cache.glob('*-web.mp4')));sys.exit(0)
 for g in sys.argv[1:]:prep(g,[('m',25,.58),('h',27,.6),('j',28,.55)],cache/'bench')
