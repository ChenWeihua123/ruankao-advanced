from PIL import Image,ImageFont,ImageDraw,ImageColor
from functools import lru_cache
import subprocess,json,math,os,sys,re
from pathlib import Path
root=Path(__file__).parent.resolve()
site=Path(os.getenv("DEST","/workspace/sites/ke-du/dist"))
media=site/"media"
W,H=1280,720
fps=16
b='#111b2d'; fg='#f5f8ff'; muted='#a8bde0'; cool='#9bbfff'; blue='#477dff'; line='#344d74'; ink='#17263e'; light='#d8e7ff'
@lru_cache(None)
def font(size,bold):
 return ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-'+('Bold' if bold else 'Regular')+'.ttc',size,index=2)
def rgb(x):return ImageColor.getrgb(x)
def clamp(a):return min(max(a,0),1)
def ease(a):return 1-(1-clamp(a))**3
def mix(x,y,u):return int(x+(y-x)*u)
def interp(p,q,u):return tuple(mix(a,z,u) for a,z in zip(p,q))
def blend(a,z,u):return interp(rgb(a),rgb(z),u)
@lru_cache(1800)
def glyph(text,size,bold,width):
 f=font(size,bold)
 while f.getlength(text)>width and size>12:
  size-=1; f=font(size,bold)
 ww,hh=math.ceil(f.getlength(text))+8,size*2
 im=Image.new("L",(ww,hh))
 ImageDraw.Draw(im).text((ww//2,hh//2),text,anchor='mm',font=f,fill=255)
 box=im.getbbox()
 if not box:return im
 return im.crop((0,max(0,box[1]-2),ww,min(hh,box[3]+2)))
def tx(x,y,text,size,color=fg,bold=True,width=1130,anchor='m'):
 g=glyph(str(text),size,bold,width)
 xx=int(x-g.width/2 if anchor=='m' else x-g.width if anchor=='r' else x)
 im.paste(color,(xx,int(y-g.height/2),xx+g.width,int(y-g.height/2)+g.height),g)
def rect(x,y,w,h,fill=ink,outline=line,r=14,width=2):d.rounded_rectangle([int(x-w/2),int(y-h/2),int(x+w/2),int(y+h/2)],int(r),fill=fill,outline=outline,width=width)
def ball(x,y,r,c):d.ellipse([x-r,y-r,x+r,y+r],fill=c)
def ln(points,c=line,w=3):d.line(points,fill=c,width=w,joint='curve')
def path(a,z,k=1,c=cool,w=3,arrow=True):
 k=clamp(k)
 if k<=0:return
 q=interp(a,z,k);ln([a,q],c,w)
 if k==1 and arrow:
  theta=math.atan2(z[1]-a[1],z[0]-a[0])
  ln([(q[0]-13*math.cos(theta+.55),q[1]-13*math.sin(theta+.55)),q,(q[0]-13*math.cos(theta-.55),q[1]-13*math.sin(theta-.55))],c,w)
 elif k<1:ball(*q,5,c)
def poly(p,fill=cool,stroke=None):
 d.polygon(p,fill=fill)
 if stroke:ln(p+[p[0]],stroke,2)
def icon(x,y,scale=1):
 for j in range(3):
  a,b=34*scale,15*scale
  yy=y+(1-j)*13*scale
  poly([(x-a,yy),(x,yy-b),(x+a,yy),(x,yy+b)],['#3460c2','#789fff','#e2ecff'][j])
def avatar(x,y,t,base):
 ball(x,y,45,'#cfddf7' if base else '#85abff')
 d.pieslice([x-34,y+6,x+34,y+64],195,345,fill=ink)
 ball(x,y-6,21,'#ffddc2')
 d.pieslice([x-24,y-30,x+22,y+9],165,354,fill=ink)
 for i in [-8,8]:ball(x+i,y-5,2.5,ink)
 if t>.2:d.arc([x-6,y-2,x+6,y+6],0,180,ink,2)
def baseimg():
 global im,d
 im=Image.new("RGB",(W,H),b);d=ImageDraw.Draw(im)
 for x in range(16,W,32):
  for y in range(180,550,32):ball(x,y,1,'#243750')
 ln([(60,88),(1220,88)],'#2c415e',2)
 icon(89,46,.76);tx(131,46,'知序',29,fg,True,136,'l');ln([(222,33),(222,60)],line,2)
 return im.copy()
bg=baseimg()
def extend(xs,t):
 m=len(xs)
 for i,x in enumerate(xs):yield x,ease((t-0.04-i*(.53/max(1,m-1)))/.12)
def diagram(kind,a,t,num):
 n=len(a)
 if kind=='duo':
  for i in range(2):
   k=ease((t-.05-.31*i)/.15)
   if not k:continue
   x=364+552*i;y=366+int(24*(1-k));rect(x,y,504,256,ink if not i else '#1a3158',line if not i else '#568cff',20)
   icon(x,y-71,.95);tx(x,y-4,a[2*i],39,fg,True,450)
   tx(x,y+65,a[2*i+1],32,cool,False,454)
 elif kind=='flow':
  stride=1120//n;xs=[640+(i-(n-1)/2)*stride for i in range(n)]
  for i,(s,k) in enumerate(extend(a,t)):
   if not k:continue
   x=xs[i];y=356+int(32*(1-k))
   if i:path((xs[i-1]+stride/2-24,356),(x-stride/2+24,356),k)
   rect(x,y,stride-62,153,ink if i<n-1 else '#21488d',line if i<n-1 else blue)
   tx(x,y-30,'%02d'%(i+1),27,cool,True);tx(x,y+21,s,34,fg,True,stride-84)
  if a[0]=='启动' and t>.67:
   ln([(xs[0],448),(xs[0],471),(xs[-1],471),(xs[-1],448)],cool,2);tx(640,503,'过程组可交叠、重复，监控贯穿全过程',26,light)
 elif kind=='matrix':
  cols=5 if n==10 else 3 if n in (5,6,3) else 2
  rows=math.ceil(n/cols)
  for i,(s,k) in enumerate(extend(a,t)):
   if not k:continue
   col,row=i%cols,i//cols
   stride=min(1100//cols,400)
   x=640+(col-(min(n-row*cols,cols)-1)/2)*stride;y=357+(row-(rows-1)/2)*143+int(28*(1-k))
   rect(x,y,stride-18,120,ink if k==1 else '#2753a0',line if k==1 else cool)
   tx(x,y-24,'0'+str(i+1) if i<9 else str(i+1),21,cool)
   tx(x,y+20,s,33,fg,True,stride-44)
 elif kind=='quiz':
  for i,k in enumerate([ease((t-.04)/.15),ease((t-.25)/.15),ease((t-.54)/.13)]):
   if not k:continue
   x=640-34*(1-k);y=244+115*i
   rect(x,y,891,92,ink if i<2 else '#204485',line if i<2 else '#81adff',15)
   ball(x-379,y,26,blue if i==2 else '#2a456c');tx(x-379,y,'✓' if i==2 else str(i+1),28)
   tx(x-318,y,a[i],36,fg,True,694,'l')
 elif kind=='math':
  tx(640,233,a[2],32,cool)
  tx(640,315+int(20*(1-ease(t/.1))),a[0],60,fg,True,1000)
  k=ease((t-.21)/.22)
  if k:rect(640,380,max(4,650*k),4,line,None,1)
  k=ease((t-.42)/.13)
  if k:
   tx(640,463,a[1],int(53+20*k),cool,True,980)
  elif t>.13:tx(640,460,'?',60,muted)
 elif kind=='phone':
  for i in range(2):
   k=ease((t-.02-i*.29)/.14)
   if not k:continue
   x=220 if not i else 1060;y=270+161*i+int(25*(1-k))
   avatar(x,y,k,i);tx(x,y+70,a[2*i],23,cool,True,183)
   w=min(max(310,36*len(a[2*i+1])+92),730)
   xx=(x+79+w/2 if not i else x-79-w/2)
   rect(xx,y,w,106,'#243a5c' if not i else '#355eca',None,22)
   tx(xx,y,a[2*i+1],36,fg,True,w-45)
  if len(a)>4 and t>.63:tx(376,492,a[4],28,cool)
 elif kind=='bars':
  keys,values=zip(*(i.split(':') for i in a));values=[float(i) for i in values];mx=max(values)
  step=300/n
  for i,(s,v) in enumerate(zip(keys,values)):
   k=ease((t-i*.11-.025)/.25)
   if not k:continue
   y=350+(i-(n-1)/2)*step;tx(374,y,s,30,light,True,275,'r')
   rect(730,y,620,40,'#243651',None,8)
   w=max(10,int(620*v/mx*k));rect(420+w/2,y,w,40,[blue,'#a6c7ff','#6d98f8',blue][i],None,8)
   tx(443+w,y,f'{v:g}',34,fg,True,152,'l')
 elif kind=='tree':
  ps=[(640,220),(285,355),(640,355),(995,355),(862,483),(1110,483)]
  if a[0]=='订单':ps=[(640,220),(302,350),(302,475),(931,350),(794,475),(1064,475)]
  for i,(s,k) in enumerate(extend(a,t)):
   if not k:continue
   if i:
    parent=[0,0,0,0,3,3][i] if a[0]!='订单' else [0,0,1,0,3,3][i]
    start,end=ps[parent],ps[i]
    path((start[0],start[1]+37),(end[0],end[1]-38),k,cool,3,False)
   rect(*ps[i],266 if i<4 else 228,74,'#214988' if i==0 else ink,line)
   tx(*ps[i],s,31,fg,True,213)
 elif kind=='network':
  ps=[(236,353),(611,245),(611,461),(1020,353)]
  for j,(s,e) in enumerate([(0,1),(1,3),(0,2),(2,3)]):
   path(ps[s],ps[e],ease((t-.07-j*.09)/.17),cool if j<2 else line,6,False)
  for i,p in enumerate(ps):
   if t>.015+.09*i:
    rect(*p,215,85,'#21468b' if i!=2 else ink,cool if i!=2 else line,17)
    tx(*p,['设计','开发','数据','联调'][i]+' '+a[i]+' 天',31)
  if num==1 and t>.5:
   tx(939,218,'共 9 天',30,cool);tx(939,485,'共 7 天',30,muted)
 elif kind=='orbit':
  ps=[(640,204),(905,253),(1055,358),(910,467),(640,521),(370,467),(225,358),(375,253)]
  tx(640,355,'价值',49,cool)
  for i,(s,k) in enumerate(extend(a,t)):
   if k:
    x,y=ps[i];path((640+(x-640)*.23,357+(y-357)*.25),(x,y),k,line,2,False)
    rect(x,y,225,66,'#224585' if k<1 else ink,line)
    tx(x,y,s,29,fg,True,205)
 elif kind=='table':
  for i in range(3):
   k=ease((t-.03-i*.19)/.13)
   if not k:continue
   for j in range(3):
    x=640+(j-1)*305;y=360+(i-1)*100+21*(1-k);rect(x,y,301,96,'#2552a3' if i==0 else ink,None,5)
    tx(x,y,a[3*i+j],33,cool if i and j==2 else fg)
 elif kind=='city':
  x,y=375,468
  def p(m,n,z):return (x+(m-n)*.96,y+(m+n)*.385-z*.83)
  def floor(w,h,z,q,a1,a2,a3):
   A,B,C,D=[p(m*w,n*h,z) for m,n in [(-1,-1),(1,-1),(1,1),(-1,1)]]
   poly([B,C,(C[0],C[1]+q),(B[0],B[1]+q)],a2)
   poly([C,D,(D[0],D[1]+q),(C[0],C[1]+q)],a3)
   poly([A,B,C,D],a1)
  floor(146,98,27,13,'#334e79','#294472','#213450')
  for i in range(4):
   k=ease((t-i*.07)/.21)
   if not k:continue
   z=79+i*51+int(46*(1-k))
   floor(111,79,z,51,'#8eafff','#234886','#4679e4')
   for m in range(-96,110,22):ln([p(m,79,z-10),p(m,79,z-40)],light,7)
   for m in range(-67,76,21):ln([p(111,m,z-10),p(111,m,z-40)],cool,5)
   floor(119,87,z+7,9,'#d6e6ff','#81aaff','#afcfff')
   if i==3:floor(69,45,z+14,6,'#a4c5ff','#607bac','#7b9cd9')
  for i,(s,k) in enumerate(extend(a,t)):
   if k:
    xx=766+int((1-k)*34);yy=248+i*111;ball(xx,yy,8,blue)
    if i:ln([(xx,yy-91),(xx,yy-20)],line)
    tx(xx+40,yy,s,38,fg,True,359,'l')
 else:raise ValueError(kind)
def captions(s):
 if len(s)<=24:return [s]
 n=len(s)
 mids=sorted([i+1 for i,v in enumerate(s) if v in '，。？；！' and 8<i<n-9],key=lambda i:abs(i-n*.5))
 k=mids[0] if mids and abs(mids[0]-n*.5)<7 else n//2
 return [s[:k],s[k:]]
def specialty(ep,num,t):
 key=ep['id']+'-'+str(num)
 def node(x,y,s,w=184,h=77,fill=ink,outline=cool,sz=30):
  rect(x,y,w,h,fill,outline,6);tx(x,y,s,sz,fg,True,w-16)
 def circ(x,y,s,r=82):
  d.ellipse((x-r,y-r,x+r,y+r),'#1b355a',cool,3)
  for j,line1 in enumerate(s.split('/')):tx(x,y+(j-(len(s.split('/'))-1)/2)*37,line1,28,fg,True,r*1.69)
 def box(x,y,w,h,s):
  d.rounded_rectangle([x,y,x+w,y+h],12,ink,line,2)
  tx(x+22,y+34,s,24,muted,True,w-20,'l')
 def link1(a,z,txt,at,off=-32):
  k=ease((t-at)/.15)
  if k:
   path(a,z,k,cool,3)
   tx((a[0]+z[0])/2,(a[1]+z[1])/2+off,txt,23,cool,True,abs(z[0]-a[0])-7)
 def umlUse(x,y,name):
  d.ellipse((x-149,y-60,x+149,y+60),'#1c345e',cool,3)
  tx(x,y,name,29,fg,True,247)
 def stick(x,y,name):
  d.ellipse((x-19,y-67,x+19,y-29),None,light,4)
  ln([(x,y-29),(x,y+15)],light,4);ln([(x-31,y-11),(x+31,y-11)],light,4)
  ln([(x-29,y+52),(x,y+13),(x+29,y+52)],light,4);tx(x,y+89,name,24,light,True,212)
 def dashed(a,z,k,head=False):
  L=math.dist(a,z)
  for j in range(0,int(L*k),17):
   ln([interp(a,z,j/L),interp(a,z,min(1,(j+9)/L))],cool,3)
  if k==1 and head:
   dx=1 if z[0]>a[0] else -1
   ln([(z[0]-15*dx,z[1]-8),z,(z[0]-15*dx,z[1]+8)],cool,3)
 if key in ['sa10a-0','sa10a-1']:
  node(178,354,'学生')
  if t>.08:node(1106,354,'支付平台')
  if t>.14:circ(640,354,'0/点餐系统',99)
  link1((270,327),(541,327),'订单信息',.21)
  link1((541,381),(270,381),'取餐凭证',.43,32)
  link1((739,327),(1014,327),'支付请求',.32)
  link1((1014,381),(739,381),'支付结果',.56,32)
  if t>.7:tx(640,507,'外部实体用矩形表示，箭头表示数据流',26,light)
 elif key=='sa10a-2':
  node(146,277,'学生',151,68);node(1130,462,'支付平台',171,68)
  if t>.02:circ(467,277,'1/登记订单',76)
  if t>.15:circ(901,277,'2/确认支付',76)
  if t>.29:circ(467,465,'3/通知取餐',76)
  link1((221,277),(390,277),'订单信息',.08)
  link1((543,277),(825,277),'待支付订单',.20)
  k=ease((t-.29)/.20)
  if k:
   path((946,342),(1066,425),k)
   tx(1126,358,'支付请求',22,cool)
  link1((1043,461),(905,461),'支付结果',.38,32)
  if t>.4:path((905,461),(905,354),ease((t-.40)/.16))
  if t>.48:
   k=ease((t-.48)/.16);path((830,307),(536,438),k);tx(649,337,'已支付订单',23,cool)
  link1((391,465),(147,465),'取餐凭证',.60,33)
  if t>.62:path((147,465),(147,311),ease((t-.62)/.15))
 elif key in ['sa11b-1','sa11b-2','sa11b-3']:
  box(248,206,797,319,'点餐系统')
  stick(133,354,'学生')
  if key=='sa11b-1':
   if t>.11:umlUse(613,310,'提交订单');ln([(176,344),(465,310)],light,3)
   if t>.34:umlUse(672,454,'确认支付');node(1157,448,'支付平台',171,78,ink,cool,25);ln([(821,454),(1072,450)],light,3)
   if t>.58:ln([(176,354),(523,455)],light,3)
  else:
   inc=key.endswith('-2');a,b=('提交订单','核验库存')if inc else('结算订单','使用优惠券')
   umlUse(430,367,a);ln([(166,354),(281,367)],light,3)
   if t>.19:umlUse(863,367,b)
   if t>.37:
    tx(647,328,'«include»'if inc else'«extend»',23,cool)
    dashed((579,367)if inc else(714,367),(714,367)if inc else(579,367),ease((t-.37)/.27),True)
   if t>.7:tx(644,478,'必需行为　从基础用例指向被包含用例'if inc else'条件行为　从扩展用例指向基础用例',24,light)
 elif key in ['sa11c-1','sa11c-2','sa11c-3']:
  for j,(cx,label,ls) in enumerate([(212,'订单',['订单号','下单时间']),(640,'订单明细',['数量','成交单价']),(1068,'菜品',['菜品号','当前单价'])]):
   if t<.01+.095*j:continue
   box(cx-120,245,240,215,label);ln([(cx-120,310),(cx+120,310)],line,2)
   for i,attr in enumerate(ls):
    hide=key=='sa11c-1' and j==1 and t<.48
    name=('？' if hide else (attr+'　'+['2 份','10 元'][i] if key=='sa11c-1' and j==1 else attr))
    tx(cx-94,350+i*56,name,25,cool if key=='sa11c-1' and j==1 else fg,False,190,'l')
  if t>.22:
   ln([(332,348),(520,348)],light,3)
   if t>(.30 if key.endswith('-3')else .50):
    poly([(332,348),(357,330),(382,348),(357,366)],'#05070b',fg)
    ln([(332,348),(357,330),(382,348),(357,366),(332,348)],fg,2)
   tx(357,301,'1',24,light);tx(477,301,'1..*',24,light)
  if t>.4:
   ln([(760,348),(948,348)],light,3)
   tx(798,301,'0..*',24,light);tx(922,301,'1',24,light)
  if t>.61:tx(640,518,{'1':'订单明细　2 份 × 10 元／份 ＝ 20 元','2':'从订单看明细　每张已提交订单关联一行或多行','3':'实心菱形在整体端　菜品独立存在'}[key[-1]],27,cool)
 elif key=='sa11d-0':
  ball(97,356,15,light);path((112,356),(163,356),1)
  for j,s in enumerate(['待付款','已付款','制作中','已完成']):
   k=ease((t-.145*j)/.13)
   if k:
    x=260+277*j;rect(x,356,194,101,ink,cool,25);tx(x,356,s,30)
    if j:path((x-180,356),(x-97,356),k)
    if j:tx(x-138,265 if j!=2 else 453,['','收到付款','开始制作','取餐成功'][j],23,light)
 elif key=='sa11d-1':
  rect(249,352,200,112,ink,cool,30);tx(249,352,'待付款',30)
  if t>.16:rect(1031,352,200,112,ink,cool,30);tx(1031,352,'已付款',30)
  path((349,352),(931,352),ease((t-.26)/.3))
  if t>.21:tx(640,271,'支付成功 [金额相符] ／ 记录流水',31,cool,True,560)
  if t>.55:tx(640,479,'事件　[守卫条件]　／　动作',33,light)
 elif key=='sa11d-3':
  xs=[143,463,792,1126]
  for x,label in zip(xs,['学生','点餐界面','订单服务','支付平台']):
   node(x,231,label,181,67,ink,cool,25)
   dashed((x,265),(x,540),1)
  for i,(start,end,label) in enumerate([(0,1,'提交订单'),(1,2,'创建订单'),(2,3,'申请支付'),(3,2,'支付结果'),(2,1,'状态更新'),(1,0,'显示结果')]):
   k=ease((t-.06-i*.112)/.115);y=318+42*i
   if k:
    a=(xs[start],y);z=(xs[end],y)
    if i<3:path(a,z,k)
    else:dashed(a,z,k,True)
    tx((xs[start]+xs[end])/2,y-21,label,23,light)
 else:return False
 return True

def frame(ep,scene,t,num):
 global im,d
 im=bg.copy();d=ImageDraw.Draw(im)
 tx(245,48,ep['title'],25,muted,True,739,'l')
 tx(1220,47,f"{num+1:02d}   /   {len(ep['scenes']):02d}",25,cool,True,177,'r')
 tx(640,142,scene['heading'],47)
 if not specialty(ep,num,t):diagram(scene['kind'],scene['args'],t,num)
 c=scene['caption']
 lines=captions(c)
 for i,s in enumerate(lines):tx(640,625+(i-(len(lines)-1)*.5)*48,s,34,fg,False,1160)
 y=566;n=len(ep['scenes']);sep=1160/n
 for j in range(n):
  start=60+sep*j
  ln([(start,y),(start+sep-7,y)],blue if j<num else line,4)
  if j==num:ln([(start,y),(start+(sep-7)*t,y)],cool,4)
 return im
def episodes():
 eps=[]
 for row in (root/'episodes.txt').read_text().strip().splitlines():
  if not row.strip():continue
  if row.startswith('#'):
   id,title,sub=row[2:].split('|');ep={'id':id,'title':title,'sub':sub,'seconds':0,'scenes':[]};eps.append(ep)
  else:
   kind,heading,vs,caption=row.split('|');secs=round(max(6.5,len(caption)/4.9+1)*2)/2
   ep['scenes'].append(dict(kind=kind,heading=heading,args=vs.split('/'),caption=caption,fromSec=ep['seconds'],seconds=secs))
   ep['seconds']+=secs
 return eps
def render(ep):
 out=media/(ep['id']+'.mp4')
 proc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-vcodec','rawvideo','-s','1280x720','-pix_fmt','rgb24','-r',str(fps),'-i','-','-c:v','libx264','-preset','veryfast','-threads','2','-crf','23','-g',str(fps*4),'-pix_fmt','yuv420p','-movflags','+faststart',str(out)],stdin=subprocess.PIPE)
 for j,s in enumerate(ep['scenes']):
  frames=int(fps*s['seconds'])
  for f in range(frames):
   proc.stdin.write(frame(ep,s,f/frames,j).tobytes())
 proc.stdin.close();assert proc.wait()==0
 print(out.name,ep['seconds'],out.stat().st_size,flush=True)
if __name__=='__main__':
 eps=episodes()
 if 'preview' in sys.argv:
  for ep in eps:
   for j,s in enumerate(ep['scenes']):
    frame(ep,s,.87,j).resize((640,360),Image.Resampling.LANCZOS).save(root/(s['kind']+'.png'))
  for j,s in enumerate(eps[0]['scenes']):frame(eps[0],s,.92,j).save(root/f'pm6-{j}.png')
  print(len(eps),sum(e['seconds'] for e in eps))
 elif 'all' in sys.argv:
  (site/'data/videos.js').write_text("const videos="+json.dumps(eps,ensure_ascii=False,separators=(',',':'))+';\n')
  import multiprocessing as mp
  with mp.Pool(2) as pool:pool.map(render,eps,chunksize=1)
 else:
  for ep in eps:
   if ep['id'] in sys.argv:render(ep)
