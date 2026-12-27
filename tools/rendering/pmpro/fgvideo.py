"""Original motion diagrams, questions and feedback, with timed voice and MP4 chapters."""
from animate import *
import animate as art
from fractions import Fraction
from av.video.reformatter import VideoReformatter
from fgaudio import root,audio,video,clean,read,plan,given
import av,json,sys
D='#101B2F';P='#1a2942';CA='#b6c7e2';HI='#a4c8ff';LINE='#344966'
SLIDE=['看图','读法','作答','核对','易错点']
CHECK=root/'stills'
CHECK.mkdir(exist_ok=True)
def catalog(n):
 rows=sp.check_output(['node','fgvid.cjs',str(n)]).splitlines()
 return {k:(col,ix,ops)for k,col,ix,ops in map(json.loads,rows)}
def title(row):
 k=row['key'];return ('图' if k[0]=='f' else '表')+' '+k[1:]
def pgs(row):
 a=row['p'];b=row['end']
 return '第 '+str(a)+('–'+str(b)if b>a else '')+' 页'
def ask(s):
 return re.search(r'【(.+?)】',s).group(1)
def dashline(g,pt,color,b,dash):
 if not dash:
  g.line(pt,fill=color,width=b,joint='curve')
  return
 left=dash;pen=True
 for (x,y),(xx,yy)in zip(pt,pt[1:]):
  v=xx-x;u=yy-y;l=math.hypot(v,u)
  if l<1.e-3:continue
  a=0
  while a<l-1.e-3:
   s=min(l-a,left)
   if pen:g.line([(x+a*v/l,y+a*u/l),(x+(a+s)*v/l,y+(a+s)*u/l)],fill=color,width=b)
   a+=s;left-=s
   if left<1.e-3:pen=not pen;left=dash
def plot(pal,ops,width=1152):
 sc=2
 pic=Image.new('RGB',(1152*sc,360*sc),D)
 g=ImageDraw.Draw(pic)
 for op in ops:
  if op[0]=='r':
   _,x,y,w,h,c,e,rad,b=op
   g.rounded_rectangle(tuple(round(v*sc)for v in(x,y,x+w,y+h)),radius=round(rad*sc),fill=pal[c],outline=pal.get(e),width=round(b*sc))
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
 return pic.resize((width,width*5//16),Image.Resampling.LANCZOS)
@lru_cache(16000)
def advance(t,sz,b):
 return face(sz,b).getlength(t)
@lru_cache(2200)
def lineset(s,sz,w,b):
 # Keep opening and closing punctuation, dates, numbers and their units together.
 pieces=re.findall(r'(?:GB/T\s*[0-9.]+|[A-Za-z\d]+(?:[.\-][A-Za-z\d]+)*(?:[%％]|\s*万?元|\s*天|\s*个|\s*吨|\s*千米|\s*秒)?|\s+|.)',s)
 tokens=[];prefix=''
 for v in pieces:
  if v in '《（【“「〈(\'':prefix+=v;continue
  if tokens and (v in '，、。？！》）】”」〉；：％%?!)' or not v.strip()):
   tokens[-1]+=v;continue
  tokens.append(prefix+v);prefix=''
 if prefix:tokens[-1]+=prefix
 assert s==''.join(tokens),(s,tokens)
 n=len(tokens);cost=[float('inf')]*n+[0];nxt=[-1]*n
 for i in reversed(range(n)):
  total=0
  for j in range(i,n):
   total+=advance(tokens[j],sz,b)
   if total>w-4:break
   t=tokens[j].rstrip()
   extra=0 if t[-1]in '。？！'else .046 if t[-1]in '，、”）'else .135
   if j+1==n:extra=0
   score=cost[j+1]+.6+((w-total)/w)**2*(.79 if j+1==n else 1.7)+extra
   if j+1==n and i and total<w*.29:score+=.8
   if score<cost[i]:cost[i]=score;nxt[i]=j+1
 i=0;out=[]
 while i<n:
  assert nxt[i]>i,(s,i)
  out.append(''.join(tokens[i:nxt[i]]).strip());i=nxt[i]
 assert all(v and v[0]not in '，。、？！》）】”」〉；：' and v[-1]not in '《（【“「〈' for v in out),out
 return out
def flowtext(x,y,s,sz,w,h,col,b,sp,anchor,lower):
 while True:
  rows=lineset(s,sz,w,b)
  lh=round(sz*sp)
  if (len(rows)-1)*lh+sz<=h:break
  sz-=1;assert sz>=lower,(s,w,h)
 for i,t in enumerate(rows):tx(x,y+(i-(len(rows)-1)/2)*lh,t,sz,col,w,anchor,b)
def headline(m,o,j):
 k,sec,titleText,mode,nodes,note,q,ans,trap=o['row']
 n=m['n']
 begin(Image.new('RGB',(WIDTH,HEIGHT),D))
 logo(77,44,[BLUE,HI,FG]);tx(111,44,'知序',26,FG,80,'l')
 stroke([(193,31),(193,57)],LINE,2)
 tx(216,44,'图表精讲',25,CA,175,'l')
 tx(387,44,'第 '+str(n)+' 章    '+titles[n],25,FG,609,'l')
 tx(1224,44,f"{o['index']+1:02d}    /    {len(m['items']):02d}",24,CA,190,'r')
 stroke([(54,81),(1226,81)],LINE,2)
 box(56,108,146,50,'#213A5D',None,9)
 tx(129,133,title(o),25,HI,127)
 tx(230,133,titleText,35,FG,753,'l')
 tx(1224,133,pgs(o),24,CA,211,'r',0)
 stroke([(54,562),(1226,562)],LINE,2)
 for i,txt in enumerate(SLIDE):
  x=54+148*i
  if i==j:
   circle(x+8,678,6,HI)
   tx(x+29,678,txt,24,HI,110,'l')
  else:
   tx(x+29,678,txt,23,FOG,110,'l',0)
 tx(1224,678,'教材    '+sec,23,CA,256,'r',0)
 if j==0:return
 if j==1:
  flowtext(57,349,note,38,1160,307,FG,0,1.52,'l',30)
  txt='再看一眼图，用自己的话说明它的含义'
 elif j==2:
  if k in given:
   s=given[k]
   for z in range(34,25,-1):
    g=lineset(s,z,1156,0);t=lineset(q,z+4,1156,1)
    h1=z+(len(g)-1)*round(z*1.36);h2=z+4+(len(t)-1)*round((z+4)*1.36)
    if h1+h2+39<=325:break
   assert h1+h2+39<=325,(k,h1,h2,z)
   y=355-(h1+39+h2)/2
   flowtext(57,y+h1/2,s,z,1156,h1+1,CA,0,1.36,'l',26)
   stroke([(57,round(y+h1+19)),(1208,round(y+h1+19))],LINE,2)
   flowtext(57,y+h1+39+h2/2,q,z+4,1156,h2+1,FG,1,1.36,'l',30)
  else:flowtext(57,351,q,42,1160,294,FG,1,1.49,'l',34)
  txt='先暂停，写出判断和依据，再看参考答案'
 elif j==3:
  flowtext(57,347,clean(ans),40,1161,308,FG,1,1.5,'l',33)
  txt='核对关键词    '+ask(ans)
 else:
  flowtext(57,353,trap,40,1160,294,FG,0,1.52,'l',33)
  txt='复述一次最容易混淆的地方'
 ico(['scan','book-open','circle-pause','circle-check-big','lightbulb'][j],75,608,35,HI)
 tx(113,608,txt,28,HI if j==3 else CA,967,'l')
def graphphase(fr):
 return min(40,max(0,round(40*(.051+fr/.82))))
def paint(m,o,op,j,f,still=None,force=None):
 start=o['t'][j];end=o['t'][j+1]
 r=(f-start)/max(1,end-1-start)
 if still is None:headline(m,o,j)
 else:begin(still.copy())
 if j==0:
  palette,ns,ops=op
  anim=ops[ns[graphphase(r)]]
  art.im.paste(plot(palette,anim),(64,181))
  a=(f-start-6)/F
  cap=next((s for x,y,s in o['subs']if x-1e-7<=a<y-1e-7),'')
  if force is not None:cap=force
  if cap:tx(640,608,cap,35,FG,1160,'m',0)
  elif not o['length']:tx(640,608,'读图练习    ·    观察标记和对应关系',27,CA,1124,'m',0)
  elif a>o['length']+.3 and (end-start)/F-o['length']>2.6:tx(640,608,'按图中的顺序或分类复述要点',27,CA,1124,'m',0)
 else:
  if j==2:
   tx(1224,608,str(math.ceil((end-f)/F))+' 秒',26,HI,128,'r')
 w=round(1170*r)
 stroke([(55,708),(1225,708)],LINE,4)
 if w>1:stroke([(55,708),(55+w,708)],BLUE,4)
 return art.im.copy()
def frames(m,catalog):
 for o in m['items']:
  key=o['key'];t=o['t']
  for j,(a,b)in enumerate(zip(t,t[1:])):
   headline(m,o,j)
   still=art.im.copy()
   frames={a,b-1}
   if not j:
    ns=catalog[key][1]
    last=-1
    for f in range(a,b):
     k=ns[graphphase((f-a)/max(1,b-a-1))]
     if k!=last:frames.add(f);last=k
    frames|=set(range(a,b,8))
    frames|={a+6+math.ceil(u*F-1e-7)for sub in o['subs']for u in sub[:2]}
   else:frames|=set(range(a,b,7))
   if j==2:frames|=set(range(b-12,a,-12))
   for f in sorted(frames):
    assert a<=f<b
    yield f,paint(m,o,catalog[key],j,f,still),f==a
def pictures(m,cat):
 for i,o in enumerate(m['items']):
  k=o['key'];cap=max((v[2]for v in o['subs']),key=len,default='')
  for j in range(5):
   pic=paint(m,o,cat[k],j,o['t'][j+1]-4,force=cap)
   if 'save' in sys.argv or k in sys.argv or i==0:
    pic.resize((896,504),Image.Resampling.LANCZOS).save(CHECK/f'{k}.{j}.png')
 print(m['n'],len(m['items']),'checked',flush=True)
def narration(m):
 n=m['n'];p=audio/f'a{n}.wav'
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
 t=time.time();n=m['n'];stem=f'a{n}';path=video/(stem+'.tmp.mp4');dest=video/(stem+'.mp4')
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
 meta=audio/f'a{n}.ffmeta'
 lines=[';FFMETADATA1']
 for o in m['items']:
  value=title(o)+'    '+o['row'][2]+'    ·    '+pgs(o)
  value=re.sub(r'([=#;\\])',r'\\\1',value)
  lines.extend(['[CHAPTER]',f'TIMEBASE=1/{F}',f'START={o["t"][0]}',f'END={o["t"][-1]}','title='+value])
 meta.write_text('\n'.join(lines)+'\n',encoding='utf8')
 samples=narration(m)
 sp.run(['ffmpeg','-v','error','-y','-i',str(path),'-f','s16le','-ar',str(R),'-ac','1','-i','pipe:0','-f','ffmetadata','-i',str(meta),'-map','0:v','-map','1:a','-map_chapters','2','-c:v','copy','-c:a','aac','-ar','32000','-b:a','62k','-metadata','title=高项图表精讲 · 第 '+str(n)+' 章 '+m['name'],'-metadata','artist=知序 · 软考高级研习室','-metadata','comment=原创导读与练习 · 合成普通话提示、同步字幕与自主阅读','-metadata:s:a:0','language=zho','-metadata:s:a:0','handler_name=普通话提示','-movflags','+faststart',str(dest)],input=samples.tobytes(),check=True)
 clip=json.loads(sp.check_output(['ffprobe','-loglevel','error','-show_streams','-show_chapters','-show_format','-of','json',str(dest)]))
 info=clip['streams'];units=clip['chapters'];assert len(units)==len(m['items']),(len(units),len(m['items']))
 for ch,o in zip(units,m['items']):
  assert abs(float(ch['start_time'])-o['t'][0]/F)<.002 and abs(float(ch['end_time'])-o['t'][-1]/F)<.002 and o['row'][2]in ch['tags']['title'],ch
 assert int(info[0]['nb_frames'])==count
 assert all(abs(float(x['duration'])-m['seconds'])<.055 for x in info[:2]),(info[0]['duration'],info[1]['duration'],m['seconds'])
 print(n,len(m['items']),count,m['seconds'],m['voice'],dest.stat().st_size,'render',round(time.time()-t,2),flush=True)
 path.unlink()
def chapter(n):
 cat=catalog(n)
 m=plan(n,True)if 'test'in sys.argv else read(audio/f'a{n}.json')
 assert {o['key']for o in m['items']}==set(cat)
 if 'picture'in sys.argv:pictures(m,cat)
 if 'hq'in sys.argv:
  assert 'test'not in sys.argv
  encode(m,cat)
if __name__=='__main__':
 from multiprocessing import get_context
 ns=list(map(int,[s for s in sys.argv if s.isdigit()]))
 with get_context('fork').Pool(int(os.environ.get('WORKERS','3')),maxtasksperchild=2) as pool:pool.map(chapter,ns,chunksize=1)
