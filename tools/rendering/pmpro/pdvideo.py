"""88 applied project vignettes. Reading, live chart, answer, critique."""
from animate import *
import animate as art
from pdproc import items,root,work,tasks,match
from fractions import Fraction
from av.video.reformatter import VideoReformatter
import av
pout=root/'proof'
for f in (pout,root/'hq',root/'web'):f.mkdir(exist_ok=True)
diagrams=read(root/'charts.json')
scripts=read(root/'voice.json')
def ix(t):return t['n']-7 if t['n']<18 else int(t['d'])+10
sections={n:[o for o in match if ix(o)==n] for n in range(1,19)}
spec={o['id']:o for o in match}
def title(n):
 g=sections[n][0]
 return titles[g['n']] if n<=10 else g['title']
def nice(s):return s.replace('【','').replace('】','')
def target(g):return g['title'] if g['n']!=18 else g['key']
def ref(g):
 return '表 '+g['table']+'    ·    第 '+str(g['tablePage'])+' 页' if g['n']<18 else '表 18-'+str([1,2,4,5,6,7,8,9][int(g['d'])-1])+'    ·    第 '+str(g['end']if g['d']=='6' or g['d']=='8' and g['index']>=3 else g['page'])+' 页'
def plan(n):
 rows=[];subs=[];samples=[];ve=[];t=0
 for i,g in enumerate(sections[n],1):
  num=g['num'];c=g['id'];q=tasks[c]
  t0=t;labels=[];spoken=items(num);clips=[];blocks=[]
  wait=math.ceil(1.1+len(q[2])/5.35)
  reveal=t+wait*F
  assert spoken,(n,c)
  blocks.append(np.zeros(round((wait+.51)*R)))
  for j,(v,txt,ss,tag,loc)in enumerate(spoken):
   if j:blocks.append(np.zeros(round(.218*R)))
   at=t0/F+sum(map(len,blocks))/R
   for start,stop,label in ss:
    assert stop-start>=.48 and start>-.001,(tag,ss)
    labels.append([round(start+at,3),round(stop+at,3),label])
   assert ''.join(l[2]for l in ss)==txt
   clips.append(dict(k=tag,fromTime=round(at,4),duration=round(len(v)/R,4),label=txt,wavtrim=round(loc,4)))
   blocks.append(v)
  k=sum(map(len,blocks))
  show=max(round((7.4 if c not in ['P18','P16','G31']else 10)*F),math.ceil(k/FR-wait*F+F*1.07))
  review=reveal+show
  steps=[]
  for j,r in enumerate(q[3:6]):
   if not j:steps.append(review)
   else:steps.append(steps[-1]+round(F*max(5.5,.55+len(nice(q[2+j]))/6.1)))
  critique=steps[-1]+round(F*max(5.5,1.3+len(nice(q[5]))/6.1))
  t=critique+round(F*max(8,1.6+len(q[6])/5.65))
  blocks.append(np.zeros((t-t0)*FR-k))
  samples+=blocks;subs+=labels;ve+=clips
  assert labels and labels[0][0]>(reveal/F+.35)and labels[-1][1]<(review/F-1.04)
  rows.append(dict(code=c,i=i,num=num,start=t0,reveal=reveal,steps=steps,review=review,critique=critique,stop=t,caption=labels))
 assert len(rows)==len(sections[n]) and len(rows)
 meta=dict(n=n,title=title(n),length=t,seconds=round(t/F,4),parts=ve,items=rows,subs=subs)
 x=np.concatenate(samples)
 assert len(x)==t*FR and np.max(abs(x))<.933
 with wave.open(str(work/f'd{n}.wav'),'wb')as w:
  w.setparams((1,2,R,len(x),'NONE','not compressed'))
  w.writeframes(np.round(x*32767).astype('<i2').tobytes())
 write(work/f'd{n}.json',meta)
 (work/f'd{n}.srt').write_text(srtstr(subs),encoding='utf-8-sig')
 return meta


INKX='#101B2F'; STEEL='#1A2942'; FAINT='#293C5B'; HI='#98C1FF'; CARE='#B1C8EA'; EDG='#304969'
def bar(a,b,y,p):
 stroke([(a,y),(b,y)],FAINT,5)
 at=round(a+(b-a)*clip(p))
 if at>a:stroke([(a,y),(at,y)],BLUE,5)
 circle(at,y,5,HI)
@lru_cache(12)
def stage(c):
 g=spec[c];n=ix(g);ids=sections[n]
 begin(Image.new('RGB',(WIDTH,HEIGHT),INKX))
 logo(74,46,[BLUE,HI,FG])
 tx(111,46,'知序',26,FG,80,'l')
 stroke([(193,33),(193,59)],EDGE,2)
 tx(216,46,'案例联训',25,SUB,180,'l')
 tx(382,46,('第 '+str(g['n'])+' 章  'if n<=10 else '第 18 章  ')+title(n),25,FG,610,'l')
 tx(1226,46,c+'    /    '+f'{ids.index(g)+1:02d}  ·  {len(ids):02d}',24,CARE,224,'r')
 stroke([(54,87),(1226,87)],EDG,2)
 stroke([(54,590),(1226,590)],EDG,2)
 return art.im.copy()
def heading(c,label,show=True):
 g=spec[c];q=tasks[c]
 box(55,118,145,48,DEEP,None,9,2)
 tx(128,142,label,24,HI,132)
 tx(228,142,q[1],31,FG,615,'l')
 tx(1224,142,ref(g)if show else '三院转诊平台    ·    模拟情境',23,CARE,365,'r',0)
def cols(n):return ['核对依据','分析与行动','结果与记录']if n<=10 else ['查证据','下判断','验证与改进']
@lru_cache(42)
def core(c,flag):
 g=spec[c];n=ix(g);q=tasks[c]
 begin(stage(c).copy())
 if flag==0:
  heading(c,'读题',False)
  para(55,322,q[2],42,1170,243,FG,1,1.49,'l',33)
  ico('timer',72,526,33,HI)
  tx(108,526,'暂停作答',25,CARE,186,'l')
  tx(640,652,'写清依据、处理步骤与结果' if n<=10 else '查什么证据，怎样判断，下一步如何验证？',30,CARE,1130,'m',0)
 elif flag==1:
  heading(c,'图解')
  tx(56,219,target(g),39,FG,1166,'l')
 elif flag==5:
  heading(c,'易错点')
  tx(55,226,target(g),38,FG,1166,'l')
  para(55,379,q[6],37,1166,207,SUB,0,1.5,'l',31)
  tx(55,531,'回顾  '+g['section']+'     '+('输入、工具与技术、输出' if n<=10 else '执行效果检查'),25,HI,848,'l')
  tx(55,650,'关联练习     '+q[-1].replace(' ','    ·    '),25,CARE,416,'l',0)
 else:
  tx(55,135,'参考作答',24,HI,157,'l')
  tx(238,135,target(g),33,FG,976,'l')
  for z in range(3):
   y=242+z*133
   if z>flag-2:
    stroke([(55,y),(1226,y)],FAINT,2)
    continue
   s=nice(q[3+z])
   circle(80,y,21,HI)
   tx(80,y,str(1+z),25,INKX,34)
   para(124,y,s,31,1095,117,FG,0,1.36,'l',26)
   if z<2:stroke([(55,y+66),(1226,y+66)],EDG,1)
  y=650
  tx(56,y,cols(n)[flag-2],25,CARE,191,'l',0)
  stroke([(250,y-17),(250,y+17)],EDG,2)
  ans=re.search('【(.+?)】',q[flag+1]).group(1)
  tx(285,y,ans,30,HI,740,'l')
  tx(1226,y,f'{flag-1:02d}   /   03',23,CARE,155,'r')
 return art.im.copy()
@lru_cache(14)
def fixed(c):
 mode,a,b,d,e,j,k=diagrams[c]
 begin(core(c,1).copy())
 if mode in ('line','time'):
  stroke([(237,348),(1043,348)],EDG,3)
 if mode=='bars':
  for h,lab in enumerate((a,d,j)):
   y=312+100*h
   tx(55,y,lab,28,CARE,248,'l')
   box(332,y-12,664,24,FAINT,None,7,1)
 if mode=='gant':
  for p in range(10):
   x=253+102*p
   tx(x,295,str(p),23,CARE,53)
   stroke([(x,321),(x,539)],FAINT,1)
  for i,s in enumerate([a,d,j]):tx(55,359+72*i,s,29,CARE,185,'l')
 if mode=='path':
  tx(55,332,'SF',37,HI,125,'l')
  tx(55,468,'FS ＋ 2 天',31,HI,204,'l')
 if mode=='clock':
  stroke([(101,435),(1179,435)],FAINT,4)
 return art.im.copy()
def graph(c,f,count):
 mode,*data=diagrams[c]
 n=spec[c]['n']
 v=data[::2];u=data[1::2]
 prop=clip(f/count)
 begin(fixed(c).copy())
 if mode in ('line','time','pair'):
  p=choose(tuple(a+'~'+b for a,b in zip(v,u)),n)
  for h,(label,answer) in enumerate(zip(v,u)):
   at=[0,.267,.534][h]
   if prop<at:continue
   x=236+403*h
   if mode!='pair':
    if h:wire([(x-346,348),(x-58,348)],1,FAINT,BLUE)
    circle(x,348,52,STEEL,EDG,2)
    if mode=='time':
     tx(x,348,str(h+1).zfill(2),35,HI,84)
    else:ico(p[h],x,348,47,HI)
    tx(x,455,label,30,CARE,366)
    tx(x,521,answer,35,FG,378)
    if h<2 and prop<at+.267:wire([(x+59,348),(x+344,348)],clip((prop-at)/.248),FAINT,BLUE)
   else:
    x0=56 if h==0 else 655
    if h<2:
     box(x0,277,570,143,STEEL,EDG,12,2)
     ico(p[h],x0+56,349,45,HI)
     tx(x0+112,317,label,27,CARE,418,'l')
     tx(x0+112,374,answer,35,FG,427,'l')
    else:
     stroke([(56,457),(1225,457)],EDG,2)
     ico('scan',79,515,40,HI)
     tx(128,515,label,29,HI,399,'l')
     tx(568,515,answer,35,FG,656,'l')
 elif mode=='bars':
  vals=[float(re.findall('[0-9.]+',q)[0])for q in u]
  for h,k in enumerate(vals):
   at=.223*h
   if prop<at:continue
   y=312+100*h
   size=int(ease((prop-at)/.269)*664*k/max(vals))
   if size>=1:box(332,y-12,size,24,[SKY,BLUE,HI][h],None,min(7,size//2),1)
   if prop>=at+.087:tx(1225,y,u[h],31,FG,208,'r')
 elif mode=='gant':
  p=ease((prop-.44)/.23)
  for h,(x,w,txt)in enumerate([(0,4,'4 天'),(round(408*p),3,'3 天'),(408+round(306*p),2,'2 天')]):
   y=359+72*h
   a=253+x
   box(a,y-25,102*w,50,[SKY,'#295DB4','#4C6691'][h],None,7)
   tx(a+51*w,y,txt,27,FG,155)
  tx(55,294,'仅看逻辑'if prop<.44 else'同一人串行',24,HI,176,'l')
  if prop<.43:tx(1018,359,'合计 6 天',27,HI,182)
  elif prop>.68:tx(1018,359,'合计 9 天',27,HI,182)
 elif mode=='path':
  for h,(p,q,wait) in enumerate([('新系统开始','旧系统才能结束',0),('布线完成','检测才能开始',.39)]):
   y=332+136*h
   if prop<wait:continue
   box(273,y-47,305,94,STEEL,EDG,11)
   tx(426,y,p,30,FG,264)
   wire([(594,y),(884,y)],clip((prop-wait)/.252),FAINT,BLUE)
   if prop>=wait+.24:
    box(904,y-47,322,94,STEEL,EDG,11)
    tx(1065,y,q,29,FG,294)
    tx(737,y-32,'时间下限'if not h else'滞后两天',24,HI,208)
 elif mode=='clock':
  for j,(a,b,txt)in enumerate([(0,2,'2 分'),(2,20,'18 分'),(20,25,'5 分'),(25,40,'15 分')]):
   x=101+round(a*26.95);w=round((b-a)*26.95);p=clip(prop*1.45*40-a)/(b-a)
   wid=round(clip((prop*1.45*40-a)/(b-a))*w)
   if wid:box(x,415,max(1,wid-2),40,[BLUE,SKY,BLUE,FAINT][j],None,4,1)
   if wid>=.97*w:tx(x+w/2,435,txt,22,FG,max(48,w-10))
  for j,(t,label)in enumerate(zip([0,2,20,25,40],['越界','发通知','作决定','开始行动','恢复'])):
   x=101+round(t*26.95)
   if j>0 and prop*1.45*40<t:continue
   y=328 if j in [0,2,4] else 487
   tx(x,y,label,26,FG,153)
   tx(x,y+42,f'09:{t:02d}',27,HI,148)
   stroke([(x,y+64 if y<435 else y-21),(x,410 if y<435 else 461)],CARE,2)
 return art.im.copy()

def board(n,j,u,f,cap=''):
 c=u['code'];m,reveal,review,critique,stop=[u[k]for k in('start','reveal','review','critique','stop')]
 if f<reveal:
  begin(core(c,0).copy())
  bar(261,1227,528,(f-m)/(reveal-m))
 elif f<review:
  graph(c,f-reveal,review-reveal)
  if cap:
   assert len(cap)<=28,(c,cap)
   tx(640,653,cap,35,FG,1160,'m',0)
  elif f-u['caption'][-1][1]*F>3 and review-u['caption'][-1][1]*F>F*2.75:
   tx(640,654,'回到题目，试着写出三个得分点',28,CARE,1055,'m',0)
 elif f<critique:
  begin(core(c,1+sum(k<=f for k in u['steps'])).copy())
 else:
  begin(core(c,5).copy())
  bar(544,1223,651,(f-critique)/(stop-critique))
 return art.im.copy()
def frames(m,hq):
 n=m['n']
 for j,u in enumerate(m['items'],1):
  fi,a,r,b,last=[u[k]for k in ('start','reveal','review','critique','stop')]
  pts=set(range(fi,a,(3 if hq else 8)))|{fi,a,b,r,last-1}|set(u['steps'])
  pts|=set(range(a,r,1 if hq else 5))
  pts|=set(range(r,b,22))
  pts|=set(range(b,last,6 if hq else 14))
  pts|={int(math.ceil(t*F-1e-7))for tup in u['caption']for t in tup[:2]if t*F<r}
  for f in sorted(pts):
   assert fi<=f<last
   cap=next((s for x,y,s in u['caption'] if x-1e-9<=f/F<y-1e-9),'')
   yield f,board(n,j,u,f,cap),f==fi
def picture(m):
 n=m['n']
 for j,u in enumerate(m['items'],1):
  for suffix,f,cap in [('q',u['start']+15,''),('a',u['review']-2,max([x[2]for x in u['caption']]or[''],key=len)),('b',u['steps'][-1]+1,''),('c',u['critique']+11,'')]:
   im=board(n,j,u,f,cap)
   im.resize((832,468),Image.Resampling.LANCZOS).save(pout/(u['code']+suffix+'.png'))
def video(n,hq=False,size=960,crf=32,rate=26.5):
 m=plan(n);stem=f'd{n}';folder=root/('hq'if hq else 'web')
 tmp=folder/(stem+'.tmp.mp4');dest=folder/(stem+'.mp4')
 out=av.open(str(tmp),'w')
 stream=out.add_stream('libx264',rate=F)
 cc=stream.codec_context;cc.width=size;cc.height=size*9//16;cc.pix_fmt='yuv420p'
 cc.time_base=Fraction(1,F);cc.colorspace=1;cc.color_primaries=1;cc.color_trc=1
 cc.thread_count=1
 cc.options={'preset':'slow','crf':str(crf),'x264-params':'threads=1:lookahead-threads=1:bframes=0:scenecut=0:aq-mode=2:aq-strength=0.42:deblock=-1,-1:rc-lookahead=16:ref=4'}
 if not hq:
  cc.options={'preset':'medium','qp':str(crf),'x264-params':'threads=1:lookahead-threads=1:bframes=0:scenecut=0:aq-mode=0:ipratio=1.0:deblock=-1,-1:ref=4'}
 cc.gop_size=2300
 cv=VideoReformatter();count=0;last=-1;lastKey=-10000
 for i,pic,k in frames(m,hq):
  if size!=1280:pic=pic.resize((size,size*9//16),Image.Resampling.LANCZOS)
  frame=av.VideoFrame.from_ndarray(np.asarray(pic),format='rgb24')
  frame=cv.reformat(frame,format='yuv420p',dst_colorspace='ITU709',src_color_range='JPEG',dst_color_range='MPEG',threads=1)
  frame.pts=i;frame.time_base=Fraction(1,F)
  if k and (hq or i-lastKey>F*41):frame.pict_type=av.video.frame.PictureType.I;lastKey=i
  count+=1
  assert last<i<=last+24;last=i
  for packet in stream.encode(frame):out.mux(packet)
 for packet in stream.encode():out.mux(packet)
 out.close()
 assert last==m['length']-1
 sp.run(['ffmpeg','-nostdin','-v','error','-y','-i',str(tmp),'-i',str(work/(stem+'.wav')),'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-ar','32000'if hq else '24000','-b:a',str(rate)+'k','-metadata','title=高项案例联训 · '+m['title'],'-metadata','artist=知序 · 软考高级研习室','-metadata','comment=原创练习 · 普通话合成讲解 · 请在揭晓前作答','-metadata:s:a:0','language=zho','-metadata:s:a:0','handler_name=普通话讲解','-movflags','+faststart',str(dest)],check=True)
 k=len(m['items']);a=round(sum(s['duration']for s in m['parts']),2);b=dest.stat().st_size;d=tmp.stat().st_size
 print(n,'offline'if hq else 'web',count,m['seconds'],a,k,d,b,round(d/k),round(b/k),'x88',round(b*88/k/1e6,2),flush=True)
 tmp.unlink()
def episode(n):
 if 'probe'in sys.argv:return picture(plan(n))
 if 'audio'in sys.argv:return plan(n)['seconds']
 if 'web' in sys.argv:video(n,False,int(os.environ.get('WIDTHX',960)),int(os.environ.get('QPX',31)),float(os.environ.get('AACX',27)))
 if 'hq' in sys.argv:video(n,True,1280,23,64)
if __name__=='__main__':
 from multiprocessing import get_context
 gs=list(map(int,[s for s in sys.argv if s.isdigit()]))
 with get_context('fork').Pool(3,maxtasksperchild=4)as pool:pool.map(episode,gs,chunksize=1)
