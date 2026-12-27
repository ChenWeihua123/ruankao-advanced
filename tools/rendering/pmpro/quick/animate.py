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
  for b in u['boards']:
   n=len(bycode[u['code']].get('items',[])or bycode[u['code']].get('targets',[]))or 1;prev=-1
   for f in range(b['f0'],b['f1']):
    k=min(n-1,math.floor((f-b['f0'])*1.45*n/(b['f1']-b['f0'])))
    if k!=prev:
     pic=study(u,j,total,b,k).tobytes()
     prev=k
    yield pic
def render(g):
 before=time.time()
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
