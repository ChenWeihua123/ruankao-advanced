from animate import *
import animate as art
from fractions import Fraction
from av.video.reformatter import VideoReformatter
import av
from pathlib import Path
from collections import Counter
root=Path('solutions')
store=Path('solutions/work');pout=Path('solutions/proof')
for p in [root,store,pout]:p.mkdir(exist_ok=True)
courses=read('caselec.json');drills=read('caseMeta.json')
edits=read('caseEdit.json')
proof='--proof'in sys.argv
def setting(n):
 t=drills['ethics'] if n==25 else chapters[n][-1]
 lab=t.get('title')if n==25 else drills['titles'][n-1]
 return t.get('story'),t['tasks'],lab
def metadata(n,i):
 key=f'{n}.{i+1}'
 a=edits.get(key,[[key,None,None,courses[str(n)][i][3]]])
 parts=[]
 for x in a:
  if type(x)==str:
   name=re.sub(r'[der]+$','',x.lstrip('z'));u=bycode[name]
   g=u['section']
   u=next(u for u in read(track/(g+'.json'))['units']if u['code']==name)
   where=[p for p in u['parts']if p['k']==x]
   assert where,(n,i,x)
   with wave.open(str(track/(g+'.wav')))as fp:
    assert fp.getframerate()==R and fp.getnchannels()==1
    rawdata=np.frombuffer(fp.readframes(fp.getnframes()),dtype=np.int16)/32768
   for z in where:
    at=z['fromTime'];duration=z['duration'];text=z['label']
    subs0=read(track/(g+'.json'))['subs']
    L=round(at*R);H=L+round(duration*R)
    subs=[[max(0,t-at),min(duration,stop-at),line] for t,stop,line in subs0 if t<at+duration-.065 and stop>at+.06]
    assert ''.join(line for a,b,line in subs)==text,(x,subs,text)
    parts.append((rawdata[L:H],text,subs,x))
   continue
  short,l,r,s=x
  k='z98.'+short
  info=read(qa/(k+'.json'))
  filename=pack/(k+'.wav')
  assert filename.stat().st_size>80000 and filename.with_suffix('.dat').stat().st_size>12000
  buf,start=raw(filename,info.get('trim',0) if l is None else l,r)
  stamps=subtitles(s,start,len(buf)/R,info)
  parts.append((buf,s,stamps,k))
 return parts

def plan(n):
 story,tasks,lab=setting(n)
 buf=[];scenes=[];subs=[];frames=0;spoken=[];aq=[]
 def push(m,clip=None):
  nonlocal frames
  k=m['kind'];T=m['duration']
  N=math.ceil(T*F);a=frames;frames+=N
  x=np.zeros(N*FR);scenes.append({**m,'start':a,'stop':frames})
  if clip is not None:
   offset=round(.31*R)
   for y,text,lines,tag in clip:
    pos=a/F+offset/R
    spoken.append([tag,text,pos,len(y)/R])
    x[offset:offset+len(y)]=y
    for s,b,t in lines:subs.append([round(pos+s,3),round(pos+b,3),t])
    offset+=len(y)+round(.335*R)
  buf.append(x)
 push(dict(kind='story',plot=story,duration=max(12,round(len(story)/5.2+.4,2)),q=0))
 for k,(q,ans,r)in enumerate(tasks):
  ask=frames/F
  push(dict(kind='ask',q=k+1,duration=max(7.5,round(len(q)/4.8+1)),plot=q))
  entry=dict(num=k+1,at=round(ask,3),explain=round(frames/F,3),topics=[])
  for j in [2*k,2*k+1]:
   a,b,c,_=courses[str(n)][j]
   parts=metadata(n,j)
   seconds=sum(len(y[0])/R+.335 for y in parts)+.56
   entry['topics'].append([round(frames/F,3),a,b,c])
   push(dict(kind='film',q=k+1,index=j,head=a,fact=b,step=c,duration=max(7.2,seconds)),parts)
  entry['review']=round(frames/F,3)
  push(dict(kind='review',q=k+1,duration=max(10,round(len(ans)/5.55+1)),plot=ans,keywords=r))
  aq.append(entry)
 with wave.open(str(store/(str(n)+'.wav')),'wb')as f:
  f.setframerate(R);f.setnchannels(1);f.setsampwidth(2);f.writeframes(np.round(np.concatenate(buf)*32767).astype('<i2').tobytes())
 assert len(buf)==13 and len(spoken)>=6 and all(0<=a<b and b-a>.34 for a,b,t in subs)
 m=dict(n=n,title=lab,scenes=scenes,subs=subs,speech=spoken,seconds=frames/F,questions=aq,length=frames)
 write(store/(str(n)+'.json'),m)
 (root/f'film{n}.srt').write_text(srtstr(subs),encoding='utf-8-sig')
 return m
def tiny(x,y,t,col=BL,w=124):
 box(x,y-23,w,46,TINT if col==BL else PANEL,HAIR if col==BL else EDGE,7)
 tx(x+w/2,y,t,22,col,w-12)
def top(m,s,day=True):
 n=m['n'];q=s['q']
 begin((light if day else dark).copy())
 fg=TEXT if day else FG;active=BL if day else AZ;sub=DIM if day else SUB
 tx(217,47,('第 '+str(n)+' 章　' if n<25 else '大纲补充　')+titles[n],24,fg,472,'l')
 tx(769,47,'案例讲评',23,sub,138,'l')
 labs=['读题','第 1 问','第 2 问','第 3 问']
 for i,txt in enumerate(labs):
  x=928+i*85
  tx(x,47,txt,22,active if i==q else sub,82,'m',i==q)
  if i==q:stroke([(x-29,88),(x+29,88)],active,5)
def thinking(m,s,level):
 top(m,s);k=s['kind'];q=s['q']
 if k=='story':
  tiny(55,154,'情境材料');tx(208,154,m['title'],36,TEXT,973,'l')
  box(54,208,1172,343,WHITE,HAIR,12)
  para(96,379,s['plot'],33,1080,282,TEXT,0,1.50,'l',24)
  ico('pencil-line',78,606,40,BL)
  tx(116,606,'圈出事件、数字和角色，再按三问作答。需要更多时间时可暂停。',28,DIM,1108,'l',0)
 elif k=='ask':
  tiny(55,155,'独立作答');tx(210,155,m['title'],32,TEXT,991,'l')
  box(54,218,1172,286,WHITE,HAIR)
  tx(154,356,'0'+str(q),67,BL,123)
  stroke([(233,279),(233,440)],HAIR,2)
  para(274,360,s['plot'],37,899,217,TEXT,1,1.55,'l',24)
  tx(58,594,'先写下答案，再听讲评。',31,TEXT,615,'l')
  tx(1222,594,'可以暂停作答',24,DIM,410,'r',0)
 else:
  tiny(55,147,'参考作答');tx(210,147,m['title'],31,TEXT,985,'l')
  box(54,203,1172,303,WHITE,HAIR)
  para(92,355,s['plot'],33,1091,256,TEXT,0,1.50,'l',24)
  tx(60,574,'核对',28,BL,97,'l')
  para(167,574,s['keywords'],26,1052,92,DIM,0,1.48,'l',20)
  tx(1220,648,'听完请复述，并补上遗漏的依据。'if q==3 else'下一步　·　第 '+str(q+1)+' 问',21,DIM,700,'r',0)
 stroke([(54,679),(1226,679)],HAIR,5)
 stroke([(54,679),(54+round(1172*level/8),679)],BL,5)
 return art.im
def defaultChart(n,j,s,w):
 # Two reveals with the sentence currently being solved and a concise answer.
 a,b=s['fact'],s['step']
 marks=choose((a,b),n)
 for i,(x,t)in enumerate([(270,a),(468,b)]):
  reveal=clip(w*4-i*1.63)
  box(56,x-68,1168,148,tone(PANEL,DEEP,reveal),tone(EDGE,SKY,reveal),14,2)
  ico(marks[i],131,x+3,50,tone(FOG,AZ,reveal))
  stroke([(205,x-39),(205,x+51)],tone(EDGE,SKY,reveal),2)
  para(246,x+5,t,34,945,118,tone(FOG,FG,reveal),1,1.52,'l',23)
 if w>.22:
  dmin=clip((w-.22)*6)
  wire([(131,353),(131,399)],dmin,EDGE,AZ,True)
def spanx(t):return max(0,min(1,(t-.09)/.59))
def film(m,s,level,sub):
 top(m,s,False)
 n=m['n'];k=s['index']
 tx(54,143,s['head'],42,FG,1037,'l')
 tx(1223,143,'0'+str(k%2+1)+'　/　02',23,SUB,138,'r',0)
 if not special(n,k,s,level/12):defaultChart(n,k,s,level/12)
 box(0,603,1280,118,COAL,COAL,0,0)
 tx(640,654,sub,35,WHITE,1177)
 return art.im
def drawcase(m,s,t,sub):
 if s['kind']=='film':return film(m,s,round(12*clip(t*1.27)),sub)
 return thinking(m,s,min(8,math.floor(8.9*t)))

def gagbar(rows,t,unit='万元',mx=None):
 mx=mx or max(a for lab,a in rows)
 gap=195/len(rows)
 for i,(lab,a)in enumerate(rows):
  y=round(215+(i+.5)*gap);w=round(675*a/mx);u=ease(t*2-i*.27)
  tx(316,y,lab,27,TINT,232,'r')
  box(351,y-16,675,32,LITE,LITE,6)
  if w*u>5:box(351,y-16,w*u,32,BLUE if i==0 else AZ,BLUE if i==0 else AZ,6)
  tx(1062,y,f'{a:g} '+unit,28,tone(EDGE,FG,u),154,'l')
def cpm(k,t):
 idl=[('A',0,2),('B',2,8),('C',2,6),('D',8,11),('E',6,8)]
 ci={0,1,3}
 if k>=2:
  idl[2:]=[('C',2,9),('D',9,11 if k==5 else 12),('E',9,11)]
  ci={0,2,3}
  if k==5:ci.add(4)
 def dt(d):return 170+84*d
 for d1 in range(13):
  x=dt(d1)
  tx(x,213,str(d1),20,SUB,44)
  stroke([(x,231),(x,428)],EDGE,1)
 for i,(name,x,y)in enumerate(idl):
  ty=251+38*i
  tx(108,ty,name,24,FG)
  p=clip(t*3.6-i*.37)
  box(dt(x),ty-15,(y-x)*84,30,LITE,EDGE,5,1)
  active=AZ if i in ci else SKY
  if p:
   box(dt(x),ty-15,(y-x)*84*p,30,active,active,5,1)
   if p>.8:tx(dt((x+y)*.5),ty,f'{x} → {y}',21,INK if i in ci else FG,143)
 if k==1 and t>=.57:
  wire([(dt(6)+5,327),(dt(8)-4,327)],clip((t-.57)*4))
  tx(dt(8)+18,327,'总时差 2 天',22,TINT,180,'l')
def split(n,k,s,t):
 a,b=s['fact'],s['step']
 tx(640,493,a,31,TINT,1142)
 tx(640,552,b,33,tone(FOG,FG,clip((t-.35)*4)),1139)
def special(n,k,s,t):
 code=(n,k+1)
 if code in ((1,1),(1,2),(2,1),(3,4),(4,3),(4,6),(5,2),(6,6),(7,1)):
  levels={
   (1,1):[('计算中心','提供算力'),('老仓库','改造物流'),('试验站','支持科研')],
   (1,2):[('信息','提供连接和算力'),('融合','改造原有设施'),('创新','支持科研试验')],
   (2,1):[('感知层','探头测温'),('网络层','站点上报'),('应用层','判断后提醒')],
   (3,4):[('订购记录','约定价格'),('验收记录','实收数量'),('付款凭据','金额一致吗')],
   (4,3):[('周一变慢','登记事件'),('重启后恢复','核实服务'),('下周又变慢','查找根因')],
   (4,6):[('分析','定位瓶颈'),('改进','试点分流'),('控制','持续复查')],
   (5,2):[('申请退票','核对票号'),('检查条件','是否已入场'),('已入场','说明不退原因')],
   (6,6):[('交付物','自助退货系统'),('成果','顾客能自助办'),('收益','排队时间缩短')],
   (7,1):[('提出建议','说明必要性'),('开展可研','初步、详细'),('评估与决策','建还是不建')]
  }
  for i,(title,info)in enumerate(levels[code]):
   u=clip(t*3.6-i*.91);x=256+i*384
   box(x-156,227,312,181,tone(PANEL,DEEP,u),tone(EDGE,SKY,u),10,2)
   tx(x,281,title,30,tone(SUB,AZ,u),284)
   tx(x,354,info,31,tone(FOG,FG,u),284)
   if i and code not in ((1,1),(1,2)):wire([(x-215,316),(x-169,316)],u)
 elif code in ((5,4),(6,5)):
  count=5 if n==5 else 15
  for j in range(100):
   x=150+j%20*31;y=243+j//20*37
   color=AZ if j<count and t*24>j else (SKY if n==6 and j<50 else EDGE)
   circle(x,y,10,color)
  tx(987,274,'首批试用' if n==5 else '实际完成 / 目标',28,TINT,380)
  tx(987,355,'5 / 100' if n==5 else '15% / 50%',53,FG,384)
 elif n==5 and k in(4,5):
  p=[(159,'09:52','数据恢复点'),(387,'10:00','系统中断'),(1156,'10:27','恢复售票')]
  for i,(x,tm,txt)in enumerate(p):
   tx(x,233,tm,28,FG,151);tx(x,410,txt,25,TINT,170)
   stroke([(x,273),(x,380)],EDGE,2)
   if i<2:
    wire([(x,326),(p[i+1][0],326)],clip(t*2.4-i),EDGE,AZ,False)
    tx((x+p[i+1][0])/2,289,'8 分钟'if not i else '27 分钟',25,FG,178)
   circle(x,326,10,AZ)
 elif n==10 and k!=4:cpm(k,t)
 elif n==14 and k in(0,1):
  P=[(round(346+125*math.cos(math.pi*i/3)),round(324+107*math.sin(math.pi*i/3)))for i in range(6)]
  lines=list(itertools.combinations(P,2))
  extra=0
  for j,(a,b)in enumerate(lines):stroke([a,b],AZ if k==0 and t*23>j else EDGE,3)
  if k==1:
   others=[(617,228),(617,418)]
   for j,(a,b)in enumerate(list(itertools.product(others,P))+[others]):
    if t*18>j:stroke([a,b],AZ if j!=12 else FG,2 if j!=12 else 4);extra+=1
   for i,p in enumerate(others):circle(*p,16,AZ,DEEP,2)
  for i,p in enumerate(P):circle(*p,15,INK,TINT,4)
  tx(918,270,'新增联系'if k else'双向渠道',28,SUB,342)
  tx(918,354,str(extra if k else min(15,math.ceil(t*23)))+' 条',61,FG,341)
 elif n==8 and k in(2,3):
  for j in range(400):
   x=130+j%40*17;y=227+j//40*20
   circle(x,y,6,AZ if j>=380 and t*35>j-380 else EDGE)
  tx(991,273,'失败 / 总呼叫',30,SUB,324)
  tx(991,356,'20 / 400' if k==2 or t<.44 else '5%',55,FG,328)
 elif n==11 and k in (0,1):
  amt=100+2*spanx(t) if k else 100
  x=round(128+amt*9.5)
  tx(636,234,'项目预算　108 万元',30,TINT)
  stroke([(128,273),(128,258),(1154,258),(1154,273)],FOG)
  box(128,292,x-128,68,SKY,SKY,5);box(x,292,1154-x,68,AZ,AZ,5)
  tx(596,326,'成本基准　'+str(round(amt)),33,FG)
  tx((1154+x)/2,326,str(108-round(amt)),27,INK)
  wire([((1154+x)/2,362),((1154+x)/2,409),(1030,409)],1)
  tx(1012,409,'管理储备',26,TINT,200,'r')
 elif n==11 and k in (2,3):
  gagbar([('PV　计划价值',60),('EV　挣值',48),('AC　实际成本',54)],t)
 elif n==11 and k in (4,5):
  a,b=(260,392),(1010,246)
  for x,y,d,amt in [(260,392,'3','40'),(560,334,'3.4','48'),(1010,246,'4','60')]:
   wire([(156,y),(x,y),(x,419)],1,EDGE,EDGE,False)
   tx(134,y,amt,25,TINT,90,'r')
   tx(x,442,d,25,TINT,110)
  tx(106,229,'万元',23,SUB,108);tx(1150,440,'月份',22,SUB,102)
  wire([a,b],clip(t*2.1),EDGE,AZ,False)
  circle(*a,10,AZ);circle(*b,10,AZ)
  if t>.35:circle(560,334,12,FG);tx(555,284,'ES ＝ 3.4',31,FG,250)
 elif n==12 and k<=1:
  tx(178,266,'合同规格限',25,FG,189)
  tx(178,381,'过程控制限',25,FG if k else SUB,186)
  for idx,(l,h,y)in enumerate([(316,1156,266),(631,946,381)]):
   for x,lab in [(l,'1.1'if idx else'0.8'),(h,'1.4'if idx else '1.6')]:
    stroke([(x,y-22),(x,y+22)],SKY,3)
    tx(x,y+52,lab,24,FG,74)
   stroke([(l,y),(h,y)],SKY if idx>k else BLUE,15)
  x=1051
  tx(x,208,'样本 1.5 s',26,FG,215)
  wire([(x,232),(x,416)],clip(t*1.65),EDGE,FG,False)
  circle(x,266,10,FG)
  if t>.46:circle(x,381,10,FG)
 elif n==15 and k in (0,1):
  if k==1:gagbar([('不租　期望损失',6),('租赁　期望总成本',3.2),('期望节约',2.8)],t)
  else:
   for i in range(10):
    hi=t*15>i and i<3
    x=173+i*104
    box(x-42,245,84,78,SKY if hi else PANEL,AZ if hi else EDGE,10)
    tx(x,284,'20'if hi else '0',31,FG if hi else SUB,77)
   tx(640,393,'用 10 个等可能的情形表示损失（万元）',27,TINT,1122)
 elif code==(16,4):gagbar([('未封顶',141),('合同上限',138),('实际成本',135)],t)
 elif code==(16,3):gagbar([('超支金额',15),('买方承担 60%',9),('卖方承担 40%',6)],t)
 elif n==21 and k in(2,3):
  for i,h in enumerate(['人员 / 工时','安装','校准','培训']):
   x=215+280*i
   tx(x,222,h,25,TINT,211)
   for j in range(3):
    y=274+59*j;pick=i==[1,3,2][j] and t*4>j
    box(x-120,y-24,240,48,SKY if pick else PANEL,AZ if pick else EDGE,7,1)
    tx(x,y,('甲乙丙'[j] if not i else ([[3,2,7],[4,6,3],[6,4,5]]if k==3 else [[0,0,5],[0,3,0],[1,0,1]])[j][i-1]),28,FG if pick else SUB)
 elif code==(7,3):gagbar([('固定资本',180),('净周转资金',20),('项目投资',200)],t)
 elif code==(7,4):gagbar([('有项目',75),('无项目',50),('增量净效益',25)],t)
 elif code==(13,4):gagbar([('目标效价',8),('期望值 × 目标效价',4.8)],t,'分')
 elif n==21 and k<=1:gagbar([('期初投资',90),('第一年现值',50),('第二年现值',45.45)],t)
 elif code==(21,5):gagbar([('方案一期望',10),('方案二期望',14)],t)
 elif code==(21,6):gagbar([('方案一期望悔值',6),('方案二期望悔值',2)],t)
 elif n==20 and k in(2,3):
  def xp(v):return 315+(v-40)*51
  for i,(a,b,y,label) in enumerate([(40,54,256,'业务规格限'),(44,56,374,'过程控制限')]):
   tx(167,y,label,26,FG,218)
   for num in (a,b):
    x=xp(num)
    stroke([(x,y-18),(x,y+18)],TINT,3)
    tx(x,y+44,str(num),25,FG,85)
   stroke([(xp(a),y),(xp(b),y)],EDGE,14)
   stroke([(xp(a),y),(xp(a)+int((xp(b)-xp(a))*clip(t*2.4-i*.43)),y)],BLUE if i==0 else AZ,14)
  tx(xp(50),212,'均值 50 分钟',26,FG,274)
  x=xp(50)
  stroke([(x,232),(x,402)],FG,3)
  if k==3:
   for x1,x2,num in [(xp(40),xp(50),10),(xp(50),xp(54),4)]:
    wire([(x1+21,303),(x2-21,303)],clip(t*1.8),EDGE,FG,False)
    tx((x1+x2)/2,328,str(num)+' 分钟',24,FG,142)
 elif code==(20,5):gagbar([('当前支出',92),('阶段授权上限',105),('预计总支出',110)],t)
 elif code==(22,3):gagbar([('提交申请',800),('成功预约',600),('实际到场',480)],t,'人')
 elif code==(23,1):gagbar([('面试',20),('发通知',7),('实际到岗',6)],t,'人')
 else:return False
 split(n,k,s,t)
 return True

def samples(n):
 m=plan(n)
 for i,s in enumerate(m['scenes']):
  sub=next((t for a,b,t in m['subs']if s['start']/F<=a<s['stop']/F),'')
  drawcase(m,s,.85,sub).save(pout/f'{n}-{i}.png')
 print(n,m['title'],m['seconds'],len(m['subs']),flush=True)
def video(n):
 m=plan(n);tmp=store/f'{n}.tmp.mp4';dest=root/'web'/f'film{n}.mp4'
 out=av.open(str(tmp),'w')
 stream=out.add_stream('libx264',rate=F)
 cc=stream.codec_context;cc.width=WIDTH;cc.height=HEIGHT;cc.pix_fmt='yuv420p'
 cc.time_base=Fraction(1,F);cc.colorspace=1;cc.color_primaries=1;cc.color_trc=1
 cc.thread_count=1
 cc.options={'preset':'medium','crf':'30.5','x264-params':'threads=1:lookahead-threads=1:bframes=0:scenecut=0:aq-mode=2:aq-strength=0.36:deblock=-1,-1:rc-lookahead=15:ref=3'}
 cc.gop_size=2000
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
    if token[0]==(12 if active else 8) and not (pout/f'{n}-{si}.png').exists():pic.save(pout/f'{n}-{si}.png')
    stamp=token
   frame=av.VideoFrame.from_ndarray(np.asarray(pic),format='rgb24')
   frame=cv.reformat(frame,format='yuv420p',dst_colorspace='ITU709',src_color_range='JPEG',dst_color_range='MPEG',threads=1)
   frame.pts=f;frame.time_base=Fraction(1,F)
   if (i==0 and (s['kind'] in ('story','ask')))or f-lastI>=F*75:frame.pict_type=av.video.frame.PictureType.I;lastI=f
   count+=1;lastAt=f
   for pkg in stream.encode(frame):out.mux(pkg)
 assert lastAt==m['length']-1
 for pkg in stream.encode():out.mux(pkg)
 out.close()
 sp.run(['ffmpeg','-v','error','-y','-i',str(tmp),'-i',str(store/f'{n}.wav'),'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-ar','32000','-b:a','48k','-metadata','title=高项案例讲评 · '+m['title'],'-metadata','artist=知序 · 软考高级研习室','-metadata','comment=原创练习 · 普通话合成讲解 · 读题和对照作答时留白','-metadata:s:a:0','language=zho','-metadata:s:a:0','handler_name=普通话讲解','-movflags','+faststart',str(dest)],check=True)
 tmp.unlink()
 ss=json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=duration,width,height,codec_name,nb_frames,bit_rate','-of','json',str(dest)]))['streams']
 assert int(ss[0]['nb_frames'])==count and all(abs(float(z['duration'])-m['seconds'])<.024 for z in ss),(ss,m['seconds'])
 print(n,m['title'],round(m['seconds'],2),count,len(m['subs']),round(dest.stat().st_size/1e6,3),flush=True)
if __name__=='__main__':
 from multiprocessing import get_context
 ns=list(map(int,[x for x in sys.argv[1:]if not x.startswith('--')]))
 with get_context('fork').Pool(3) as pool:pool.map(samples if proof else video,ns,chunksize=1)
