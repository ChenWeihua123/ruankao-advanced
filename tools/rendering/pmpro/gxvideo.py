from brvideo import *
root=Path("terms")
video=root/'hq';audio=root/'audio';check=root/'pics'
assert F==12 and FR==4000 and R==48000
from bropt import decode,score
def catalog(n):return list(map(json.loads,sp.check_output(['node','terms/plan.cjs',str(n)]).splitlines()))
def narration(m):
 n=m['n'];track=np.zeros(m['frames']*FR,dtype='<i2')
 if n==23:return track
 p=audio/f'n{n}.wav'
 with wave.open(str(p),'rb')as w:
  assert w.getsampwidth()==2 and w.getframerate()==R and w.getnchannels()==1
  raw=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2')
 o=next(o for o in m['items'] if o['kind']=='talk')
 offset=(o['start']+6)*FR
 assert abs(len(raw)-o['length']*R)<30 and offset+len(raw)<o['stop']*FR
 track[offset:offset+len(raw)]=raw
 return track
def stamp(t):
 v=int(t*1000+.50001);m,ms=divmod(v,1000);v,s=divmod(m,60);h,mi=divmod(v,60)
 return f'{h:02}:{mi:02}:{s:02},{ms:03}'
def srt(o,a):
 return '\ufeff'+'\n'.join(f'{i+1}\n{stamp(x+a)} --> {stamp(y+a)}\n{s}\n' for i,(x,y,s) in enumerate(o['subs']))+'\n'
def cuts(m):
 n=m['n'];name=f'g{n}'
 o=next(o for o in m['items']if o['kind']=='talk')
 (video/(name+'.srt')).write_text(srt(o,.5+o['start']/12))
 if n==23:return
 (root/'web'/(name+'.srt')).write_text(srt(o,0))
 rates=[int(os.environ.get('KB','40'))] if 'export'in sys.argv else [36,40,44]
 src=audio/f'n{n}.wav';lines=[dict(fromTime=a,duration=b-a)for a,b,_ in o['subs']]
 y=decode(src,16000)
 for rate in rates:
  dst=root/('web' if 'export'in sys.argv else 'work')/(name+('' if 'export'in sys.argv else '-'+str(rate))+'.m4a')
  sp.run(['ffmpeg','-loglevel','error','-nostdin','-y','-i',str(src),'-c:a','aac','-b:a',str(rate)+'k','-ar','24000','-ac','1','-metadata:s:a:0','language=zho','-metadata','title=高项英语精读 · '+m['name'],'-movflags','+faststart',str(dst)],check=True)
  s=score(decode(dst,16000),y,lines,16000)
  print('AAC',n,rate,dst.stat().st_size,min(s),sum(s)/len(s),flush=True)
def stills(m,cat):
 n=m['n'];pics={f:ops for f,k,ops in cat}
 for o in m['items']:
  if o['key'] not in ['read','q1','a1','talk','zh','w1','w2','w4','w5','w12','w21']:continue
  for j,k in enumerate(o['t'][:-1]):
   v=sorted(pics)[list(sorted(pics)).index(k)+(14 if o['key']=='talk' else 0)]
   img=canvas(pics[v]);img.save(check/f"{n}-{o['key']}-{j}.png")
def encode(m,catalog):
 t=time.time();n=m['n'];stem=f'g{n}';path=video/(stem+'.tmp.mp4');dest=video/(stem+'.mp4')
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
 meta=audio/f'g{n}.ffmeta'
 lines=[';FFMETADATA1']
 for o in m['items']:
  value=o['name']
  value=re.sub(r'([=#;\\])',r'\\\1',value)
  lines.extend(['[CHAPTER]',f'TIMEBASE=1/{F}',f'START={o["t"][0]}',f'END={o["t"][-1]}','title='+value])
 meta.write_text('\n'.join(lines)+'\n',encoding='utf8')
 samples=narration(m)
 sp.run(['ffmpeg','-v','error','-y','-i',str(path),'-f','s16le','-ar',str(R),'-ac','1','-i','pipe:0','-f','ffmetadata','-i',str(meta),'-map','0:v','-map','1:a','-map_chapters','2','-c:v','copy','-c:a','aac','-ar','32000','-b:a','62k','-metadata','title=高项英语精读 · '+m['lesson']['section']+' '+m['name'],'-metadata','artist=知序 · 软考高级研习室','-metadata','comment=原创双语精读 · '+('同步文字提示与自主阅读'if n==23 else'合成普通话小结、同步字幕与自主阅读'),'-metadata:s:a:0','language=zho','-metadata:s:a:0','handler_name='+('静音板书'if n==23 else'普通话小结'),'-movflags','+faststart',str(dest)],input=samples.tobytes(),check=True)
 clip=json.loads(sp.check_output(['ffprobe','-loglevel','error','-show_streams','-show_chapters','-show_format','-of','json',str(dest)]))
 info=clip['streams'];units=clip['chapters'];assert len(units)==len(m['items']),(len(units),len(m['items']))
 for ch,o in zip(units,m['items']):
  assert abs(float(ch['start_time'])-o['t'][0]/F)<.002 and abs(float(ch['end_time'])-o['t'][-1]/F)<.002 and o['name'] in ch['tags']['title'],ch
 assert int(info[0]['nb_frames'])==count
 assert all(abs(float(x['duration'])-m['seconds'])<.055 for x in info[:2]),(info[0]['duration'],info[1]['duration'],m['seconds'])
 print(n,len(m['items']),count,m['seconds'],m['voice'],dest.stat().st_size,'render',round(time.time()-t,2),flush=True)
 path.unlink()
def chapter(n):
 m=read(root/f'plan/g{n}.json')
 if 'aac'in sys.argv:cuts(m)
 if 'hq'in sys.argv or 'picture'in sys.argv:
  cat=catalog(n)
  if 'picture'in sys.argv:stills(m,cat)
  if 'hq'in sys.argv:encode(m,cat)
if __name__=='__main__':
 from multiprocessing import get_context
 ns=list(map(int,[s for s in sys.argv if s.isdigit()]))
 if 'all'in sys.argv:ns=list(range(1,27))
 if 'rest'in sys.argv:ns=[n for n in range(1,27)if not (video/f'g{n}.mp4').exists()]
 with get_context('fork').Pool(int(os.environ.get('WORKERS','3')),maxtasksperchild=2)as pool:pool.map(chapter,ns,chunksize=1)
