from aud import *
from PIL import Image,ImageDraw,ImageFont,ImageColor,ImageOps
import subprocess as sp
import time,shutil,itertools,hashlib
from functools import lru_cache
WIDTH=1280;HEIGHT=720
INK='#121A2A';PANEL='#1B273D';LITE='#23344D';EDGE='#364761';FG='#F7F9FF';SUB='#C2D0E6';FOG='#9FAFC7'
AZ='#93BAFF';TINT='#C1D8FF';BLUE='#5289F5';DEEP='#152D54';SKY='#405FA4';COAL='#0B1220'
WHITE='#FFFFFF';BG='#F5F7FB';HAIR='#D6DFEA';DIM='#536782';BL='#255DC2';TEXT='#192B45'
@lru_cache(maxsize=128)
def face(px,b=0):
 return ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-'+('Bold' if b else 'Regular')+'.ttc',px,index=2)
def clip(x):return min(1,max(0,x))
def ease(x):return 1-(1-clip(x))**3
def mid(a,b,p):return round(a+(b-a)*p)
@lru_cache(None)
def rgb(c):return ImageColor.getrgb(c)
def tone(a,b,p):return tuple(mid(i,j,p)for i,j in zip(rgb(a),rgb(b)))
@lru_cache(maxsize=4500)
def label(t,sz,b,w):
 f=face(sz,b)
 while f.getlength(t)>w and sz>14:
  sz-=1;f=face(sz,b)
 if f.getlength(t)>w+2 or sz<17:print('Narrow',w,sz,t)
 im=Image.new('L',(int(f.getlength(t))+16,int(sz*2.2)))
 ImageDraw.Draw(im).text((8,im.height//2),t,fill=255,font=f,anchor='lm')
 return im.crop(im.getbbox())
@lru_cache(maxsize=6000)
def wrap(s,sz,w,b=0):
 f=face(sz,b)
 chunks=re.findall(r'[A-Za-z0-9.]+|[（《「“〈【(]?[^\s][）》，。；：」！？】、%”’”\)\]]*|[ \t]+',s)
 lines=[];row='';width=0
 for v in chunks:
  if not row and not v.strip():continue
  z=f.getlength(v)
  if row and width+z>w-3:
   lines.append(row.strip());row='';width=0
  row+=v;width+=z
 if row.strip():lines.append(row.strip())
 return lines
def begin(img):
 global im,d
 im=img;d=ImageDraw.Draw(im)
def stamp(x,y,mask,col,anchor='m'):
 a,b=mask.size
 x=round(x-{'m':a*.5,'l':0,'r':a}[anchor]);y=round(y-b*.5)
 assert x>=0 and x+a<=WIDTH and y>=0 and y+b<=HEIGHT,(x,y,a,b)
 im.paste(col,(x,y,x+a,y+b),mask)
def tx(x,y,t,sz,col=FG,w=1168,anchor='m',bold=1):
 if str(t).strip():stamp(x,y,label(str(t),sz,bold,w),col,anchor)
def para(x,y,s,sz,w,h,col=FG,b=0,sp=1.47,anchor='l',lower=20):
 while True:
  rows=wrap(s,sz,w,b);lh=round(sz*sp)
  if (len(rows)-1)*lh+sz<=h:break
  sz-=1;assert sz>=lower,(s,w,h)
 for i,t in enumerate(rows):tx(x,y+(i-(len(rows)-1)/2)*lh,t,sz,col,w,anchor,b)
def box(x,y,w,h,c=PANEL,stroke=EDGE,r=13,b=2):
 d.rounded_rectangle((round(x),round(y),round(x+w),round(y+h)),r,fill=c,outline=stroke,width=b)
def stroke(points,c=EDGE,sz=2):
 d.line([(round(x),round(y))for x,y in points],fill=c,width=sz,joint='curve')
def circle(x,y,r,c,edge=None,n=1):
 d.ellipse((x-r,y-r,x+r,y+r),fill=c,outline=edge,width=n)
def disc(x,y,r,c):
 circle(x,y,r,c)
@lru_cache(1500)
def symbol(name,width):
 f=Path('marks')/(name+'.png')
 if not f.is_file():raise KeyError(name)
 return Image.open(f).getchannel('A').resize((width,width),Image.Resampling.LANCZOS)
def ico(name,x,y,w,col=AZ):
 stamp(x,y,symbol(name,w),col)
def md(points,p):
 n=clip(p)*(len(points)-1)
 i=min(int(n),len(points)-2)
 return [mid(v,u,n-i)for v,u in zip(points[i],points[i+1])]
def wire(points,p,base=EDGE,line=AZ,endmark=True):
 stroke(points,base,3)
 if p<=0:return
 p=clip(p);k=int(p*(len(points)-1))
 end=md(points,p)
 stroke(points[:k+1]+[end],line,3)
 if p<1:
  circle(*end,7,AZ)
 elif endmark:
  x,y=points[-1];u,v=points[-2];a=math.atan2(v-y,u-x)
  stroke([(x+12*math.cos(a-.62),y+12*math.sin(a-.62)),(x,y),(x+12*math.cos(a+.62),y+12*math.sin(a+.62))],line,3)
def logo(x,y,pal):
 for j,c in enumerate(pal):
  v=y+8-j*8
  d.polygon([(x-20,v),(x,v-10),(x+20,v),(x,v+10)],fill=c)
def base(day=False):
 bg=BG if day else INK;line=HAIR if day else EDGE
 begin(Image.new('RGB',(WIDTH,HEIGHT),bg))
 if not day:
  for x in range(30,1270,30):
   for y in range(180,504,30):
    d.rectangle((x,y,x+1,y+1),fill='#27354F')
 logo(75,47,[BL,'#799BE0','#A9C6FA']if day else[BLUE,AZ,WHITE])
 tx(111,47,'知序',26,TEXT if day else FG,100,'l')
 stroke([(193,34),(193,60)],line,2)
 stroke([(54,89),(1226,89)],line,2)
 return im.copy()
dark,light=base(),base(True)
themes='library circuit-board scale settings panels-top-left layers flag combine scan-line calendar-clock wallet check-check users-round message-square-more triangle-alert shopping-bag contact network git-branch blocks chart-no-axes-combined building-2 briefcase-business book-marked shield-check languages'.split()
iconrules=[
('检测|试验|试点|实验|抽样','flask-conical'),('测试|校验|完成|核实|接受|确认|验收|合格|通过','clipboard-check'),
('风险|隐患|问题|错误|偏差|威胁|意外','triangle-alert'),('资金|现金|金额|钱|成本|费用|预算|单价|报价|支付|经费|采购|收入|花费','wallet'),
('隐私|安全|保密|口令|加密|授权|可信|保护','shield-check'),('计划|日期|时间|进度|节奏|周|期限|工期|频率|排序|日历|截止|里程碑','calendar-clock'),
('计算|比例|估算|估计|概率|价值|净额|投入|收益|刚好|取整','calculator'),('评估|评审|评判|评价|打分|选择|标准|取舍|公平|决策|定性|权重|合同','scale'),
('读者|用户|顾客|业主|客户|负责人|馆长|发起人|经理|专家|责任|角色','user-round'),('人|干系人|团队|员工|岗位|分工|领导|组织|冲突|多方|会议','users-round'),
('行业|政府|行政|企业|机构|场馆|单位|全局|战略','building-2'),('技术|程序|软件|产品|应用|平台|开发|数字|系统|版本|工程','panels-top-left'),
('信息|信号|通信|连接|互联|网络|依赖|关系|协作|联动|共享','network'),('门|访问|权力|权限|入口','door-open'),
('范围|目标|边界|目的|意图|方向|动因|为什么|出发点','target'),('对比|改进|绩效|增长|测量|监控|度量|跟踪|指标|效果|趋势','chart-no-axes-combined'),
('服务|维护|修复|应对|控制|实践|解决|执行|措施|处理|方案|方法|工具|技术|动作|操作','wrench'),('变更|修订|修改|迭代|滚动|转换|调整|变动|复盘|更新','refresh-cw'),
('分解|WBS|结构|配置|分支|分层|拆分|设计','git-fork'),('资料|文档|文书|协议|文件|章程|报告|凭证|依据|意见|证据|证明','file-text'),
('数据|资源|存储|仓库|记录|样本|备份|库存|库|汇总','database'),('规则|流程|制度|规范|法律|知识|书|阅读|词典|经验|培训','book-open'),
('目标|需求|清单|检查|任务|状态|编制|条目|条件|步骤|要求','list-checks'),('机器|设备|物理|设施|物资|能力|环境|硬件','cpu'),
('反馈|建议|沟通|发送|消息|答复|服务|交流|协商|通知|传播|培训|沟通','messages-square'),
('验|发现|识别|定位|比较|追溯|溯源|收集|调查|审计|分析|核对|观察|根因|找|判断','search'),
('窗口|进出|营业','panels-top-left'),('安全|故障|质量','badge-check'),('进展|活动|行动|现场|适应','activity'),('时间|等待|时长','timer')]
@lru_cache(None)
def choose(v,n):
 out=[];more='scan search lightbulb route workflow circle-check-big layers flag focus'.split()
 for j,row in enumerate(v):
  matches=[name for s in row.split('~')for k,name in iconrules if re.search(k,s)]
  opts=matches+[themes[n-1]]+more
  out.append(next(x for x in opts if x not in out))
 return out
def ribbon(u,total,index,day=0):
 code=u['code'];a=bycode[code];sec=a['section'];n=a['chapter']
 fg=TEXT if day else FG;f=BL if day else AZ;ac=DIM if day else SUB
 tx(220,47,('第 '+str(n)+' 章　' if n<25 else '大纲补充　')+titles[n],24,fg,463,'l')
 note='教材第 '+str(a['page'])+' 页'if 'page'in a else '大纲第 '+str(n)+' 项'
 tx(1226,47,note,23,ac,250,'r',0)
 small=a['title']
 if small in ('输入','工具与技术','输出','绩效要点','与其他绩效域的相互作用','执行效果检查'):
  small=a['parent']+' · '+('域间互动' if code=='18.3.2' else small)
 tx(997,47,code+'  '+small,22,f,443 if n==18 else 414,'r')
 if not day:
  tx(56,146,u['name'],43,fg,1010,'l')
  tx(1225,146,'%02d   /   %02d'%(index+1,total),22,ac,142,'r')
 else:
  ix=52
  for j in range(total):
   w=math.floor(1176/total)
   stroke([(ix,684),(ix+w-7,684)],BL if j<=index else HAIR,5)
   ix+=w

def raised(x,y,i,label,mark,p,w=341,h=223):
 head,desc=label.split('~')
 focus=p>.001
 body=DEEP if focus else PANEL
 outline=tone(EDGE,AZ,p);col=tone(SUB,FG,p)
 box(x-w//2,y-h//2,w,h,body,outline,13,2)
 if focus:box(x-w//2+22,y-h//2,round((w-44)*p),4,AZ,AZ,2,1)
 ico(mark,x,y-60,49,AZ if focus else FOG)
 tx(x,y+5,head,32,col,w-25)
 para(x,y+63,desc,25,w-31,75, TINT if focus else SUB,0,1.32,'m',20)
def drawflow(a,marks,t,kind):
 xs=[222,640,1058]
 for j in range(2):
  dy=332
  if kind=='flow':
   wire([(xs[j]+169,dy),(xs[j+1]-184,dy)],clip((t-[.25,.56][j])/.062))
  else:
   stroke([(431+j*418,255),(431+j*418,423)],EDGE,2)
   circle(431+j*418,337,15,INK,EDGE,2)
   stroke([(424+j*418,334),(438+j*418,334)],FOG,2)
   stroke([(424+j*418,340),(438+j*418,340)],FOG,2)
   stroke([(427+j*418,345),(436+j*418,329)],SUB,2)
 for j,x in enumerate(xs):
  c=ease((t-[0,.29,.60][j])/.047)
  raised(x,334,j,a[j],marks[j],c)
def blocks(cue,marks,t,kind):
 ys=[226,332,438]
 if kind=='stack':
  for j,y in enumerate(ys):
   p=ease((t-[0,.29,.60][j])/.048)
   head,tail=cue[j].split('~')
   box(125,y-42,1030,85,DEEP if p else PANEL,tone(EDGE,AZ,p),13,2)
   ico(marks[j],184,y,43,AZ if p else FOG)
   tx(242,y,head,30,FG if p else SUB,347,'l')
   stroke([(609,y-20),(609,y+20)],EDGE,2)
   tx(646,y,tail,27,TINT if p else SUB,485,'l',0)
   if p:box(125,y-29,5,round(58*p),AZ,AZ,2,1)
 else:
  l=112
  stroke([(l,220),(l,444)],EDGE,4)
  for j,y in enumerate(ys):
   p=ease((t-[0,.29,.60][j])/.048)
   if j:wire([(l,y-106),(l,y)],clip((t-[0,.24,.55][j])/.062),endmark=False)
  for j,y in enumerate(ys):
   p=ease((t-[0,.29,.60][j])/.048)
   head,tail=cue[j].split('~')
   circle(l,y,17,AZ if p else LITE,AZ if p else EDGE,3)
   circle(l,y,6,INK if p else SUB)
   box(171,y-43,1000,87,DEEP if p else PANEL,tone(EDGE,AZ,p),13,2)
   tx(210,y,head,29,FG if p else SUB,308,'l')
   tx(550,y,tail,34,TINT if p else SUB,590,'l')
def bifurcate(v,marks,t,kind):
 c1,c2,c3=[ease((t-z)/.049)for z in [0,.29,.60]]
 for j,y in enumerate([257,413]):
  p=clip((t-[.23,.54][j])/.072)
  a=(484,335);b=(584,335);c=(584,y);z=(684,y)
  wire([a,b,c,z],p)
 if kind=='network':
  deg=clip((t-.79)/.061)
  wire([(1170,257),(1205,257),(1205,413),(1170,413)],deg,EDGE,AZ,False)
 raised(283,335,0,v[0],marks[0],c1,402,231)
 for j,y in enumerate([257,413]):
  p=[c2,c3][j];head,tail=v[j+1].split('~')
  box(695,y-64,475,128,DEEP if p else PANEL,tone(EDGE,AZ,p),13,2)
  ico(marks[j+1],749,y,45,AZ if p else FOG)
  tx(799,y-24,head,29,FG if p else SUB,348,'l')
  para(799,y+24,tail,24,348,57,TINT if p else SUB,0,1.23,'l',19)
def windows(t):
 # Two equally likely states. A valid signal eliminates the right-hand possibility.
 for j,x in enumerate([243,621]):
  a=ease((t-.43)/.10)
  box(x-162,203,324,256,PANEL,tone(EDGE,AZ if j==0 else EDGE,a),15,2)
  box(x-99,251,198,143,INK,EDGE,3,3)
  if j==0:
   circle(x,311,20,TINT)
   d.pieslice((x-53,337,x+53,422),180,360,fill=AZ)
  arr=round(136*(1-a))if not j else 136
  if arr>2:
   box(x-94,254,188,arr,LITE,None,2)
   for n in range(1,arr//19+1):stroke([(x-94,254+19*n),(x+94,254+19*n)],EDGE,2)
  box(x-112,386,224,9,SUB,SUB,2)
  box(x-104,242,208,13,SKY,SKY,4)
  tx(x,427,('左窗'if not j else'右窗')+('　50%' if a<1 else ('　营业' if j==0 else '　关闭')),26,FG if j==0 or a<1 else FOG,252)
  if a<.40:tx(x,323,'?',46,TINT)
 if t>.39:ico('message-square-more',247,221,32,AZ)
 box(866,203,342,256,DEEP,SKY,15,2)
 tx(1037,250,'剩余不确定性',26,TINT)
 tx(1037,332,'1 bit' if t<.55 else '0 bit',59,FG)
 tx(1037,417,'两个等可能状态' if t<.55 else '已知左窗营业',24,SUB,291,'m',0)
def schedule(t):
 a=[(190,337),(520,237),(520,437),(863,337)]
 for j,(i,k) in enumerate([(0,1),(0,2),(1,3),(2,3)]):
  x,y=a[i];v,w=a[k];p=clip((t-.21-j*.07)/.11)
  wire([(x+86,y),((v+x)/2,y),((v+x)/2,w),(v-94,w)],p,EDGE,AZ if j in (0,2)else DIM)
 for j,((x,y),word)in enumerate(zip(a,'ABCD')):
  p=ease((t-.045*j)/.05)
  box(x-86,y-43,172,86,DEEP if j!=2 else PANEL,AZ if p and j!=2 else EDGE,12,2)
  tx(x,y,word+'  '+str([2,4,2,3][j])+' 天',29,FG)
 tx(1078,253,'A → B → D',24,AZ,204)
 tx(1082,301,'9 天'if t>.46 else '？',39,FG)
 tx(1078,388,'A → C → D',24,SUB,204)
 tx(1082,437,'7 天'if t>.52 else '？',36,SUB)
 if t>.67:tx(524,342,'C 可浮动 2 天',23,AZ)
def columns(t,a,marks,vals,names,labels,unit):
 x=151;y=431
 stroke([(94,y+2),(612,y+2)],EDGE,2)
 for j,(q,s) in enumerate(zip(vals,labels)):
  left=x+j*246;scale=clip((t-.04-j*.26)/.09);h=round(164*q/max(vals)*ease(scale))
  if h>0:
   box(left,y-h,148,h,SKY if j==0 else BLUE,None,5)
   tx(left+74,y-h-27,s,28,FG)
  tx(left+74,463,names[j],23,SUB)
 for j,(lab,y)in enumerate(zip(a,[224,333,442])):
  p=ease((t-[0,.29,.60][j])/.047)
  title,value=lab.split('~')
  box(668,y-48,551,96,DEEP if p else PANEL,tone(EDGE,AZ,p),11,2)
  tx(694,y-19,title,23,AZ if p else SUB,499,'l',0)
  tx(694,y+18,value,29,FG if p else SUB,499,'l')
def sideFacts(t,v,ys=(224,333,442),ww=552):
 for j,(lab,y)in enumerate(zip(v,ys)):
  p=ease((t-[0,.29,.60][j])/.047)
  title,value=lab.split('~')
  x=1222-ww
  box(x,y-48,ww,96,DEEP if p else PANEL,tone(EDGE,AZ,p),11,2)
  tx(x+24,y-19,title,23,AZ if p else SUB,ww-48,'l',0)
  tx(x+24,y+18,value,29,FG if p else SUB,ww-48,'l')
def perf(t,a):
 sideFacts(t,a)
 yy=lambda y:450-10*(y-25)
 for y in (30,35,40,45):
  tx(91,yy(y),y,22,FOG,60,'r')
  stroke([(110,yy(y)),(594,yy(y))],EDGE,1)
 tx(114,207,'用时 / 分钟',22,SUB,267,'l')
 tx(580,479,'连续 12 天',22,SUB,267,'r')
 trace=[39,41,42,39,40,38,41,39,40,42,39,40];pts=[(120+j*42,yy(y))for j,y in enumerate(trace)]
 wire(pts,clip((t-.03)/.45),EDGE,AZ,False)
 for j,(x,y)in enumerate(pts):
  if t>.03+j*.45/11:circle(x,y,6,TINT)
 if t>.49:
  stroke([(112,yy(30)),(594,yy(30))],FG,3)
  tx(120,yy(30)+26,'承诺上限 30 分钟',23,FG,338,'l')
def capable(t,a):
 sideFacts(t,a)
 pos=lambda x:109+(x-6)*59
 for i in (6,14):
  stroke([(pos(i),209),(pos(i),432)],FOG,2)
  tx(pos(i),461,i,26,FG)
 tx(340,461,'合格区间',22,FOG)
 for lane,mu in enumerate([10,11]):
  if t<lane*.43:break
  y=280+lane*140;x=pos(mu);v=ease((t-.43*lane)/.17)
  tx(x,y-46,'均值 '+str(mu),24,TINT)
  stroke([(pos(6),y),(x,y)],SKY,4)
  stroke([(x,y),(pos(14),y)],AZ,4)
  tx((pos(6)+x)/2,y-24,str(mu-6),24,SUB)
  tx((pos(14)+x)/2,y-24,str(14-mu),24,FG)
  circle(x,y,10,AZ)
  if v<1:circle(mid(x,pos(14),v),y,6,WHITE)
def linear(t,a):
 sideFacts(t,a)
 conv=lambda x,y:(126+round(48*x),450-round(44*y))
 u=[(0,0),(5,0),(4,3),(0,5)]
 for x in range(10):
  stroke([conv(x,0),conv(x,5.6)],EDGE,1)
 for y in range(6):stroke([conv(0,y),conv(9.85,y)],EDGE,1)
 if t>.35:d.polygon(list(itertools.starmap(conv,u)),fill=SKY)
 stroke([conv(0,5.6),conv(0,0),conv(10,0)],SUB,2)
 tx(620,450,'x',21,SUB)
 tx(118,191,'y',22,SUB)
 wire([conv(0,5),conv(10,0)],clip(t/.165),EDGE,TINT,False)
 wire([conv((15-5.7)/3,5.7),conv(5,0)],clip((t-.21)/.14),EDGE,AZ,False)
 for (x,y),hint in zip(u,[(0,22),(0,23),(55,-20),(-43,-4)]):
  i,j=conv(x,y);dx,dy=hint
  circle(i,j,7,WHITE if t>.41 else SUB)
  tx(i+dx,j+dy,str(x)if not y else ('(4,3)' if x else '5'),22,FG)
 if t>.5:
  val=mid(0,25,ease((t-.5)/.28))
  if val>0:stroke([conv(max((val-3*5.7)/4,0),min(val/3,5.7)),conv(val/4,0)],WHITE,3)
  if val>=25:
   i,j=conv(4,3);circle(i,j,13,BLUE,WHITE,3)
   tx(494,223,'Z = 25',27,AZ)
def roads(t,v,short=False):
 sideFacts(t,v)
 points=[(107,335),(319,224),(319,444),(542,335)]
 edges=[(0,1,4),(0,2,5),(1,2,2),(1,3,6),(2,3,3)]
 active=({0,2,4} if t>.54 else {1,4})
 if short:
  edges=[(0,1,2),(0,2,4),(1,3,6),(2,3,1),(3,4,2)]
  points=[(91,335),(257,224),(257,444),(421,335),(587,335)]
  active=({1,3,4} if t>.56 else {0,2,4})
 for i,(x,y,n) in enumerate(edges):
  u=points[x];w=points[y];a,b=md([u,w],.5)
  lit=i in active and t>.17
  stroke([u,w],AZ if lit else EDGE,6 if lit else 3)
  circle(a,b,21,DEEP if lit else PANEL)
  tx(a,b,n,24,FG if lit else SUB,37)
 for i,((x,y),n) in enumerate(zip(points,'ABCDT')):
  circle(x,y,29,DEEP,AZ if any(i in edges[j][:2]for j in active) else EDGE,2)
  tx(x,y,n,25,FG)
 if not short:tx(424,475,'最小生成树'if t>.54 else '最短路',21,AZ)
def table(t,v,code):
 sideFacts(t,v)
 if code=='21.2.2':
  names=['甲馆','乙馆'];who=['A 仓','B 仓']
  vals=[[0,15],[30,5]]if t>.54 else [[15,0],[15,20]]
  cap='调整后运量' if t>.54 else '起始运量'
  pick={(0,1),(1,0)};rows=2
 else:
  rows=3
  names=['第 1 列','第 2 列','第 3 列']
  if code=='21.2.3':
   vals=[[4,1,3],[2,0,5],[3,2,2]] if t>.72 else ([[2,0,2],[1,0,5],[0,0,0]]if t<.40 else [[1,0,1],[0,0,4],[0,1,0]])
   who=['甲','乙','丙'];cap='原表工时' if t>.72 else ('缩减矩阵' if t<.4 else '调整矩阵')
   pick={(0,1),(1,0),(2,2)} if t>=.40 else {(0,1),(1,1)}
  elif code=='21.2.6':
   vals=[[3,2,4],[1,0,5],[4,-1,2]]
   who=['阵容一','阵容二','阵容三'];pick=({(0,1),(1,1),(2,1)}if t<.33 else ({(2,0),(0,1),(1,2)}if t<.6 else {(0,1)}))
   cap='行最小值'if t<.33 else('列最大值'if t<.6 else'鞍点')
  elif code=='21.2.7':
   vals=[[40,40,40],[20,80,65],[-20,100,70]]
   names=['低需求','高需求','期望值'];who=['甲','乙','丙']
   pick={(2,0)}if t<.4 else {(0,2),(1,2)} if t<.65 else {(1,2)}
   cap='万元'
 cols=len(names);cw=397//cols;ch=227//rows
 tx(142,220,cap,23,TINT,148)
 for j,val in enumerate(names):tx(215+(j+.5)*cw,220,val,24,SUB,cw-4)
 for i,row in enumerate(vals):
  y=251+i*ch
  tx(142,y+ch*.5,who[i],24,SUB,135)
  for j,num in enumerate(row):
   x=215+j*cw;active=(i,j)in pick and t>.075
   box(x,y,cw-9,ch-9,SKY if active else PANEL,AZ if active else EDGE,8,2)
   tx(x+(cw-9)/2,y+(ch-9)/2,str(num),30,WHITE if active else SUB)
custom={'20.4.1':lambda p,v:perf(p,v),'20.4.2':lambda p,v:capable(p,v),'21.2.1':lambda p,v:linear(p,v),'21.2.4':lambda p,v:roads(p,v,True),'21.2.5':lambda p,v:roads(p,v),'20.4.3':lambda p,v:columns(p,v,None,[81,94],['原方案','分批预装'],['81%','94%'],'%'),'20.6':lambda p,v:columns(p,v,None,[105,110],['授权上限','预计总额'],['105 万','110 万'],'万元'),'22.4':lambda p,v:columns(p,v,None,[80,60],['成功预约者','全体申请人'],['80%','60%'],'到场率'),'23.1.4':lambda p,v:columns(p,v,None,[30,75],['招聘成功率','招聘达成率'],['30%','75%'],'到岗占比')}
for demo in ('21.2.2','21.2.3','21.2.6','21.2.7'):custom[demo]=lambda p,v,code=demo:table(p,v,code)
def draw(u,index,total,p,sub):
 a=bycode[u['code']];kind=u['diagram']
 v=tuple(u['cue']);marks=choose(v,a['chapter'])
 begin(dark.copy());ribbon(u,total,index)
 if u['code']in custom:custom[u['code']](p,v)
 elif u['code']=='1.1.1':windows(p)
 elif u['code']=='10.7.2':schedule(p)
 elif u['code']=='9.8.2':columns(p,v,marks,[4,6],['第一轮','第二轮'],['4%','6%'],'占比')
 elif u['code']=='10.8.2':columns(p,v,marks,[100,80],['PV','EV'],['100 万','80 万'],'万元')
 elif u['code']=='15.6.2':columns(p,v,marks,[6,4],['不采取措施','先做预防'],['6 万','4 万'],'万元')
 elif u['code']=='15.11':columns(p,v,marks,[6,3.2],['不租备用机','预先租用'],['6 万','3.2 万'],'万元')
 elif u['code']=='16.3.2':columns(p,v,marks,[6.8,7.2],['自制 600 件','外购 600 件'],['6.8 万','7.2 万'],'万元')
 elif kind in ('flow','compare'):drawflow(v,marks,p,kind)
 elif kind in ('stack','math'):blocks(v,marks,p,kind)
 else:bifurcate(v,marks,p,kind)
 key=a.get('key')or '读题时先标出事实，再写出判断、依据与行动'
 if u['code']=='9.8.1':key='未经批准新增「导出电话号码」功能，谁给的授权？'
 box(55,513,1170,67,PANEL,EDGE,11,1)
 ico('lightbulb'if not a.get('exercise')else'pen-line',98,546,31,AZ)
 tx(136,546,key,28,TINT,1054,'l')
 box(0,603,1280,117,COAL,COAL,0)
 if sub:tx(640,653,sub,35,WHITE,1184)
 return im
def noteRows(u,rows,t,center=369):
 n=len(rows);assert 1<=n<=5
 dy=min(101,315/n)
 for j,(tag,value)in enumerate(rows):
  k=clip((t-.62*j/max(1,n-1))/.084)
  y=round(center-(n-1)*dy*.5+j*dy)
  h=round(dy-12)
  box(60,y-h//2,1160,h,DEEP if k else PANEL,tone(EDGE,SKY,k),10,2)
  circle(102,y,17,AZ if k else LITE)
  tx(102,y,str(j+1),19,COAL if k else SUB,28)
  tx(151,y,tag,29,AZ if k else SUB,270,'l')
  stroke([(440,y-15),(440,y+15)],SKY if k else EDGE,2)
  tx(473,y,value,29,FG if k else SUB,715,'l')
def formulaLines(u,rows,t,heading=None):
 for j,(tag,value,formula)in enumerate(rows):
  k=clip((t-.54*j/max(1,len(rows)-1))/.15)
  h=min(124,(317//len(rows))-9)
  y=int(368+(j-(len(rows)-1)*.5)*(h+10))
  box(55,y-h//2,1170,h,DEEP if k else PANEL,tone(EDGE,SKY,k),11,2)
  tx(82,y,tag,26,TINT if k else SUB,221,'l')
  stroke([(321,y-18),(321,y+18)],EDGE,2)
  tx(354,y,value,28,FG if k else SUB,444,'l')
  if k>0:
   ico('arrow-right',839,y,32,tone(EDGE,AZ,k))
   tx(1200,y,formula,32,tone(LITE,TINT,k),304,'r')
def bookFour(t):
 # State, branch and rule on the same board. Each decision halves the search space.
 for n,x in enumerate([161,325,489,653]):
  m=t>.38 and n>=2 or t>.66 and n==1
  box(x-65,267,129,120,DEEP if not m else PANEL,AZ if not m else EDGE,12,2)
  ico('database',x,307,37,AZ if not m else DIM)
  tx(x,361,'仓库 '+str(n+1),22,SUB if not m else DIM,117)
  if m:stroke([(x-40,370),(x+42,282)],SUB,4)
 y=438
 for i,s in enumerate(['4 种','2 种','1 种']):
  x=180+i*231;good=t>i*.3
  tx(x,y,s,29,FG if good else FOG,172)
  if i<2:wire([(x+78,y),(x+152,y)],clip((t-.24-.3*i)*8))
 box(819,225,387,287,PANEL,EDGE,12,2)
 tx(1012,274,'假设 4 个仓库等可能',26,SUB,342)
 tx(887,359,'log',53,TINT,120,'l')
 tx(975,382,'2',29,TINT,40,'l')
 tx(1008,359,'4 = 2',53,TINT,194,'l')
 tx(1012,456,'辨明库号 · 2 比特',27,FG)
def pageGraph(t,long=False):
 # Earliest start at the join is the maximum finish of both predecessors.
 a=2;b=8 if long else 6;c=(6 if t<.44 else 9) if long else 4
 d=max(b,c)+3
 x0=108;step=55 if long else 72;lim=12 if long else 9
 rows=[('A',0,a),('B',a,b),('C',a,c),('D',max(b,c),d)]
 if long:rows.append(('E',c,c+2))
 p=c>b
 for v in range(lim+1):
  x=x0+v*step
  stroke([(x,241),(x,515)],SKY if v==max(b,c) else EDGE,3 if v==max(b,c)else 1)
  tx(x,220,str(v),20,FG if v==max(b,c)else SUB)
 for j,(s,st,ed)in enumerate(rows):
  y=271+j*(53 if long else 68)
  tx(72,y,s,26,TINT,46)
  k=(s in ['A','D'] or s==('C' if p else 'B'))
  left=x0+st*step;wid=(ed-st)*step
  val=ease((t-.048*j)/.11)
  if val>.01:box(left+1,y-20,round((wid-2)*val),40,BLUE if k else LITE,AZ if k else EDGE,5,1)
  if val>.84:tx(left+wid*.5,y,str(ed-st)+' 天',22,FG,wid-6)
  if s in 'BC' and ed<max(b,c):tx(x0+(ed+max(b,c))*step/2,y,'余 '+str(max(b,c)-ed),19,TINT,step*(max(b,c)-ed)-1)
 box(811,216,408,298,PANEL,EDGE,12,2)
 tx(1015,255,'D 必须等 B 和 C 都结束',25,SUB,374)
 tx(1015,323,'max('+str(b)+', '+str(c)+') = '+str(max(b,c)),36,FG,374)
 tx(1015,396,'关键路径  A → '+('C'if p else'B')+' → D',26,TINT,359)
 tx(1015,466,'总工期 '+str(d)+' 天'+('　+1 天' if p else''),30,AZ,366)
notes={
"1.1.2":[("管理模型","业务怎么判断和处理？"),("信息处理模型","要用哪些数据，如何加工与传递？"),("系统实现条件","哪些设备、人员和组织条件可以支持？")],
"1.1.3":[("应用与资源","信息技术应用　｜　信息资源"),("连接与供给","信息网络　｜　信息技术和产业"),("支持与保障","信息化人才　｜　信息化政策法规和标准规范")],
"1.2.1":[("信息基础设施","通用信息能力　·　数据中心、通信网络"),("融合基础设施","改造既有设施　·　智能交通、智慧能源"),("创新基础设施","公益性科研支持　·　重大科技基础设施")],
"1.2.2":[("网络","连接设备、传递数据"),("数据","为分析与决策提供依据"),("平台","支持分析和应用"),("安全","保护整个生产过程")],
"1.3.2":[("两化融合","信息化与工业化相互促进"),("数据贯通","设计、生产、管理、服务之间共享信息"),("智能制造","从感知、分析、决策走到执行和反馈")],
"1.4.1":[("数字产业化","软件公司提供生产排程工具"),("产业数字化","工厂用排程工具提高生产效率")],
"1.4.4":[("市场","数据要素依法有序流通"),("营商环境","不同规模的企业获得公平参与的机会"),("安全","核对用途、权限，对重要数据加强保护")],
"2.1.1":[("输入与存储","输入设备传入数据　·　存储器保管数据和指令"),("处理","控制器指挥　·　运算器计算"),("输出","把结果交给人使用")],
"2.1.2":[("语法","消息怎样排列？"),("语义","各字段的含义和对应动作是什么？"),("时序","发送的先后和速度怎样配合？")],
"2.1.3":[("存储","存放位置和访问方式"),("数据库","组织、查询和更新业务记录"),("数据仓库","按主题整合历史数据，面向分析与决策")],
"2.1.4":[("保密性","未经授权的人看到了他人资料"),("完整性","记录被意外或违规修改"),("可用性","获得授权的用户无法及时使用服务")],
"2.2.1":[("感知层","识别对象，采集温度等现场信息"),("网络层","传递状态与指令"),("应用层","分析业务规则，决定是否发出报警")],
"2.2.2":[("IaaS  基础设施","获取服务器等计算资源，客户管理操作系统"),("PaaS  平台","使用运行环境，客户管理自己开发的应用"),("SaaS  软件","直接订用应用，通过网络使用功能")],
"2.2.5":[("回归","预测明天卖出多少份"),("分类","根据已有标签判断顾客是否到店"),("聚类","没有现成标签，按特征相似度分组")],
"3.1.1":[("战略一致","投资支持业务目标"),("资源利用","让信息与数据资源产生价值"),("风险管理","识别和应对可能影响业务的风险")],
"3.1.3":[("全局统筹","明确目标与权责"),("价值导向","跟踪收益"),("机制保障","评审与审计"),("创新发展","评估新技术与业务的结合"),("文化助推","把新方法变成共同习惯")],
"3.1.4":[("评估","判断当前和未来的信息技术需要"),("指导","制定政策和方向，指导管理层实施"),("监督","检查绩效与合规情况")],
"3.2.1":[("固有风险","暂不考虑控制，业务本身发生重大错误"),("控制风险","内部控制没有预防或及时发现重大错误"),("检查风险","审计程序没有发现已存在的重大错误")],
"3.2.2":[("属性抽样","付款单有无缺签　→　估计比例"),("变量抽样","单据金额是多少　→　估计总金额")],
"3.2.4":[("组织层面","是否有人负责制定并监督安全策略？"),("一般控制","共用系统的权限和运行环境怎样管理？"),("应用控制","一笔订单提交前要核对哪些字段？")],
"4.1.2":[("业务战略","决定方向"),("组织机制","安排人员、权责与协作"),("信息系统","提供信息能力，三者相互协调")],
"4.1.4":[("事件管理","尽快恢复服务"),("问题管理","找到反复出错的根本原因"),("变更管理","评估、批准、跟踪调整")],
"4.1.5":[("共同起点","定义　→　度量　→　分析"),("DMAIC","改进原有流程　→　改进、控制"),("DMADV","设计新方案　→　设计、验证")],
"5.1.1":[("构件","完成特定职责"),("连接件","组织构件之间的交互"),("组合模式与约束","规定系统如何组织及协作")],
"5.1.4":[("单元测试","单个模块是否正确？"),("集成测试","模块之间能配合吗？"),("系统测试","整体符合系统要求吗？"),("验收测试","能否满足用户约定的需要？")],
"5.1.5":[("持续集成","常合并，自动验证"),("持续交付","使系统随时处于可发布状态"),("持续部署","满足要求后按流程自动发布到生产环境")],
"5.2.1":[("概念模型","对象、属性、联系"),("逻辑模型","有组织的结构和约束"),("物理模型","存储、访问与性能实现")],
"6.2.4":[("项目","完成独特成果"),("项目集","协调关联的工作，取得额外效益"),("项目组合","按战略选择和安排投资"),("运营","持续生产或提供服务")],
"6.4.6":[("可交付成果","自助服务系统"),("成果","用户可以自助办理手续"),("收益","平均等待时间下降"),("价值","节省的时间对各方有多重要？")],
"8.7.3":[("工作绩效数据","指导与管理项目工作　·　实际值"),("工作绩效信息","各项控制过程　·　与标准比较"),("工作绩效报告","监控项目工作　·　综合分析与决策建议")],
"9.6.3":[("项目范围说明书","范围、可交付成果、验收标准、除外责任"),("WBS","按可交付成果逐级分解至工作包"),("WBS 词典","工作包的详细说明、责任、资源和标准")],
"9.7.1":[("指导与管理工作","生成可交付成果"),("控制质量","产生核实的可交付成果"),("确认范围","获得正式验收的可交付成果")],
"10.8.2":[("进度指标","SPI = EV ÷ PV = 80 ÷ 100 = 0.8"),("进度网络","时差是否用尽？影响关键路径吗？"),("压缩选择","赶工关注成本，快速跟进关注返工风险")],
"15.6.2":[("模拟","按时完成的概率有多大？"),("敏感性分析","哪项输入的变化对结果影响最大？"),("决策树","把各条路径的概率和结果放在一起比较")],
"15.7.2":[("威胁","规避　·　转移　·　减轻"),("机会","开拓　·　分享　·　提高"),("二者共用","上报　·　接受")],
"17.3.2":[("高权力 · 高利益","重点管理"),("高权力 · 低利益","令其满意"),("低权力 · 高利益","随时告知"),("低权力 · 低利益","监督")],
"19.2.4":[("提出与初审","① 申请　　　② 初审"),("分析与决定","③ 论证方案　④ 审查"),("落地与检查","⑤ 通知实施　⑥ 监控"),("验证与结束","⑦ 效果评估　⑧ 收尾")],
"24.1.3":[("核实适用条件","法定主体使用财政性资金"),("目录或限额","属于适用的集中采购目录，或达到采购限额"),("确定采购方式","另核程序、授权、数额标准和适用规则")],
"24.1.6":[("集体商标","组织成员使用　·　表示成员身份"),("证明商标","组织外的合格主体使用　·　证明特定品质")],
"26.1":[("request a change","提出一项变更"),("approve the change","批准这项变更"),("implement the change","实施这项变更")],
"26.2":[("范围和主体","Which group?　比较的是哪一群体？"),("数量与比率","count ≠ rate　分母可能改变"),("强度与条件","may ≠ must　可能与必须不可互换")]
}
problems={
 '5.5':[('回退 8 分钟','10:00 − 09:52','8 > RPO 5'),('停机 27 分钟','10:27 − 10:00','27 ≤ RTO 30')],
 '7.4':[('初始投资','180 + (45 − 25)','200 万元'),('增量净效益','(130 − 55) − (92 − 42)','25 万元 / 年'),('静态投资回收期','200 ÷ 25','8 年')],
 '8.10':[('数据','400 次呼叫，失败 20 次','原始记录'),('信息','20 ÷ 400 = 5%','结合阈值判断'),('报告','整合进度、成本和质量等','供决策使用')],
 '10.6.2':[('三角分布','(2 + 5 + 14) ÷ 3','7 天'),('PERT 期望','(2 + 4 × 5 + 14) ÷ 6','6 天'),('标准差','(14 − 2) ÷ 6','2 天')],
 '11.1.3':[('区间已完成占比','(50 − 40) ÷ (60 − 40)','50%'),('挣得进度 ES','2 + 50% × 1','2.5 周'),('时间偏差','2.5 − 3','−0.5 周')],
 '11.5.3':[('分期成本','20 + 50 + 30','100 万元'),('管理储备','单列于基准之外','5 万元'),('项目预算','100 + 5','105 万元')],
 '11.6.2':[('剩余预算','BAC − EV = 200 − 80','120 万元'),('一次性超支','EAC = 100 + 120','220 万元'),('成本效率持续','EAC = 100 + 120 ÷ 0.8','250 万元')],
 '11.7':[('预算价值','实际已完工作按预算计价','EV 48 万元'),('成本偏差','48 − 54','超支 6 万元'),('进度偏差','48 − 60','落后 12 万元')],
 '12.3.2':[('一致性成本','培训 2 + 测试 3','5 万元'),('非一致性成本','返工 4 + 赔偿 6','10 万元'),('质量成本','5 + 10','15 万元')],
 '12.6':[('客户公差','0.8 ≤ 1.5 ≤ 1.6','单次指标合格'),('过程控制界限','1.5 > 1.4','超上控制限'),('行动','排查设备、材料批次与测量','再取样验证')],
 '13.9':[('保健因素','工作条件、工资和制度','减少不满'),('激励因素','成就、认可、责任、成长','增强动力'),('激发力量','目标效价 8 × 期望值 0.6','4.8')],
 '14.6':[('原 6 人','6 × 5 ÷ 2','15 条'),('现 8 人','8 × 7 ÷ 2','28 条'),('新增渠道','28 − 15','13 条')],
 '15.11':[('原期望损失','30% × 20','6 万元'),('租用后总期望支出','2 + 30% × 4','3.2 万元'),('期望节约','6 − 3.2','2.8 万元')],
 '16.3.2':[('自制成本','20 000 + 80 × Q','元'),('外购成本','120 × Q','元'),('两者相等时','20 000 ÷ (120 − 80)','Q = 500 件')],
 '16.7':[('卖方承担','(135 − 120) × 40%','6 万元'),('封顶前','135 + (12 − 6)','141 万元'),('实际付款','min(141, 138)','138 万元')],
 '18.9':[('目标','高峰排队时长','≤ 12 分钟'),('报告','全天平均排队时间','11 分钟'),('缺少数据','同口径的高峰排队时长','尚不能判定')],
 '20.6':[('规格上侧','54 − 50','4 分钟'),('规格下侧','50 − 40','10 分钟'),('Cpk','min(4, 10) ÷ (3 × 2)','约 0.67')],
 '21.3':[('第 1 年末','55 ÷ 1.1','50 万元'),('第 2 年末','55 ÷ 1.1²','约 45.45 万元'),('净现值','−90 + 50 + 45.45','约 5.45 万元')],
 '22.4':[('预约成功率','600 ÷ 800','75%'),('成功者中到场','480 ÷ 600','80%'),('全体申请人中到场','480 ÷ 800','60%')]
}
def logicSteps(content):
 parts=[m for m in re.findall('[^。！？]+[。！？]?',content)if m]
 if len(parts)==1 and len(content)>28:
  marks=[j+1 for j,c in enumerate(content)if c in '，、']
  if marks:
   i=min(marks,key=lambda k:abs(k-len(content)/2))
   if 9<i<len(content)-8:parts=[content[:i],content[i:]]
 while len(parts)>3:
  i=min(range(len(parts)-1),key=lambda i:len(parts[i])+len(parts[i+1]))
  parts[i:i+2]=[parts[i]+parts[i+1]]
 return parts
def talk(u,index,total,t,sub):
 code=u['code'];a=bycode[code]
 raw=u['theory']['text'];head=a.get('key') or ('案例拆解  ·  '+read('caseMeta.json')['titles'][a['chapter']-1])
 begin(dark.copy());ribbon(dict(u,name=head),total,index)
 if code=='1.1.1':bookFour(t)
 elif code in ('10.7.2','10.9'):pageGraph(t,code=='10.9')
 elif code in notes:noteRows(u,notes[code],t)
 elif code in problems:formulaLines(u,problems[code],t)
 else:
  labels=logicSteps(raw)
  gap=12
  available=314-(len(labels)-1)*gap
  h=[max(1,len(wrap(s,33,1032))) for s in labels]
  ys=[(rows*47+(available-47*sum(h))/len(labels))for rows in h]
  if min(ys)<63:
   ys=[(rows*38+(available-38*sum(h))/len(labels))for rows in h]
  y=209
  for i,(v,h)in enumerate(zip(labels,ys)):
   a0=sum(len(x)for x in labels[:i])/len(raw)
   fade=ease((t-.79*a0)/.05)
   cy=y+h*.5;lb=round(h*.5)
   box(56,y,1168,h,DEEP if fade else PANEL,tone(EDGE,SKY,fade),12,2)
   x=103
   if i==len(labels)-1:ico('circle-check-big',x,cy,36 if h>58 else 29,AZ if fade else FOG)
   else:tx(x,cy,'%02d'%(i+1),27,AZ if fade else FOG,55)
   stroke([(148,cy-min(lb-10,18)),(148,cy+min(lb-10,18))],EDGE,2)
   para(177,cy,v,34,1018,h-8,TINT if fade else SUB,0,1.37,'l',lower=19)
   y+=h+gap
 tag='试算'if code in problems else '辨析'if code in notes else'拆解' if a.get('exercise')else '原理'
 ico('pen-line',73,562,25,AZ)
 tx(99,562,tag,21,AZ,148,'l')
 tx(175,562,'·',21,SUB,34)
 msg='请暂停，自己算完再核对。' if code in problems else '跟着板书回想理由，下一页核对答题要点。' if a.get('exercise')else ('对照三张表，回想这一步还需要什么。'if 'process' in a else '合上讲义，用自己的话解释一遍。')
 if 'process'in a:msg='把输入、工具与技术、输出串起来，想想这一步解决什么问题。'
 tx(199,562,msg,22,SUB,971,'l',0)
 box(0,603,1280,117,COAL,COAL,0)
 if sub:tx(640,653,sub,35,WHITE,1184)
 return im

def study(u,index,total,board,k):
 a=bycode[u['code']]
 begin(light.copy());ribbon(u,total,index,1)
 tag=board['tag']
 ico('notebook-pen' if '参考'in tag else 'book-open',77,146,38,BL)
 tx(115,146,tag,25,BL,738,'l')
 tx(1225,146,'暂停可细读',23,DIM,272,'r',0)
 heading,body=board['title'],board['body']
 if a.get('exercise')or '情境题' in tag:
  para(58,227,heading,32,1165,99,TEXT,1,1.38,lower=23)
  box(53,296,1173,339,WHITE,HAIR,12,2)
  para(92,465,body,30,1094,305,TEXT,0,1.46,lower=20)
 else:
  para(55,226,heading,43,1176,109,TEXT,1,lower=23)
  box(53,298,1173,313,WHITE,HAIR,12,2)
  if 'items'in a:
   vals=a['items']
   n=len(vals)
   rows=math.ceil(n/2)if n>4 else n
   h=min(76,278/rows)
   for i,s in enumerate(vals):
    ix=i//rows;iy=i%rows
    x=103+ix*554;y=453+h*(iy-(rows-1)/2)
    rad=7;circle(x,y,rad,BL if i<=k else HAIR)
    tx(x+30,y,s,min(34,round(h*.65)),TEXT if i<=k else DIM,504 if rows<n else 1040,'l',i<=k)
  elif 'targets'in a:
   vals=[s for s,_ in a['targets']];n=len(vals);h=min(74,273/n)
   for i,t in enumerate(vals):
    y=451+h*(i-(n-1)/2)
    circle(106,y,7,BL if i<=k else HAIR)
    tx(136,y,t,min(30,round(h*.69)),TEXT if i<=k else DIM,1050,'l',i<=k)
  else:
   para(96,452,body,35,1086,257,TEXT,0,1.6)
 return im

def saveproof(g,data):
 for i,u in enumerate(data['units']):
  pic=draw(u,i,len(data['units']),.7,next(t for a,b,t in data['subs'] if a>=u['start']/F))
  pic.save('proof/'+u['code']+'d.png')
  if u.get('theory'):
   chunk=next((t for a,b,t in data['subs'] if a>=u['middle']/F and b<=u['pause']/F),'')
   talk(u,i,len(data['units']),.84,chunk).save('proof/'+u['code']+'t.png')
  if u.get('opening'):study(u,i,len(data['units']),u['opening'],99).save('proof/'+u['code']+'open.png')
  for q,board in enumerate(u['boards']):
   study(u,i,len(data['units']),board,99).save('proof/'+u['code']+'s'+str(q)+'.png')
def colors(d,duration):
 out=[];idx=0
 for i in range(duration):
  while idx<len(d)and d[idx][1]<=i/F:idx+=1
  out.append(d[idx][2]if idx<len(d)and d[idx][0]<=i/F else '')
 return out
def vidframes(data):
 subs=colors(data['subs'],data['length'])
 units=data['units'];total=len(units)
 for j,u in enumerate(units):
  start=u['start'];end=u['middle']
  if u.get('opening'):
   lead=u['opening'];still=study(u,j,total,lead,99).tobytes()
   for f in range(start,lead['f1']):yield still
   start=lead['f1']
  step=end-start
  t_old=None;last=None;pic=None
  # Use 12 fps during reveals, reuse encoded source frames on sustained text.
  def fresh(t):
   if u['code']in custom:return True
   if u['code']=='1.1.1':return .37<=t<=.59
   if u['code']in ('9.8.2','10.8.2','10.7.2','15.6.2','15.11','16.3.2'):return True
   if u['diagram']=='network':return t<=.063 or .21<=t<=.355 or .518<=t<=.674 or .76<=t<=.87
   return t<=.064 or .21<=t<=.355 or .518<=t<=.674
  for f in range(start,end):
   t=(f-start)/(step-1)
   if fresh(t)or not pic or subs[f]!=last or (t_old is not None and fresh(t_old)):
    pic=draw(u,j,total,t,subs[f]).tobytes()
    last=subs[f]
   t_old=t
   yield pic
  if u.get('theory'):
   f0=u['theory']['f0'];f1=u['theory']['f1'];last=None
   for f in range(f0,f1):
    t=(f-f0)/(f1-f0-1)
    if last!=(int(t*24),subs[f]):
     last=int(t*24),subs[f]
     pic=talk(u,j,total,t,subs[f]).tobytes()
    yield pic
  for b in u['boards']:
   n=len(bycode[u['code']].get('items',[])or bycode[u['code']].get('targets',[]))or 1;prev=-1
   for f in range(b['f0'],b['f1']):
    k=min(n-1,math.floor((f-b['f0'])*1.45*n/(b['f1']-b['f0'])))
    if k!=prev:
     pic=study(u,j,total,b,k).tobytes()
     prev=k
    yield pic
def poster(g):
 f=read(track/(g+'.json'))
 n=main[g]['chapter']
 u=f['units'][0]
 # Still frame with final state. It uses the unit title and an invitation to solve the question.
 pic=draw(u,0,len(f['units']),.03,'按播放键听讲解')
 thumb=LESSONS/(g.replace('.','-')+'.webp')
 pic.resize((960,540),Image.Resampling.LANCZOS).save(thumb,quality=87,method=4)
def render(g):
 before=time.time()
 poster(g)
 data=read(track/(g+'.json'));f=data['length']
 assert data['section']==g and data['fps']==F
 LESSONS.mkdir(exist_ok=True)
 dur=f/F
 name=g.replace('.','-')
 v=LESSONS/(name+'.mp4')
 src=track/(g+'.mp4')
 n=main[g]['chapter']
 title='知序 · '+titles[n]+' · '+g+' '+main[g]['title']
 args=['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-video_size','1280x720','-framerate',str(F),'-i','-','-i',str(track/(g+'.wav')),'-map','0:v','-map','1:a','-filter_threads','1','-threads','2','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-c:v','libx264','-crf','23','-preset','veryfast','-tune','stillimage','-x264-params','threads=2:lookahead-threads=1:bframes=3:scenecut=0:aq-mode=2:aq-strength=0.6','-g','204','-c:a','aac','-b:a','64k','-ac','1','-metadata','title='+title,'-metadata:s:a:0','language=zho','-metadata:s:a:0','handler_name=普通话讲解','-movflags','+faststart',str(src)]
 p=sp.Popen(args,stdin=sp.PIPE)
 count=0
 try:
  for pic in vidframes(data):
   p.stdin.write(pic);count+=1
 finally:
  p.stdin.close();status=p.wait()
 assert status==0 and count==f,(g,status,count,f)
 report=json.loads(sp.check_output(['ffprobe','-loglevel','error','-show_entries','stream=duration,width,height,codec_name,nb_frames,bit_rate','-of','json',str(src)]))['streams']
 assert [s['codec_name']for s in report]==['h264','aac']
 assert int(report[0]['nb_frames'])==f
 assert all(abs(float(s['duration'])-dur)<.028 for s in report)
 assert src.stat().st_size<24_000_000
 os.replace(src,v)
 shutil.copyfile(track/(g+'.srt'),v.with_suffix('.srt'))
 print('%s  %.1fs  %.2fMB   %d+%d kb/s   %.2fs'%(g,dur,v.stat().st_size/1e6,int(report[0]['bit_rate'])//1000,int(report[1]['bit_rate'])//1000,time.time()-before),flush=True)
 return v.stat().st_size
if __name__=='__main__':
 vs=select(sys.argv[1:])
 if '--proof'in sys.argv:
  for g in vs:saveproof(g,read(track/(g+'.json')))
 else:print('Total',sum(render(g)for g in vs))
