function scanTag(x,y,s=1,c=OCEAN){
 local(x,y,()=>{box(-64,-43,128,88,7,W,INK,3);
  let i=0;for(let p=-49;p<47;){let bw=[3,6,3,9,3,4,7,4][i%8];box(p,-24,bw,46,0,INK);p+=bw+3+(i++%3)}
  for(let j=0;j<7;j++)box(-50+j*15,27,9,4,2,c);
  let v=sin(secs*3.8)*31;line(-73,v,74,v,RED,5)
 },s)
}
function balanceIcon(x,y,s=1,c=OCEAN){
 local(x,y,()=>{line(0,45,0,-49,INK,7);line(-34,51,34,51,INK,9);let t=sin(secs*2.1)*.13;
  local(0,-32,()=>{line(-59,0,59,0,c,8);disk(0,0,10,GOLD);
   for(let j of [-1,1])local(j*47,1,()=>{chain([-21,43,0,0,21,43],c,3);arc(0,43,23,0,1,c,7);line(-26,43,26,43,c,5)},1,-t)
  },1,t)
 },s)
}
function queueIcon(x,y,s=1,c=OCEAN){
 local(x,y,()=>{for(let i=0;i<3;i++){let p=-41+i*40,d=sin(secs*3-i)*4;
  disk(p,-17+d,15,i===2?TEAL:c);box(p-18,1+d,36,40,16,i===2?TEAL:c);
  line(p-7,31+d,p-7,48,INK,7);line(p+7,31+d,p+7,48,INK,7)}
  arrow(-48,-48,52,-48,INK,5,10)
 },s)
}
function hourglass(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  let r=(secs*.16)%1;
  poly([-32,-50,32,-50,5,0,32,52,-32,52,-5,0],W,INK,4);
  let d=1-r;poly([-23*d,-39*d,23*d,-39*d,0,1],GOLD);poly([-24,46,24,46,0,45-r*37],GOLD);
  line(0,0,0,38-(r*28),GOLD,3);line(-41,-52,41,-52,c,9);line(-41,53,41,53,c,9)
 },s)
}
function pinwheel(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  for(let i=0;i<4;i++){
   local(0,0,()=>{arc(0,0,44,-.5,-.1,[INK,TEAL,GOLD,c][i],8);
   poly([40,-23,54,-9,32,-8],[INK,TEAL,GOLD,c][i])},1,i*PI*.5+secs*.42)
  }
  disk(0,0,23,W);tick(0,0,21,SEA)
 },s)
}
function puzzle(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  for(let i of [-1,1]){
   let t=(1-plus(.1,.7))*13;
   local(i*(t+2),0,()=>{
    box(i<0?-54:0,-37,54,76,7,i<0?c:TEAL);
    if(i>0)disk(0,0,15,c);
    disk(i*29,i<0?-38:38,14,i<0?c:TEAL)
   })
  }
 },s)
}
function gantt(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  box(-60,-48,121,98,8,W,INK,4);box(-60,-47,120,20,3,c);
  for(let q=-2;q<=2;q++)line(19*q,-26,19*q,45,SKY,2)
  for(let i=0;i<3;i++)box(-51+i*27,-17+20*i,42*plus(i*.2,.4),12,4,[OCEAN,GOLD,TEAL][i])
  for(let p of [-1,1])line(p*33,-55,p*33,-41,INK,6)
 },s)
}
function agenda(x,y,s=1,c=OCEAN,txt='1'){
 local(x,y,()=>{
  box(-49,-46,98,94,9,W,INK,4);box(-49,-45,98,23,4,c);
  for(let i of [-1,1])line(i*24,-54,i*24,-38,INK,6);
  ftext(txt,0,11,40,INK,true,'center',80)
 },s)
}
function courier(x,y,s=1,c=TEAL){
 local(x,y,()=>{
  box(-57,-32,78,55,6,c);poly([22,-18,43,-18,67,6,67,24,21,24],INK);box(29,-9,14,16,2,W);
  for(let j of [-1,1]){disk(j*36,26,15,CHAR);disk(j*36,26,6,W)}
  arrow(-43,-5,5,-5,W,6,11)
 },s)
}
function compassRose(x,y,s=1,c=OCEAN){
 local(x,y,()=>{poly([-52,36,0,-52,56,36,18,28,0,49,-18,28],c);line(0,-46,0,42,SKY,4);spark(41,-27,13,GOLD)},s,secs*.35)
}
function lemon(x,y,s=1,c=GOLD){
 local(x,y,()=>{disk(0,0,48,c);spark(-12,-16,17,W);disk(16,18,8,ORANGE)},s)
}
function shop(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  box(-58,-39,116,95,6,W,INK,4);
  box(-49,-1,53,39,3,SKY);box(13,-1,33,57,4,INK);disk(23,26,3,GOLD);
  poly([-66,-24,-48,-53,48,-53,66,-24],c);
  for(let i=-2;i<=2;i++){
   box(i*26-13,-26,26,23,10,i%2?c:ORANGE);
   poly([i*26-13,-23,i*19-10,-54,i*19+9,-54,i*26+13,-23],i%2?c:ORANGE)
  }
 },s)
}
function stamp(x,y,s=1,c=TEAL){
 local(x,y,()=>{box(-50,19,100,20,5,INK);box(-40,5,80,23,9,c);
  box(-14,-34,28,51,12,INK);disk(0,-33,23,c);
  box(-43,46,86,7,3,c)
 },s)
}
function camera(x,y,s=1,c=INK){
 local(x,y,()=>{box(-62,-36,124,84,11,c);box(-41,-48,53,20,6,c);disk(-3,6,34,W);disk(-3,6,27,OCEAN);disk(-3,6,16,INK);disk(-9,-2,7,'#ffffffab');disk(45,-21,5,RED)},s)
}
function pot(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  box(-52,-4,104,53,20,c);line(-68,-1,68,-1,INK,9);let ty=5*hover();
  local(0,ty-7,()=>{arc(0,0,33,1,2,INK,6);box(-46,-8,92,11,5,INK);disk(0,-34,8,INK)});
  for(let i=-1;i<=1;i+=2)bez(i*33,-33,i*33-10,-47,i*33+8,-48,i*33,-64,STEEL,4)
 },s)
}
function cup(x,y,s=1,c=GOLD){
 local(x,y,()=>{
  for(let i of [-1,1])disk(i*39,-26,18,null,ORANGE,7);
  z.beginPath();z.moveTo(-38,-50);z.lineTo(38,-50);z.quadraticCurveTo(41,12,0,20);z.quadraticCurveTo(-41,12,-38,-50);fill(c);
  box(-6,15,12,32,5,ORANGE);box(-32,38,64,17,6,INK);
  spark(0,-19,20,W);spark(58,-52,8+hover()*2,ORANGE)
 },s)
}
function leaflet(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  box(-56,-44,112,90,7,W,INK,4);box(-48,-35,96,17,4,c);box(-45,-10,41,27,4,SKY);bars(5,-10,42,STEEL);line(-44,27,-8,27,STEEL,6)
 },s)
}
function fabric(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  for(let i=0;i<3;i++){let yy=-50+i*34;box(-58,yy,116,30,5,i===1?c:INK);disk(-43,yy+15,7,i===1?GOLD:AQUA);line(-25,yy+14,39,yy+14,W,4)}
 },s)
}
function folder(x,y,s=1,c=GOLD){
 local(x,y,()=>{box(-60,-41,120,85,7,INK);box(-58,-52,55,28,7,INK);sheet(4,-14,.68,c);poly([-61,42,-72,-16,72,-16,61,42],c);box(-45,2,43,13,3,W)},s)
}
function checklist(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  box(-48,-56,96,114,8,W,INK,4);box(-22,-65,44,20,6,c);
  for(let i=0;i<3;i++){
   box(-36,-32+i*27,18,18,4,SKY);line(-6,-23+i*27,32,-23+i*27,c,6);
   if(secs>i*.46)tick(-27,-25+i*27,17,SEA)
  }
 },s)
}
function pin(x,y,s=1,c=GOLD){local(x,y,()=>{poly([-23,-44,23,-44,14,8,26,19,-26,19,-14,8],c);line(0,20,0,55,INK,5);box(-31,-48,62,11,4,INK)},s,.29)}
function rocket(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  poly([-10,22,10,22,0,48+5*hover(2)],ORANGE);
  poly([-13,-1,-36,30,-11,24,11,24,36,30,13,-1],INK);
  z.beginPath();z.moveTo(0,-62);z.bezierCurveTo(-28,-38,-24,1,-14,26);z.lineTo(14,26);z.bezierCurveTo(24,1,28,-38,0,-62);fill(c);
  disk(0,-23,12,W);disk(0,-23,8,SKY)
 },s,.5)
}
function hammer(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  box(-7,-8,14,62,5,'#b86a39');
  box(-36,-29,72,31,7,c);box(-46,-39,12,51,4,INK);box(34,-39,12,51,4,INK)
 },s,-.34+.2*hover())
}
function fieldbook(x,y,s=1,c=OCEAN){
 local(x,y,()=>{
  box(-63,-56,126,112,8,INK);line(0,-38,0,42,W,4);
  for(let q of [-1,1]){local(q*33,0,()=>{box(-29,-45,58,87,7,W);bars(-20,-28,40,q>0?c:STEEL);box(-20,26,29,6,3,GOLD)},1,0,1)}
 },s)
}
function cursorIcon(x,y,s=1,c=OCEAN){local(x,y,()=>{poly([-31,-46,45,9,6,11,20,44,2,51,-12,17,-34,43],c,W,5)},s)}
function connection(x,y,s=1,c=OCEAN){
 local(x,y,()=>{for(let i of [-1,1]){
   local(i*25,-i*18,()=>{box(-41,-20,82,40,20,null,i===-1?c:INK,11)},1,-.67)
  }
  line(-18,14,18,-14,TEAL,11)
 },s)
}
function terminal(x,y,s=1,c=OCEAN,n=0){
 local(x,y,()=>{monitor(0,-7,.8,INK);
  for(let i=0;i<3;i++)box(-47,-34+16*i,80*(1-.15*i)*(.62+.38*plus(.23*i)),7,3,i===0?c:SKY);
  if(n===1)cursorIcon(28+8*hover(),8,.34,c);if(n===2){disk(40,16,22,SEA);tick(40,16,21,W)}
 },s)
}
function umbrella(x,y,s=1,c=OCEAN){
 local(x,y,()=>{arc(0,0,54,1,2,c,5);poly([-55,0,-39,-38,0,-54,40,-37,55,0,27,-7,0,0,-27,-7],c);line(0,0,0,38,INK,6);arc(-12,36,12,0,1,INK,6);for(let j of [-1,0,1])water(j*43,-74+hover(1.1,j)*8,.19,TEAL)},s)
}
function cone(x,y,s=1,c=ORANGE){
 local(x,y,()=>{poly([-40,39,-12,-47,12,-47,40,39],c);poly([-26,-3,-20,-20,20,-20,26,-3],W);poly([-36,27,-30,10,30,10,36,27],W);box(-55,34,110,17,5,INK)},s)
}
function dial(x,y,s=1,c=OCEAN){
 local(x,y,()=>{arc(0,15,54,1,2,'#aac4e5',16);arc(0,15,54,1,1.67,c,16);arc(0,15,54,1.76,2,ORANGE,16);let t=-1.37+hover(.53)*.47;
  line(0,15,cos(t)*42,15+sin(t)*42,INK,7);disk(0,15,10,INK);line(-39,43,39,43,INK,7)
 },s)
}
function warningIcon(x,y,s=1,c=GOLD){
 local(x,y,()=>{poly([0,-56,61,45,-61,45],c,INK,6);box(-5,-19,10,35,4,INK);disk(0,29,6,INK)},s)
}
function signalDots(x,y,s=1,c=OCEAN,active=true){
 local(x,y,()=>{for(let j=0;j<5;j++)box(-51+j*21,-5-11*j,14,37+j*11,5,(active||j<2)?c:pl[3])},s)
}
const glyphMap={
 '书':(s,c)=>bookicon(0,0,s,c,-.1),'册':s=>bookstack(0,52,s,4,true),'图':s=>fieldbook(0,0,s),
 '报':(s,c)=>leaflet(0,0,s,c),'表':(s,c)=>sheet(0,0,s,c),'签':(s,c)=>sheet(0,0,s,c,true),'检':(s,c)=>checklist(0,0,s,c),
 '笔':s=>pencil(0,0,s),'印':(s,c)=>stamp(0,0,s,c),'章':(s,c)=>stamp(0,0,s,c),'档':s=>folder(0,0,s),
 '锁':(s,c)=>keyhole(0,-9,s,c),'开':(s,c)=>keyhole(0,-9,s,c,true),'盾':(s,c)=>shield(0,0,s,c),'隐':(s,c)=>keyhole(0,-5,s,c),
 '校':(s,c)=>tower(0,40,.78*s,c),'院':(s,c)=>hospital(0,0,s*.83,c),'店':(s,c)=>shop(0,0,s*.89,c),'厂':(s,c)=>factory(0,6,s*.85,c),
 '车':(s,c)=>courier(0,0,s,c),'巴':(s,c)=>truck(0,31,s*.43,c,1,true),'站':s=>busstop(0,-3,s),'桥':(s,c)=>roadbridge(0,0,.68*s,c),
 '地':s=>locationPin(0,0,s),'灯':s=>traffic(0,0,s*.86,secs%4>2?0:2),'邮':(s,c)=>mail(0,-6,s,c,false),'信':(s,c)=>mail(0,1,s,c,true),
 '卡':(s,c)=>cardstrip(0,0,s,c),'票':(s,c)=>ticket(0,0,s,c),'货':s=>packet(0,5,s),'箱':s=>packet(0,5,s),
 '光':s=>bulb(0,0,s),'脑':(s,c)=>neural(0,0,s,c),'手':(s,c)=>phone(0,0,s,c),'机':(s,c)=>terminal(0,0,s,c,1),
 '标':(s,c)=>target(0,0,s,c),'服':(s,c)=>servers(0,0,s,c),'数':(s,c)=>database(0,0,s,c),'扫':s=>scanTag(0,0,s),
 '云':(s,c)=>{cloud(0,6,s*1.13,c);arrow(0,18,0,-18,W,6,13)},'网':(s,c)=>satellite(0,0,s,c),'链':(s,c)=>connection(0,0,s,c),
 '感':s=>therm(0,0,s*.83,.48+.19*hover()),'温':s=>therm(0,0,s*.86,.52+.22*hover()),'问':s=>question(0,0,s),
 '水':s=>water(0,0,s),'果':s=>fruit(0,0,s),'坏':s=>fruit(0,0,s,RED,true),'餐':(s,c)=>pot(0,0,s,c),
 '包':s=>bread(0,0,s),'饼':s=>pizza(0,0,s,1+.9*hover(.69)),'糕':s=>cake(0,0,s),'茶':(s,c)=>coffee(0,5,s*.89,c),
 '境':(s,c)=>vr(0,0,s,c),'照':(s,c)=>camera(0,0,s,c),'座':s=>plant(0,57,s),'图表':(s,c)=>chartIcon(0,0,s,c),
 '算':(s,c)=>abacus(0,0,s,c),'钱':s=>coins(0,-3,s),'量':(s,c)=>balanceIcon(0,0,s,c),'度':(s,c)=>dial(0,0,s,c),
 '表盘':(s,c)=>dial(0,0,s,c),'向':s=>compass(0,0,s,.74+.38*hover(.69)),'路':(s,c)=>signboard(0,0,s,c),
 '组':(s,c)=>people(0,0,s),'人':s=>people(0,0,s),'队':(s,c)=>queueIcon(0,0,s,c),'工':(s,c)=>cog(0,0,s,c),
 '钟':s=>clock(0,0,54*s,.02+secs*.064),'历':(s,c)=>agenda(0,0,s,c,'12'),'期':(s,c)=>gantt(0,0,s,c),'时':(s,c)=>hourglass(0,0,s,c),
 '环':(s,c)=>pinwheel(0,0,s,c),'拼':(s,c)=>puzzle(0,0,s,c),'奖':s=>cup(0,0,s),'旗':s=>flag(0,0,s),
 '放':(s,c)=>rocket(0,0,s,c),'查':(s,c)=>magnify(0,0,s,c),'雨':(s,c)=>umbrella(0,8,.86*s,c),'险':s=>warningIcon(0,0,s),
 '法':(s,c)=>hammer(0,0,s,c),'挡':s=>cone(0,0,s),'改':s=>pencil(0,0,s),'管':(s,c)=>bag(0,0,s,c),
 '圈':(s,c)=>neural(0,0,s,c),'核':s=>shield(0,0,s,SEA),'对':s=>{disk(0,0,47,SEA);tick(0,0,46)},'否':s=>{disk(0,0,47,RED);cross(0,0,42,W)}
};
const vocabSets=[
 ['雨',/暴雨|下雨|天[气灾]|大雨|洪水|梅雨/],['糕',/蛋糕|蜡烛/],['饼',/披萨|比萨|切成八/],['桥',/桥梁|大桥|桥面|架桥|桥头|桥上/],
 ['院',/医院|病房|药房|挂号|患者|医生|医师|病人|门诊|诊室|护士|诊疗|救护/],['巴',/公交|公汽|班车|客车|巴士|书车|流动图书馆|阅读车|班次|公交线路/],['灯',/信号灯|红灯|绿灯|红绿/],
 ['果',/苹果|水果|番茄|西红柿|桃子|一箱梨|果园/],['餐',/厨房|饭菜|餐馆|店里吃|锅碗|做菜|早餐|午餐|食堂|点餐|奶茶店/],['茶',/饮料|咖啡|奶茶|茶馆/],['包',/面包|烘焙|面团|面粉/],
 ['票',/车票|票价|票款|退票|买票|联票|门票|售票|票号|票务/],['温',/气温|温度|测温|冰柜|冷库|冷链|超温|保温/],['货',/包裹|快递|物流|仓库|仓储|一箱|发货|货物|库存|货架|收货|到货|备件/],
 ['车',/车辆|车间之外|司机|运输|货车|汽车|送货|配送|车队|车厢/],['店',/商店|商场|店铺|门店|小店|超市|分店|开店|开业/],['卡',/卡片|刷卡|IC 卡|借阅证|借书证|门禁|会员卡|校园卡|旧卡|银行卡|办证/],
 ['厂',/工厂|厂房|车间|智能制造|生产线|机床/],['站',/车站|站台|地铁|站点/],['水',/水管|水压|水利|水泵|漏水|水位|灌溉|浇水/],['照',/摄像|拍照|相机|照片/],['境',/虚拟现实|虚拟世界|元宇宙|沉浸|头显|眼镜/],['扫',/条码|标签|编码规则|扫码|扫描仪/],
 ['书',/书目|图书|借书|借阅|还书|读者|馆长|馆员|书架|书本|分馆|通借|借一本|出版|印刷|纸书/],['校',/学校|大学|高校|学生|老师|教师|教学楼|教室|校园|校方/],
 ['锁',/解锁|密码|口令|密钥|加密|保密|机密|登录|账号|帐号|隐私|泄露/],['盾',/安全|保护|防护|防范|攻击|破坏|风险转移/],
 ['脑',/模型训练|智能算法|人工智能|聚类|分类器|学习算法|深度学习|识别图像/],['云',/云端|云服务|云计算|上云|计算平台/],['数',/数据库|数据块|存储|硬盘|数据仓库|数据治理|数据管理|元数据|数据源/],['网',/联网|通信|网关|网络设备|链路|无线|信号|路由|网线|传输|网速/],['手',/手机|应用商店|线上|移动端|推送|短信|在线预约/],
 ['服',/服务器|机房|主机|机柜|宕机|交换机|数据中心|资源池/],['机',/终端|电脑|计算机|显示器|桌面|自助机|屏幕|接口|系统上线|鼠标|键盘/],
 ['邮',/邮箱|邮件|发件|下发通知|书面沟通|群发|发出.*通知/],['队',/排队|等候|值班|排班|队伍|轮流|人群|交班/],['杯',/饮水机/],
 ['期',/甘特|进度|关键路径|网络图|浮动|计划评审|计划编制|排程|关键链|工期|顺延/],['历',/日历|日期|里程碑|几号|月初|下周|明年|星期|每周|天内|工作日/],['钟',/时间|钟表|持续|耗时|分钟|小时|延误|晚了|推迟|逾期|超时|时限|秒/],
 ['量',/选择方案|利弊|权衡|取舍|对比方案|成本效益|投入产出|性价比|相差|比较|区分|同时考虑/],
 ['钱',/预算|储备|金额|总价|成本|现金|费用|收益|价值量|报价|估价|资金|花钱|投入|多花|少花|付款|发票|报销|退款|利息|工资|存款|开支|超支|节约|万元|利润|回报/],
 ['算',/计算|乘以|除以|估算|比例|偏差|标准差|样本|概率|公式|期望值|加权|百分之|小数/],['图表',/绩效|统计|分析|影响力|图表|数据|曲线|趋势|增长|比较|下降|增长率|增加率|比率|上升/],['度',/测量|指标|度量|阈值|打分|评价|级别|比对|性能|压力|效率|基准/],
 ['法',/法律|法规|纠纷|仲裁|诉讼|条款|侵权|裁决|立法|司法|裁定|法规/],['签',/签字|确认单|验收单|签收|签名|签订|签约|书面授权|协议|合同|发起人|章程|正式接[受收]|批准|获批/],
 ['查',/调查|查找|抽查|核实|故障|追溯|发现|诊断|查证|排查|原因|分析师|核查|检查|复查|审计|识别|访谈|寻找|查询|检索/],
 ['检',/验收|检查表|验证|清单|测试|评审|审查|核对|合规|质量|标准|规范|流程|规程|要求|条件/],
 ['险',/风险|不确定性|威胁|异常|警告|隐患|事故|漏了|出错|错误|缺陷|难点|阻碍|损失|失效|不合格/],['档',/文件|文档|档案|归档|文献|版本|资料|日志|记录|登记册/],
 ['组',/人员|同事|经理|开发组|成员|团队|员工|专家|组织|干系人|主管|部门|人手|领导|小组|用户|客户|工程师|冲突|合作|名单|权限|文化/],
 ['图',/教材|学习|培训|教育|知识|手册|词典|指南|阅读|经验|课程|图纸|设计图/],['报',/报告|总结|反馈|发布|报表|信息|发出|陈述/],['对',/通过|符合|成功|完成|有效|可行|确认|只需要/],
 ['旗',/目标|承诺|结果|成果|目的|终点|交付|目的地|收尾/],['地',/地点|地图|位置|区域|距离|站点/],['向',/方向|战略|决策|治理|导向|优先级|规划|对齐|方案/],
 ['环',/迭代|循环|持续|周期|阶段|反复|过程组|生命周期/],['链',/关系|依赖|联系|关联|协同|协调|连接|相互/],['拼',/分解|组合|整合|模块|匹配|组成|部分/],
 ['光',/创新|想法|主意|机会|建议|灵感|需求|希望|价值|愿景/],['改',/变更|更改|调整|纠偏|修改|改进|更新|修复|整改|改善|修正|变化/],
 ['工',/实施|执行|技术|设备|工程|工具|建设|方法|安排|运行|操作|维护|机制/],['路',/两种|分支|不同|分清|途径|选择|区分/],
 ['表',/表格|计划|单子|报表|基准|清楚|规则|范围|边界/]
];
function glyph(k,x,y,s=1,c=pl[2],rot=0){
 k=k==='杯'?'茶':k;
 if(!glyphMap[k]&&testing)throw Error('missing glyph '+k);
 local(x,y,()=>(glyphMap[k]||glyphMap['标'])(1,c),s,rot)
}
function semantic(t,backup='标',avoid=''){
 const pair=vocabSets.find(([i,r])=>i!==avoid&&r.test(String(t)));
 return pair?pair[0]:backup
}
function allWords(){
 if(!seen.has(part))seen.set(part,part.q.map(x=>x[2]).join(''));
 return seen.get(part)
}
function easingTrack(size=3,edge=0,dur=.52){
 let r=clamp((ph-edge)/(1-edge))*(size-.02);
 let i=mn(size-1,Math.floor(r)),v=out(clamp((r-i)*span/((size-.02)*dur)));
 return [i,v]
}

