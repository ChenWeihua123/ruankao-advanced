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
   for i,attr in enumerate(ls):tx(cx-94,350+i*56,attr,25,fg,False,190,'l')
  if t>.22:
   ln([(332,348),(520,348)],light,3)
   if t>(.30 if key.endswith('-3')else .50):
    poly([(332,348),(357,330),(382,348),(357,366)],'#05070b',fg)
    ln([(332,348),(357,330),(382,348),(357,366),(332,348)],fg,2)
   tx(357,301,'1',24,light);tx(477,301,'1..*',24,light)
  if t>.4:
   ln([(760,348),(948,348)],light,3)
   tx(798,301,'0..*',24,light);tx(922,301,'1',24,light)
  if t>.61:tx(640,518,{'1':'同一道菜可以出现在不同订单中','2':'从订单看明细　每张已提交订单关联一行或多行','3':'实心菱形在整体端　菜品独立存在'}[key[-1]],27,cool)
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
