from animate import *
from fgvideo import dashline
from ivaudio import root,audio,video
from fractions import Fraction
from av.video.reformatter import VideoReformatter
import av,json,sys,shutil
check=root/'stills';check.mkdir(exist_ok=True)
palette={key:'#'+c for key,c in zip('xcidlb ramuy'.replace(' ',''),'111a29 1c283c f7f9ff b9c6dd 40516e a6c8ff 101b30 638ed9 233b60 7184a2 304c74'.split())}
def canvas(ops):
 pal=palette
 sc=1
 pic=Image.new('RGB',(1280,720),palette['x'])
 g=ImageDraw.Draw(pic)
 for op in ops:
  if op[0]=='r':
   _,x,y,w,h,c,e,rad,b=op
   if w>=.5 and h>=.5:g.rounded_rectangle(tuple(round(v*sc)for v in(x,y,x+w,y+h)),radius=min(round(w/2),round(h/2),round(rad*sc)),fill=pal[c],outline=pal.get(e),width=round(b*sc))
  elif op[0]=='l':
   _,points,c,b,dash,close=op
   coords=[(round(x*sc),round(y*sc))for x,y in points]
   if close:coords.append(coords[0])
   dashline(g,coords,pal[c],round(b*sc),round(dash*sc))
  elif op[0]=='c':
   _,x,y,r,c,e,b=op
   g.ellipse(tuple(round(v*sc)for v in(x-r,y-r,x+r,y+r)),fill=pal[c],outline=pal.get(e),width=round(b*sc))
  elif op[0]=='t':
   _,x,y,s,z,c,a,b,w=op
   mask=label(s,round(z*sc),int(b==700),int(w*sc))
   u,t=mask.size
   left=int(round(x*sc-{'start':0,'end':1,'middle':.5}[a]*u))
   top=int(round(y*sc-t*.5))
   assert left>=-1 and top>=-1 and left+u<=pic.width+1 and top+t<=pic.height+1,(op,left,top,u,t)
   pic.paste(pal[c],(left,top,left+u,top+t),mask)
  else:raise KeyError(op[0])
 return pic
def catalog(n):return list(map(json.loads,sp.check_output(['node','ivvid.cjs',str(n)]).splitlines()))
def frames(m,cat):
 assert set(o['t'][0]for o in m['items'])<={s for s,k,ops in cat if k}
 for s,k,ops in cat:yield s,canvas(ops),k
def stills(m,cat):
 n=m['n'];a={f:ops for f,k,ops in cat}
 for j,o in enumerate(m['items']):
  points=[*o['t'][:-1],o['t'][-1]-1]
  if o['length']:points.append(o['t'][0]+6)
  for i,fr in enumerate(points):
   ops=a[fr];pic=canvas(ops)
   if 'save' in sys.argv or (j<4 or j==len(m['items'])-1 or max(len(o[3])for o in ops if o[0]=='t')>41):
    pic.resize((960,540),Image.Resampling.LANCZOS).save(check/f'{n}-{j}-{i}.png')
 print('checked',n,len(cat),flush=True)
def narration(m):
 n=m['n'];p=audio/f'p{n}.wav'
 with wave.open(str(p),'rb')as w:
  assert w.getsampwidth()==2 and w.getframerate()==R and w.getnchannels()==1
  speech=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2')
 audioTrack=np.zeros(m['frames']*FR,dtype='<i2')
 for o in m['items']:
  if not o['length']:continue
  x=round(o['v']*R);size=round(o['length']*R);a=(o['t'][0]+6)*FR
  seg=speech[x:x+size]
  assert a+size<o['t'][1]*FR and len(seg)==size and np.max(abs(seg))>3000
  audioTrack[a:a+size]=seg
 return audioTrack
def encode(m,catalog):
 t=time.time();n=m['n'];stem=f'p{n}';path=video/(stem+'.tmp.mp4');dest=video/(stem+'.mp4')
 out=av.open(str(path),'w')
 stream=out.add_stream('libx264',rate=F)
 cc=stream.codec_context;cc.width=1280;cc.height=720;cc.pix_fmt='yuv420p'
 cc.time_base=Fraction(1,F);cc.colorspace=1;cc.color_primaries=1;cc.color_trc=1
 cc.thread_count=1
 cc.options={'preset':'medium','crf':'22','x264-params':'threads=1:lookahead-threads=1:bframes=0:scenecut=0:aq-mode=2:aq-strength=0.39:deblock=-1,-1:rc-lookahead=16:ref=4'}
 cc.gop_size=980
 cv=VideoReformatter();count=0;last=-1
 for i,pic,k in frames(m,catalog):
  frame=av.VideoFrame.from_ndarray(np.asarray(pic),format='rgb24')
  frame=cv.reformat(frame,format='yuv420p',dst_colorspace='ITU709',src_color_range='JPEG',dst_color_range='MPEG',threads=1)
  frame.pts=i;frame.time_base=Fraction(1,F)
  if k:frame.pict_type=av.video.frame.PictureType.I
  count+=1;assert last<i<=last+12;last=i
  for packet in stream.encode(frame):out.mux(packet)
 for packet in stream.encode():out.mux(packet)
 out.close()
 assert last==m['frames']-1
 meta=audio/f'p{n}.ffmeta'
 lines=[';FFMETADATA1']
 for o in m['items']:
  value=o['name'] + ('    ·    教材第 '+str(m['lesson']['lines'][o['row']]['p'])+' 页'if o.get('row')is not None else '')
  value=re.sub(r'([=#;\\])',r'\\\1',value)
  lines.extend(['[CHAPTER]',f'TIMEBASE=1/{F}',f'START={o["t"][0]}',f'END={o["t"][-1]}','title='+value])
 meta.write_text('\n'.join(lines)+'\n',encoding='utf8')
 samples=narration(m)
 sp.run(['ffmpeg','-v','error','-y','-i',str(path),'-f','s16le','-ar',str(R),'-ac','1','-i','pipe:0','-f','ffmetadata','-i',str(meta),'-map','0:v','-map','1:a','-map_chapters','2','-c:v','copy','-c:a','aac','-ar','32000','-b:a','62k','-metadata','title=高项过程拆解 · '+m['lesson']['section']+' '+m['name'],'-metadata','artist=知序 · 软考高级研习室','-metadata','comment=原创导读与练习 · 合成普通话提示、同步字幕与自主阅读','-metadata:s:a:0','language=zho','-metadata:s:a:0','handler_name=普通话提示','-movflags','+faststart',str(dest)],input=samples.tobytes(),check=True)
 clip=json.loads(sp.check_output(['ffprobe','-loglevel','error','-show_streams','-show_chapters','-show_format','-of','json',str(dest)]))
 info=clip['streams'];units=clip['chapters'];assert len(units)==len(m['items']),(len(units),len(m['items']))
 for ch,o in zip(units,m['items']):
  assert abs(float(ch['start_time'])-o['t'][0]/F)<.002 and abs(float(ch['end_time'])-o['t'][-1]/F)<.002 and o['name'] in ch['tags']['title'],ch
 assert int(info[0]['nb_frames'])==count
 assert all(abs(float(x['duration'])-m['seconds'])<.055 for x in info[:2]),(info[0]['duration'],info[1]['duration'],m['seconds'])
 print(n,len(m['items']),count,m['seconds'],m['voice'],dest.stat().st_size,'render',round(time.time()-t,2),flush=True)
 path.unlink()
def chapter(n):
 cat=catalog(n);m=read(audio/f'p{n}.json')
 if 'picture'in sys.argv:stills(m,cat)
 if 'hq'in sys.argv:encode(m,cat)
if __name__=='__main__':
 from multiprocessing import get_context
 ns=list(map(int,[s for s in sys.argv if s.isdigit()]))
 if 'all'in sys.argv:ns=list(range(1,50))
 with get_context('fork').Pool(int(os.environ.get('WORKERS','3')),maxtasksperchild=2)as pool:pool.map(chapter,ns,chunksize=1)
