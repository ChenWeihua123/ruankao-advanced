/* 小约的项目课。720p 景深分层绘图，移动端和导出视频共用相同的帧与几何数据。 */
(function (host, make) {
  const library = make();
  if(typeof module !== 'undefined' && module.exports) module.exports = library;
  else host.TicketMovie = library;
})(typeof window === 'undefined' ? globalThis : window, function () {
'use strict';

const W=1280, H=720, PI=Math.PI, TAU=2*PI, {sin,cos,abs,sqrt,min,max,round,floor}=Math;
const clamp=x=>max(0,min(1,x)), mix=(a,b,t)=>a+(b-a)*t;
function ease(x){x=clamp(x);return x*x*(3-2*x)}
const span=(x,a=0,b=1)=>ease((x-a)/(b-a));
function spring(x) { x=clamp(x); return x===1 ? 1 : 1-Math.exp(-6*x)*cos(8*x); }
function pulse(t,peak,width){return Math.exp(-Math.pow((t-peak)/width,2))}
const mod=(x,n)=>((x%n)+n)%n;
const measure=s=>Array.from(String(s)).reduce((a,c)=>a+(c===' '?.26:/[a-z0-9A-Z:/.*%-]/.test(c)?.59:1),0);
const number=x=>Math.round(x*100)/100;
const escape=s=>String(s).replace(/[<>&"]/g,ch=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[ch]));
const ink='#202E49', deep='#234766', steel='#4E6C84', water='#48A5DE', blue='#166ECC', ocean='#1277CA', pale='#E5F3FB',
      white='#FFFFFF', butter='#FFCF5A', yellow='#FFBD37', ochre='#E68D23', orange='#FA8056', coral='#EA6159',
      green='#60B668', leaf='#409766', mint='#BCE9BC', teal='#19978E', aqua='#58CDBB', violet='#9275CA',
      skin='#FFC698', russet='#AD5B3E';
const pigments=[water,orange,green,butter,violet,aqua];
const schemes=[
  ['#DDF1FA','#C4E5F1','#ADDAE9','#89C998','#BDE5A6','#DCF2CA','#F8F5E5'],
  ['#E0F4F8','#C9E9F0','#A9DBE5','#70C1A6','#B5E5BA','#DFF3D2','#FBF5E5'],
  ['#E7F2FF','#CADEFA','#BDD6F0','#81C5B0','#BEE9C6','#D3F2E0','#FFF5E2'],
  ['#FFF0CE','#FFDFAD','#F9C497','#A5C68A','#DFE6A8','#F5EEC8','#FFF5DB']
];

// The same shape calls build a layered SVG, or draw directly to a movie surface.
// 讲外部案例时，保留它自己的数值，避免和三馆的假设混用。
const numericalNotes={
 'p1.1.1.1':['必然事件　p = 1','−log₂ 1 = 0','−log₂ (1/4) = 2 比特','按各结果概率加权'],
 'p3.2.1.1':['固有 × 控制 × 检查','总体 5%　前两项各 50%','5% ÷ 0.25 = 20%','检查风险上限随之降低'],
 'p5.1.4.1':['＜18　18 至 60　＞60','17　18　19','59　60　61','60 岁也应通过'],
 'p6.2.3.1':['投入 50 万　总收益 60 万','60 − 50 = 10 万','10 ÷ 50 = 20%','到现场核对排队时间'],
 'p7.2.3.1':['净收益 100 万','自然增长至 110 万','预计 135 万','135 − 110 = 25 万'],
 'p7.2.3.2':['约 ±30%','约 ±20%','约 ±10%','约 ±5%'],
 'p10.6.2.1':['14 − 2 = 12 天','12 ÷ 6 = 2 天','2² = 4 天²'],
 'p10.7.2.1':['第 3 天与第 5 天完成','5 − 3 = 2 天','2 + 1 = 3 天'],
 'p10.7.2.2':['只压左路　仍需 9 天','分开赶工　300 + 400 = 700 元','同时压缩　500 元'],
 'p10.7.2.3':['3200 − 2000 = 1200 元','6 − 4 = 2 天','1200 ÷ 2 = 600 元/天'],
 'p10.8.2.1':['早晨剩 20 点','20 − 5 = 15 点','15 + 8 = 23 点'],
 'p11.1.1.1':['4 月订货','5 月收货　查入账规则','6 月付款'],
 'p11.1.2.2':['甲 9 万　乙 6 万　丙 2 万','选甲放弃的最高收益是 6 万','乙和丙也不能同时接'],
 'p11.1.3.1':['第 2 周 4 万　第 3 周 6 万','(5 − 4) ÷ (6 − 4) = 0.5','2.5 − 3 = −0.5 周'],
 'p11.5.2.1':['工作估算 80 万','80 + 10 万应急储备','90 + 5 万管理储备'],
 'p11.6.2.1':['实际 50 万　挣值 40 万','50 + (100 − 40) = 110 万','100 ÷ 0.8 = 125 万'],
 'p11.6.2.2':['100 − 40 = 60 万','0.8 × 0.75 = 0.6','50 + 60 ÷ 0.6 = 150 万'],
 'p11.6.2.3':['100 − 40 = 60 万','100 − 50 = 50 万','60 ÷ 50 = 1.2'],
 'p11.6.3.1':['实际 50 万　尚需 70 万','50 + 70 = 120 万','100 − 120 = −20 万'],
 'p13.4.3.1':['60 ÷ 20 = 3 人','记录效率、期限和并行条件','人力按岗位　设备按型号'],
 'p13.5.2.1':['能到场　证书有效','经验 60%　成本 40%','9 × 0.6 + 7 × 0.4 = 8.2'],
 'p14.3.2.1':['经理也参加　5 + 1 = 6','6 × 5 ÷ 2 = 15','5 名成员分别向经理汇报'],
 'p15.6.2.1':['10 × 0.6 − 5 × 0.4 = 4 万','确定收益 3 万','4 ＞ 3　再查承受能力'],
 'p16.6.1.2':['固定总价　仍付 100 万','实报成本 80 + 10 = 90 万','90 + 10 = 100 万'],
 'p16.6.1.3':['100 − 80 = 20 万','20 × 30% = 6 万','80 + 10 + 6 = 96 万'],
 'p16.6.1.4':['120 − 100 = 20 万','利润 10 − 20 × 30% = 4 万','初算 124 万　限价 122 万'],
 'p16.6.1.5':['人工 200 元/时　材料另算','30 × 200 + 1000 = 7000 元','限定金额和期限'],
 'p16.6.3.1':['示例中 28 天内发意向通知','通知后 28 天内交报告','监理收到后 28 天内答复'],
 'p16.6.3.2':['晚交场地 3 天','总时差 5 天可能吸收延误','另查实际损失和责任'],
 'p18.5.1.1':['检修 10 分钟　等待 50 分钟','最长等待是签字的 40 分钟','保留安全检查　复测总耗时'],
 'p18.7.1.1':['周一至周五　4 天','周三至周五　2 天','4 − 2 = 2 天'],
 'p18.7.1.2':['推荐 60　中立 25　贬损 15','60% − 15%','NPS = 45'],
 'p20.2.1.1':['可用 100 万　票务 60 万','票务与仓库共 110 万','战略变化时再核对配置'],
 'p20.3.2.1':['购置 12 万元','每年净省 8 − 2 = 6 万','12 ÷ 6 = 2 年'],
 'p20.4.1.1':['9 至 11 分钟　约 68%','8 至 12 分钟　约 95%','7 至 13 分钟　约 99.73%'],
 'p20.4.2.1':['min(510 − 502, 502 − 490) = 8','3 × 2 = 6 毫升','Cpk = 8 ÷ 6 ≈ 1.33'],
 'p20.4.2.2':['按白班和夜班分别观察','均值 10 分钟　标准差 1 分钟','10 ± 3　从 7 到 13 分钟'],
 'p20.4.3.1':['820 ÷ 1000 = 82%','前半段用时固定为 12 天','只模拟剩余工作'],
 'p20.5.2.1':['授权上限 10 + 0.5 = 10.5 万','预计 11 万　超出 0.5 万','预测越界就报告例外'],
 'p21.1.1.1':['8000 × (1 + 5% × 2) = 8800','8000 × 1.05² = 8820','400 × 5% = 20 元'],
 'p21.1.2.1':['100 − 66 = 34 万','1 + 34 ÷ 60.5 ≈ 1.56 年','1 + 40 ÷ 50 = 1.8 年'],
 'p21.1.2.2':['55 ÷ 1.1 = 50 万','50 + 50 = 100 万','10 ÷ 100 = 10%'],
 'p21.2.1.2':['x + 2y = 10','3x + y = 15','5x = 20　得到 x = 4，y = 3'],
 'p21.2.2.1':['第一仓　甲 −1　乙 +1','第二仓　甲 +1　乙 −1','省下 9 − 5 = 4 元'],
 'p21.2.2.2':['第一仓 0　第二仓 5','0 + (−3) − 1 = −4','按此符号约定无正检验数'],
 'p21.2.3.1':['甲行工时　4、1、3','减去 1　变成 3、0、2','同列同减不改变优劣'],
 'p21.2.4.1':['一份给丙得 5　两份给乙得 8','甲取 0、1、2 份　总计 8、9、6','最大 9　甲一份，丙一份'],
 'p21.2.5.1':['走乙　4 + 6 = 10 分钟','走丙　5 + 3 = 8 分钟','未确定点中最短时再定'],
 'p21.2.5.2':['从低费用边开始','4 个点　3 条边　费用 9 元','去掉环中最贵的边'],
 'p21.2.7.1':['冷清　40 − 20 = 20','火爆　100 − 80 = 20','最大悔值　甲 60　乙 20　丙 60'],
 'p21.2.7.2':['最高收益　丙 100','最低收益最大　甲 40','均值　甲 40　乙 50　丙 40'],
 'p23.1.3.1':['2000 ÷ 100 = 20 人','18 − 2 + 1 = 17 人','20 − 17 = 3 人'],
 'p23.1.6.1':['7000 − 6000 = 1000 元','同级区间　5500 至 6500 元','跨等级与同等级要分清']
};
const calculations={
  '20.4.1':{1:['甲　4、4、4 分钟','乙　1、4、7 分钟','两组平均均为 4 分钟'],2:['甲　全部用时相同','乙　7 分钟超过 5 分钟','乙组波动较大']},
  '20.4.2':{2:['下限 2　均值 7　上限 10','较近一侧　10 − 7 = 3','Cpk = 3 ÷ (3 × 1) = 1']},
  '20.4.3':{1:['单人准时率 70%','配对准时率 90%','同时比较新增工时']},
  '6.2.3':{3:['实测平均 6 分钟','目标不超过 5 分钟','还要缩短 1 分钟']},
  '5.2.3':{
    2:['中断 19:00　恢复点 18:55','数据回退 5 分钟','5 ≤ 10　满足 RPO'],
    3:['19:00 中断　19:25 恢复','服务中断 25 分钟','25 ＞ 20　超出 RTO']
  },
  '7.2.3':{
    1:['去年净效益 10 万','自然增长 2 万','不改造也有 12 万'],
    2:['明年改造后 15 万','明年不改造 12 万','增量 15 − 12 = 3 万']
  },
  '10.6.1':{
    1:['核对 240 条','每人每小时 10 条','240 ÷ 10 = 24 人时'],
    3:['总工作量 24 人时','每天可用 4 人时','24 ÷ 4 = 6 个工作日']
  },
  '10.8.2':{
    0:['本周末计划完成 30 万','实际挣得 24 万','PV = 30　EV = 24'],
    1:['SV = EV − PV','24 − 30 = −6 万元','金额不能直接换成天数'],
    2:['SPI = EV ÷ PV','24 ÷ 30 = 0.8','已完成计划价值的八成']
  },
  '11.4.2':{
    1:['安装 30 × 80 = 2400 元','一次进场费 600 元','合计 3000 元'],
    3:['乐观 2　最可能 5　悲观 11','(2 + 5 + 11) ÷ 3','三角分布均值 6 万'],
    4:['2 + 4 × 5 + 11 = 33','33 ÷ 6 = 5.5','加权估算 5.5 万']
  },
  '11.5.2':{3:['当周付款 8 万','可用资金 6 万','缺口 8 − 6 = 2 万']},
  '11.6.3':{
    1:['CPI = 24 ÷ 27 = 8/9','EAC = BAC ÷ CPI','60 ÷ (8/9) = 67.5 万'],
    2:['ETC = EAC − AC','67.5 − 27 = 40.5 万','预计还要花 40.5 万'],
    3:['VAC = BAC − EAC','60 − 67.5 = −7.5 万','预计超支 7.5 万']
  },
  '11.7':{
    0:['剩余预算 60 − 24 = 36 万','后续按原预算完成','EAC = 27 + 36 = 63 万'],
    1:['CPI = 8/9','36 ÷ (8/9) = 40.5 万','27 + 40.5 = 67.5 万'],
    2:['CPI × SPI = 8/9 × 0.8','36 ÷ (32/45) = 50.625','27 + 50.625 = 77.625 万'],
    3:['剩余工作重估为 38 万','累计实际成本 27 万','27 + 38 = 65 万'],
    4:['成本基准 60 + 2 = 62 万','管理储备 6 − 2 = 4 万','总预算 62 + 4 = 66 万']
  },
  '13.4.2':{1:['每人每小时 75 册','可用 3 小时','75 × 3 = 225 册']},
  '15.6.2':{1:['模拟 1000 次','其中 800 次准时','800 ÷ 1000 = 80%']},
  '15.11':{
    0:['故障概率 25%','故障时损失 8 万','期望损失 0.25 × 8 = 2 万'],
    1:['减少故障损失','从 8 万减至 2 万','另付固定租金 0.8 万'],
    2:['0.25 × 2 = 0.5 万','0.5 + 0.8 = 1.3 万','预计少花 0.7 万']
  },
  '16.7':{
    0:['目标成本 20 万　费用 3 万','超支卖方承担 25%','最高限价 25 万'],
    1:['实际 24 − 目标 20 = 4 万','卖方承担 4 × 25% = 1 万','调整后费用 3 − 1 = 2 万'],
    2:['实际成本 24 万','激励调整后费用 2 万','初算 24 + 2 = 26 万'],
    3:['26 万超过 25 万限价','实付 25 万','利润 25 − 24 = 1 万'],
    4:['假设没有合同限价','实付 26 万','利润 26 − 24 = 2 万']
  },
  '23.1.4':{
    2:['面试 40 人　到岗 10 人','10 ÷ 40 = 25%','招聘成功率 25%'],
    3:['计划 12 人　到岗 10 人','10 ÷ 12 ≈ 83.33%','招聘达成率约 83.33%']
  },
  '23.5':{0:['面试 20　计划 8　到岗 6','成功率 6 ÷ 20 = 30%','达成率 6 ÷ 8 = 75%']}
};

function painter(ctx,Path,offline=false,extraObjects=null) {
  let svg='',p;
  const cache=new Map(), attr=n=>number(n);
  const style=color=>' fill="'+color+'"';
  const has=!!ctx;
  function start(){svg='';if(has){ctx.save();ctx.scale(ctx.canvas.width/W,ctx.canvas.height/H)}}
  function done(){if(has){ctx.restore();return}return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720" aria-hidden="true">'+svg+'</svg>'}
  function group(x,y,k=1,r=0,b=k,a=1,layer=''){
    if(has){
      ctx.save();ctx.translate(x,y);if(r)ctx.rotate(r);if(k!==1||b!==1)ctx.scale(k,b);if(a<1)ctx.globalAlpha*=clamp(a);
    } else {
      svg+='<g'+(layer?' data-layer="'+layer+'"':'')+' transform="translate('+attr(x)+' '+attr(y)+')'+(r?' rotate('+attr(r*180/PI)+')':'')+(k===1&&b===1?'':' scale('+attr(k)+' '+attr(b)+')')+'"'+(a<.999?' opacity="'+attr(clamp(a))+'"':'')+'>';
    }
  }
  function end(){if(has)ctx.restore();else svg+='</g>'}
  function R(x,y,w,h,d,col) {
    if(w<=0||h<=0)return;
    if(has){ctx.fillStyle=col;if(!d){ctx.fillRect(x,y,w,h);return}ctx.beginPath();ctx.roundRect(x,y,w,h,min(d,w/2,h/2));ctx.fill()}
    else svg+='<rect x="'+attr(x)+'" y="'+attr(y)+'" width="'+attr(w)+'" height="'+attr(h)+'" rx="'+attr(d)+'"'+style(col)+'/>';
  }
  function E(x,y,rx,ry,col) {
    if(rx<=0||ry<=0)return;
    if(has){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fillStyle=col;ctx.fill()}
    else svg+='<ellipse cx="'+attr(x)+'" cy="'+attr(y)+'" rx="'+attr(rx)+'" ry="'+attr(ry)+'"'+style(col)+'/>';
  }
  function C(x,y,r,col){E(x,y,r,r,col)}
  function P(d,col) {
    if(has){
      let path=cache.get(d);
      if(!path){path=new Path(d);if(cache.size>750)cache.clear();cache.set(d,path)}
      ctx.fillStyle=col;ctx.fill(path);
    }else svg+='<path d="'+d+'"'+style(col)+'/>';
  }
  function poly(coords,col){
    if(has){
      ctx.beginPath();ctx.moveTo(coords[0],coords[1]);for(let i=2;i<coords.length;i+=2)ctx.lineTo(coords[i],coords[i+1]);ctx.closePath();ctx.fillStyle=col;ctx.fill();
    }else svg+='<polygon points="'+coords.map(attr).join(' ')+'"'+style(col)+'/>';
  }
  function txt(s,x,y,size,col=ink,bold=true,width=999){
    s=String(s);size=min(size,width/max(.5,measure(s)));
    if(s.includes('₂')){
      const [left,right]=s.split('₂'),a=measure(left)*size,b=measure(right)*size,gap=.51*size;
      txt(left,x-(b+gap)/2,y,size,col,bold,a);
      txt('2',x+(a-b)/2,y+size*.28,size*.68,col,bold,gap);
      txt(right,x+(a+gap)/2,y,size,col,bold,b);
      return;
    }
    if(has){
      ctx.textAlign='center';ctx.textBaseline='alphabetic';
      ctx.font=(bold?'700 ':'400 ')+size.toFixed(1)+'px '+(offline?(bold?'MGBold':'MGRegular'):'"Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif');
      ctx.fillStyle=col;ctx.fillText(s,x,y+size*.374,width);
    }else svg+='<text x="'+attr(x)+'" y="'+attr(y+size*.374)+'" text-anchor="middle" font-family="Noto Sans CJK SC,PingFang SC,Microsoft YaHei,sans-serif" font-weight="'+(bold?700:400)+'" font-size="'+attr(size)+'"'+style(col)+'>'+escape(s)+'</text>';
  }
  function rod(x1,y1,x2,y2,w,col){
    const d=Math.hypot(x2-x1,y2-y1);if(w<=.05)return;
    group(x1,y1,1,Math.atan2(y2-y1,x2-x1));R(-w/2,-w/2,d+w,w,w/2,col);end();
  }
  function arrow(x1,y1,x2,y2,w,col,f=1){
    const d=Math.hypot(x2-x1,y2-y1)*clamp(f);if(d<1)return;
    group(x1,y1,1,Math.atan2(y2-y1,x2-x1));
    const h=min(w*2.65,d);
    R(-w/2,-w/2,max(w,d-h*.55+w/2),w,w/2,col);
    poly([d-h,-h*.68,d,0,d-h,h*.68],col);end();
  }
  function tick(x,y,size,color=white,f=1) {
    group(x,y,size/42);
    const t=clamp(f*3),u=clamp((f-.33)*1.5);
    if(t)rod(-17,0,-17+11*t,12*t,8,color);
    if(u)rod(-6,12,-6+24*u,12-26*u,8,color);end();
  }
  function star(x,y,size,col=butter,r=0){
    if(size<.01)return;
    group(x,y,size,r);P('M0 -1 Q.08 -.1 1 0 Q.08 .1 0 1 Q-.08 .1 -1 0 Q-.08 -.1 0 -1Z',col);end();
  }
  function shadow(x,y,rx,ry=13,col='#C9D5BC'){E(x,y,rx,ry,col)}
  function cloud(x,y,k,c=white){
    group(x,y,k);R(-69,-18,138,24,12,c);C(-27,-19,26,c);C(6,-29,36,c);C(37,-16,22,c);end()
  }
  function bird(x,y,k,rot) {
    group(x,y,k,rot);P('M-18 -5 Q-8 -10 0 -2 Q8 -10 18 -5 Q7 -4 0 5 Q-7 -4 -18 -5Z','#75B3D1');end();
  }
  function tree(x,y,k,c=green,b='#449966',kind=0){
    group(x,y,k);
    E(0,0,56,9,'#9DD69E');
    if(kind===1){
      R(-37,-170,74,137,37,b);R(-37,-170,56,124,31,c);
    }else{
      E(0,-100,60,54,b);C(-20,-110,45,c);C(7,-133,42,c);C(30,-108,31,c);C(-16,-78,28,c);
    }
    R(-5,-112,10,115,5,'#945D45');rod(0,-64,22,-88,8,'#945D45');rod(0,-83,-17,-100,7,'#945D45');
    end();
  }
  function grass(x,y,k,c) {
    group(x,y,k);P('M-20 0 Q-30 -37 -4 -6 Q-5 -42 6 -13 Q28 -32 18 0Z',c);end();
  }
  function library(x,y,k,style=0){
    const roof=['#4397CF','#39A89B','#5787C0','#EB9563'][style];
    const body=['#FDFCF5','#FFF8E7','#F6F8FF','#FFF4E1'][style];
    group(x,y,k);
    R(-164,-152,328,152,6,'#ADD9EA');R(-158,-153,308,153,6,body);
    R(-169,-163,338,17,6,roof);
    R(-160,-146,310,11,0,'#D5E1E6');
    for(let j=0;j<6;j++){
      let u=j*54-135;
      R(u-13,-114,26,64,10,'#74B9D9');R(u-10,-109,17,54,7,'#B9E5F3');R(u-14,-85,28,5,2,white)
    }
    R(-76,-171,152,171,5,'#D2E9ED');R(-76,-172,145,172,5,body);
    P('M-110 -161 L-10 -220 Q0 -227 10 -220 L110 -161 Q116 -154 102 -152 H-102 Q-116 -154 -110 -161Z',roof);
    P('M-78 -161 L0 -207 L78 -161Z',body);
    R(-54,-92,109,92,6,'#65B1D6');R(-48,-86,46,86,4,'#92D4EA');R(3,-86,46,86,4,'#9FDAEA');
    P('M-40 -83 H-20 L-47 -42 V-70Z M38 -83 H49 V-64 L5 -7 V-35Z','#BEEAF4');
    for(let z of [-1,1]){R(z*62-10,-147,20,147,2,white);R(z*62-14,-13,28,13,3,'#C6DFEA')}
    R(-165,-8,329,12,4,'#98C7D7');R(-82,0,164,10,3,'#F7FDFD');
    txt('图书馆',0,-121,27,deep,true,103);
    P('M-21 -188 Q-8 -188 -1 -181 V-167 Q-8 -173 -21 -173Z M21 -188 Q8 -188 1 -181 V-167 Q8 -173 21 -173Z',roof);end();
  }
  // 同一座城内的图书馆、计划室、设备间和分拣台。近景移动快于远景。
  function inside(time,camera,zoom,palette,level,place){
    const [sky,haze,far,shrub,hill,lawn,road]=schemes[palette];
    const isLab=place==='lab',rack=place==='stacks',dock=place==='dock',plan=place==='plan';
    const edge=isLab?'#B4D5E2':dock?'#C1DBD9':rack?'#DFCFAC':'#BBD6D8';
    const surface=isLab?'#D3E8F0':rack?'#FFF1D8':dock?'#DCEEE8':'#E2F1E7';
    const floorColor=isLab?'#DAEFF3':plan?'#F6F5E7':dock?'#F5F1DC':'#F9F1DB';
    const yy=477+zoom*30,sy=1-.14*zoom;
    group(0,0,1,0,1,1,'room-'+place);R(0,0,W,H,0,surface);
    for(let j=0;j<4;j++){
      const x=mod(j*520+30-.212*camera,2080)-492;
      if(x<-465||x>1280)continue;
      group(x,yy,sy);
      R(-9,-423,455,377,23,edge);R(0,-430,438,378,20,white);R(13,-417,412,351,11,sky);
      if(isLab||dock){
        for(let k=0;k<5;k++){
          const h=96+53*sin(k*1.74+j)+14*k;
          R(13+k*83,-66-h,80,h,3,haze);
          if(level&&k%2===1)for(let i=0;i<4;i++)R(26+83*k,-60-h+i*18,42,9,1,sky)
        }
        E(115,-99,98,43,far);E(297,-103,108,49,far);R(13,-101,412,35,0,haze)
      }else{
        C(330+14*sin(.00031*camera),-339,34,'#FFE599');cloud(129+41*sin(time*.093+j),-325,.77);
        E(164,-106,141,91,far);E(283,-107,133,113,haze);
        E(168,-109,137,59,shrub);E(303,-107,113,80,hill);
        R(13,-112,412,46,0,'#BEDEA9');
      }
      R(209,-419,16,360,2,white);R(9,-245,420,13,2,white);
      P('M36 -277 L102 -400 H138 L72 -277Z M94 -277 L160 -400 H173 L107 -277Z','#FFFFFF69');
      R(-17,-64,473,20,6,white);end()
    }
    R(0,yy-81,W,87,0,surface);
    R(0,yy-15,W,20,0,edge);
    if(rack||dock||isLab){
      const periods=rack?697:isLab?622:714;
      for(let j=0;j<4;j++){
        const x=mod(j*periods-camera*.29+485,periods*4)-358;
        if(x< -282||x>1500)continue;
        group(x,yy-5,sy,0,sy,.94);
        if(isLab){
          R(-139,-388,278,388,14,'#BED7E5');R(-150,-396,276,394,14,'#E8F6F9');R(-138,-381,252,378,9,'#AACDDE');
          for(let n=0;n<7;n++){
            let y=-369+n*52;
            R(-127,y,230,42,6,'#CBE3ED');
            R(-103,y+14,78,11,4,'#ABCEDD');
            for(let k=0;k<3;k++)C(42+k*19,y+20,5,(j+n+k+floor(time*2))%4?'#A6C8D6':'#F9F1B9')
          }
        }else if(rack){
          R(-174,-369,348,372,9,'#E4CDA4');R(-155,-351,310,350,10,'#D5BF9C');
          const colors=['#ACCFD7','#FED992','#E9B39E','#B0D6BB','#D2C5DA'];
          for(let n=0;n<3;n++){
            let y=-10-113*n,xx=-157;
            for(let k=0;k<11;k++){
              const w=19+mod(3*j+7*k+n,11),h=68+24*(.5+.5*sin(3*n+7*k+j));
              if(k!==9){R(xx,y-h,w,h,3,colors[(k+3*n+j)%5]);if(level)R(xx+3,y-h+14,w-6,5,2,'#FFFFFF75')}
              xx+=w+3;
            }R(-178,y,356,13,4,'#FAE1B6')
          }
          R(-183,-376,366,19,6,'#F8E7C7')
        }else{
          R(-188,-282,18,288,6,'#A4CAC4');R(166,-282,18,288,6,'#A4CAC4');
          for(let n=0;n<2;n++){
            const y=-26-135*n;
            for(let k=0;k<3;k++){
              const w=93,h=69+31*(k+j+n)%29,xx=-150+103*k;
              R(xx,y-h,w,h,5,'#EBCEA8');R(xx+35,y-h,18,24,1,'#F7E7C3');R(xx+47,y-28,32,18,3,'#FFF1DF');
            }
            R(-194,y,387,17,5,'#A9CFC4')
          }
        }end()
      }
    }else{
      for(let j=0;j<3;j++){
        const x=mod(j*950-camera*.29+302,2850)-244;
        if(x< -214||x>1470)continue;
        group(x,yy,sy);
        if(plan){
          R(-175,-324,358,260,20,'#ADCFCF');R(-182,-331,358,260,18,'#F7FCF8');
          for(let i=0;i<3;i++){
            for(let k=0;k<3;k++){
              if((i*7+k*2+j)%6<1)continue;
              const xx=-149+106*k,cy=-274+64*i;
              R(xx,cy,86,46,6,['#CBE1EE','#FCE8AB','#BFE4CF'][k]);
              R(xx+10,cy+13,43,6,2,'#FFFFFFA6')
            }
          }
          R(-154,-307,183,13,6,'#C1DADC')
        }else{
          R(-147,-126,313,126,18,'#B2D6C9');R(-163,-141,341,22,6,'#F7FDFC');
          R(-112,-216,94,66,8,'#BCD6DE');R(-76,-159,22,20,3,'#9DC6D2');
          for(let k=0;k<4;k++)R(51,-164-17*k,83-k*3,17,4,k%2?'#EAD0A7':'#ADD1D9')
        }end()
      }
    }
    R(0,yy,W,H-yy,0,floorColor);R(0,yy,W,9,0,white);
    for(let k=0;k<9;k++){
      const x=mod(k*201-camera*.62,1809)-267;
      R(x,yy+42+(k%4)*52,121,7,4,isLab?'#C8E6EA':'#ECE6D1')
    }
    if(!isLab){
      for(let m=0;m<3;m++){
        const x=mod(710*m-camera*.423-328,2130)-145;
        if(x< -90||x>1370)continue;
        group(x,yy+21,.79*sy,0,.79*sy,.88);
        shadow(0,0,81,13,'#B5B9A441');
        for(let k=0;k<5;k++){
          group((k-2)*22,-101-15*(k%2),1,(k-2)*.43+.028*sin(k+time));E(0,0,23,72,k%2?'#94C99D':'#ADD69A');end()
        }
        R(-52,-67,104,69,14,'#E5C69E');R(-60,-77,120,21,6,'#F3E0C0');end()
      }
    }
    end();
  }
  function environment(film,node){
    const c=node.code.split('.')[0];
    if(c==='finish3'||c==='start'||film.id==='01'||film.id==='02')return '';
    if(['2','4','5','19'].includes(c))return 'lab';
    if(['9','14','17','8'].includes(c))return (node.station%3===1?'stacks':'plan');
    if(['7','10','11','21'].includes(c))return 'plan';
    if(['13','16'].includes(c))return 'dock';
    if(['12','15','18','23'].includes(c))return node.station%2?'counter':'stacks';
    if(c==='22')return 'stacks';
    if(film.id==='76')return 'counter';
    return '';
  }
  function world(time,camera,zoom,palette,level=1,place='') {
    if(place){inside(time,camera,zoom,palette,level,place);return}
    const [sky,haze,far,shrub,hill,lawn,road]=schemes[palette];
    group(0,0,1,0,1,1,'sky');
    R(0,0,W,H,0,sky);
    const sunX=1113-17*sin(camera*.00058);
    C(sunX,102,66,palette===3?'#FFE4A9':'#FFF6D6');C(sunX,102,49,palette===3?'#FFB95F':'#FFDB78');
    for(let i=0;i<6;i++){
      let x=mod(i*307+37+time*5-camera*.047,1842)-200;
      cloud(x,88+((i*71)%137),.72+(i%3)*.37);
    }
    for(let i=0;i<3;i++)bird(180+i*36+54*sin(time*.11)-53*sin(camera*.00032),143-abs(i-1)*-18+6*sin(time+i),.63,.28*sin(i+time*2));
    end();group(0,0,1,0,1,1,'town');
    const horizon=406+zoom*48;
    for(let i=0;i<17;i++){
      let x=mod(i*98-camera*.104,17*98)-170;
      const h=(126+49*cos(i*17)+35*sin(i*8))*(1-.28*zoom),w=84+24*sin(i*7);
      R(x,horizon-h,w,h+10,8,haze);
      if(i%3===0)R(x+10,horizon-h-15,w*.4,26,4,haze);
      if(level>0)for(let j=0;j<3;j++) for(let u=0;u<2;u++)R(x+11+u*27,horizon-h+16+j*22,16,9,2,sky);
    }
    for(let i=0;i<8;i++){
      let x=mod(i*250-camera*.17,2000)-320;
      E(x,horizon+28,194,98+40*sin(i*3.85),far);
    }
    R(0,horizon-8,W,275,0,hill);
    for(let i=0;i<11;i++){
      let x=mod(i*176-camera*.24,1936)-252;
      E(x,horizon+24,129,58+23*sin(i*1.72),shrub);
    }
    const distant=1-.29*zoom;
    for(let i=0;i<2;i++){
      const x=mod(i*1328-camera*.267+526,2656)-400;
      if(x>-260&&x<1540)library(x,horizon+34,.85*distant,palette);
    }
    for(let i=0;i<7;i++){
      const x=mod(i*282-camera*.33+70,1974)-255;
      if(x>-110&&x<1380&&abs(mod(x+camera*.267+538,1328)-664)>89)tree(x,horizon+46,.72*distant*(1+.32*sin(i)),i%2?'#75C572':'#62B58B',i%2?'#55AA62':'#46A881',i%2);
    }
    R(0,horizon+45,W,285,0,lawn);
    for(let i=0;i<17;i++){
      let x=mod(i*114-camera*.42,1938)-245;
      if(x<-80||x>1360)continue;
      E(x,horizon+37,75,20+8*sin(i*3.1),hill);
      if(i%2)grass(x+23,horizon+67,.57,shrub);
    }
    end();group(0,0,1,0,1,1,'plaza');
    const ground=493+zoom*29;
    R(0,ground,W,255,0,road);R(0,ground,W,8,0,white);
    R(0,ground+8,W,8,0,'#DAE5CB');
    for(let i=0;i<17;i++) {
      const x=mod(150*i-camera*.75,2550)-620;
      const y=ground+37+mod(i*59,151);
      if(x>-110&&x<W+100)R(x,y,35+mod(31*i,104),6,3,'#EFE7CC');
    }
    for(let i=0;i<3;i++){
      const x=mod(1220*i+510-camera*1.14,3660)-510;
      if(x>-320&&x<1600) {
        E(x,759,263,106,hill);E(x-66,749,166,86,shrub);
        if(level){grass(x+55,675,.67,green);grass(x-120,685,1.3,leaf);star(x+85,689,14,white,.2)}
      }
    }
    end();
  }

  function hero(x,y,k,t,pose={}) {
    const {tilt=0,stretch=1,walk=0,reach=0,bounce=0,mood='happy',look=1,blink=true,shine=0}=pose;
    group(x,y,k/stretch,tilt,k*stretch,1,'ticket');
    const foot=(s)=>{
      const z=s*walk*17;
      rod(39*s,60,39*s+z,85-abs(z*.48),16,ink);
      group(42*s+z,88-abs(z*.55),1,walk*s*.37);
      R(-18,-8,42,19,10,ink);R(-16,3,39,7,4,'#284871');end();
    };
    foot(-1);foot(1);
    // A vermilion bookmark and the split ticket stub keep the silhouette legible in motion.
    group(27,-65,1,-.16+.12*sin(3*t)+tilt);
    P('M0 16 V-28 Q0 -34 6 -34 H30 Q36 -34 36 -28 V16Z',ochre);R(1,-34,31,50,5,butter);end();
    const hand=(s,rise,out)=>{
      let ex=s*(115+out),ey=28-rise;
      rod(s*65,23,ex,ey,15,ink);
      E(ex,ey,14,15,blue);C(ex+s*2,ey-4,13,'#48B7F4');C(ex+s*4,ey-7,6,'#8ADEFF');
    };
    hand(-1,10+10*sin(t*3)+bounce*9,5*cos(t*3));
    hand(1,15+44*reach+9*sin(t*3+.3),8+reach*19);
    const outline='M-76 -70 H76 Q99 -70 99 -47 V-15 Q99 -11 94 -10 C82 -7 82 8 94 11 Q99 12 99 16 V46 Q99 70 76 70 H-76 Q-99 70 -99 46 V16 Q-99 12 -94 11 C-82 8 -82 -7 -94 -10 Q-99 -11 -99 -15 V-47 Q-99 -70 -76 -70Z';
    group(0,9);P(outline,'#1266BD');end();
    P(outline,'#119BEA');
    P('M-99 -33 V-47 Q-99 -70 -76 -70 H76 Q98 -70 99 -48 Q65 -57 1 -37 Q-58 -17 -99 -33Z','#2BACEF');
    R(-80,-60,46,8,4,'#86DEFF');C(-23,-56,4,'#A1E9FF');
    P('M66 -70 H76 Q99 -70 99 -47 V-15 Q99 -11 94 -10 C82 -7 82 8 94 11 Q99 12 99 16 V46 Q99 70 76 70 H66Z','#64C8F8');
    for(let yy=-59;yy<=59;yy+=20)R(61,yy,4,11,2,'#ACE4FF');
    for(let i=0;i<6;i++)R(73,23+i*6,12+i%3*3,i%2?3:2,1,'#197FCA');
    for(let i=0;i<6;i++)R(-29+i*9,48,4,6+(i%3)*2,2,'#62D0FA');
    const anxious=mood==='concern',oh=mood==='oh',squint=mood==='joy';
    const closed=blink?(1-.97*pulse(mod(t*.29+.15,1),.7,.024)):1;
    const drift=look*4+1.7*sin(t*2.76);
    for(let s of [-1,1]){
      const xx=-12+s*38;
      E(xx+drift+s*9,13,13,7,'#FFACA3');
      if(squint){group(xx+drift,-10,1.35);P('M-10 3 Q0 -13 10 3 Q12 9 6 7 Q0 1 -6 7 Q-12 9 -10 3Z',ink);end()}
      else{
        group(xx+drift,-8,1,0,closed);
        E(0,0,10,15,ink);C(3,-6,3.8,white);C(-2,5,1.9,'#97CEEC');end();
        if(anxious)rod(xx-7*s,-30,xx+10*s,-25,5,ink);
        if(oh)rod(xx-5*s,-32,xx+7*s,-33,5,ink);
      }
    }
    group(-12+drift*.85,14);
    if(oh){E(0,2,9,12,ink);E(0,8,6,3,'#FD8176')}
    else if(anxious){P('M-12 7 Q0 -8 12 7 Q13 13 8 11 Q0 5 -8 11 Q-13 13 -12 7Z',ink)}
    else{
      P('M-17 -3 Q-17 -7 -12 -5 Q0 -3 12 -5 Q17 -7 17 -3 C16 20 -16 20 -17 -3Z',ink);
      P('M-11 8 Q-2 0 11 8 C7 16 -7 16 -11 8Z','#FF8479');
    }
    end();
    if(anxious){group(-86,-60,1,.4);P('M0 -26 Q23 -3 0 2 Q-21 -1 0 -26Z',white);end()}
    if(shine>0){star(96,-95,22*shine,butter,t);star(-112,-65,15*shine,white,-t)}
    end();
  }

  function person(x,y,k,id=0,wave=0,walk=0,angle=0) {
    let color=[orange,teal,blue,violet,green,ochre,water,coral][mod(id,8)],hair=[ink,'#774943','#5C3D42','#695A4F'][mod(id,4)],
        face=[skin,'#EAA378','#FFDBAF','#CD875D','#FFD2A9'][mod(id,5)];
    group(x,y,k,angle);
    if(id%3===1)E(-24,-87,20,32,hair);
    for(let j of [-1,1]){
      rod(13*j,-44,(14+walk*11)*j,-8+max(0,j*walk*10),13,deep);
      R((15+walk*11)*j-11,-11+max(0,j*walk*10),25,12,5,ink);
      let ex=j*(39+abs(wave)*6),ey=-55+(j<0?-49*wave:-walk*8);
      rod(16*j,-75,ex,ey,14,color);C(ex,ey,8.5,face)
    }
    R(-28,-89,56,54,17,color);R(-27,-55,54,19,4,color);
    R(-10,-98,20,19,8,face);
    E(0,-115,32,33,face);C(-31,-111,6,face);C(31,-111,6,face);
    P('M-34 -112 Q-41 -150 -7 -154 Q36 -160 35 -113 L26 -119 Q25 -132 12 -135 Q-8 -118 -26 -123 L-29 -110Z',hair);
    if(id%3===1)C(-15,-151,16,hair);
    if(id%3===2){R(-35,-139,62,10,5,color);R(-49,-134,54,7,3,color)}
    for(let s of [-1,1])E(s*12-1,-112,3.1,4.5,ink);
    P('M-7 -101 Q0 -97 7 -101 Q1 -89 -7 -101Z',ink);
    if(id%2===0)R(4,-70,14,9,3,white);
    end()
  }
  function book(x,y,k,r=0,col=orange,label=false) {
    group(x,y,k,r);R(-50,-60,99,127,10,ink);R(-45,43,89,20,6,white);
    R(-50,-63,100,113,9,col);R(-42,-63,6,113,3,'#FFFFFF60');
    if(label){R(-25,-38,61,40,6,'#FFF6E2');R(-16,-27,44,5,3,ink);R(-16,-16,31,5,3,water)}
    else {R(-21,-32,49,10,5,white);R(-21,-15,37,6,3,'#FFFFFFAA')}
    P('M12 52 H28 V72 L20 66 L12 72Z',butter);end();
  }
  function parcel(x,y,k,r=0,open=0) {
    group(x,y,k,r);
    R(-78,-45,156,109,9,'#DC9145');R(-78,-45,132,109,7,'#F3B45E');
    R(-23,-45,29,48,1,'#FBDE9B');R(-62,18,46,28,4,white);
    for(let i=0;i<6;i++)R(-57+i*6,22,2+i%3,17,0,deep);
    for(let s of [-1,1]){group(-10+s*66,-48,1,-s*open*.72);R(s<0?-5:-64,-3,69,15,2,butter);end()}
    end();
  }
  function coin(x,y,k,r=0){
    group(x,y,k,r);C(0,5,34,ochre);C(0,0,34,butter);C(0,0,25,yellow);txt('¥',0,-1,32,'#9B5B1E');end();
  }
  function stack(x,y,n,p=1){
    for(let i=0;i<n;i++){
      const a=span(p,i/(n+1),(i+1.7)/(n+1));if(a===0)continue;
      group(x,y-i*16-105*(1-a),1,(1-a)*-.25,1,a);
      R(-44,-11,88,17,7,ochre);E(0,-11,44,10,butter);R(-32,-3,7,7,3,'#FBD785');end();
    }
  }
  function pin(x,y,k,col){
    group(x,y,k);P('M0 0 C-4 -2 -36 -35 -36 -54 A36 36 0 1 1 36 -54 C36 -35 4 -2 0 0Z',col);C(0,-54,15,white);end();
  }
  function bubble(x,y,k,col,side=1){
    if(k<.01)return;
    group(x,y,k);R(-63,-31,126,64,24,col);
    poly([22*side,24,38*side,49,47*side,20],col);end();
  }
  function sheet(x,y,k,r,hue,phase,what='file'){
    group(x,y,k,r);
    R(-91,-112,187,232,16,'#779FB7');R(-94,-120,187,232,15,white);
    P('M51 -120 H78 Q93 -120 93 -105 V-77Z','#B8DCF6');
    R(-66,-92,86,15,7,hue);
    for(let i=0;i<4;i++){
      let a=span(phase,.06+.15*i,.29+.15*i);
      if(what==='list'||what==='test'||what==='vote'){
        R(-68,-53+36*i,22,22,5,a>.45?teal:pale);tick(-56,-42+36*i,16,white,span(a,.45,1));
        R(-32,-49+36*i,(85+18*(i%2))*(.65+.35*a),13,6,i%2?'#C4D9EA':'#9FC4DC')
      }else R(-67,-47+34*i,(103+31*(i%2))*a,13,6,i%2?'#A9CBE1':'#C7DEED');
    }
    end();
  }
  function pen(x,y,k,r) {
    group(x,y,k,r);R(-12,-106,24,92,5,yellow);R(-12,-114,24,18,5,coral);R(-12,-99,24,7,2,white);
    poly([-12,-16,12,-16,0,6],skin);poly([-5,-3,5,-3,0,6],ink);end();
  }
  function cog(x,y,k,r,col) {
    group(x,y,k,r);for(let i=0;i<8;i++){
      group(0,0,1,i*PI/4);R(-13,-70,26,24,4,col);end()
    }
    C(0,0,56,col);C(0,0,30,pale);C(0,0,18,deep);end();
  }
  function loupe(x,y,k,r,check) {
    group(x,y,k,r);
    rod(37,37,91,91,24,deep);rod(65,65,93,93,26,blue);
    C(0,0,65,ink);C(0,0,54,'#C7F2FE');R(-36,-27,43,8,4,white);
    if(check)tick(0,7,50,teal,check);
    else {C(-3,7,15,water);C(-8,2,5,white)}
    end()
  }
  function gearTruck(x,y,k,time,speed,packages=0){
    group(x,y,k);
    R(-147,-86,192,139,19,blue);R(-146,-89,185,129,17,water);
    R(-130,-69,152,85,10,white);
    P('M37 -50 H89 Q107 -50 115 -34 L145 8 Q153 20 153 30 V45 Q153 57 142 57 H37Z',yellow);
    P('M55 -37 H90 Q98 -37 105 -26 L124 3 H55Z',deep);
    P('M66 -37 H83 L62 2 H55 V-15Z','#577892');
    R(-152,36,308,22,9,orange);R(131,20,19,13,5,white);
    for(let s of [-92,96]){
      group(s,55,1,time*speed);
      C(0,0,33,ink);C(0,0,18,'#CADCE5');C(0,0,9,deep);C(6,-10,3.5,white);end()
    }
    if(packages)for(let p=0;p<3;p++)parcel(-101+p*48,-23,.26);
    else {book(-82,-26,.47,-.14,orange);arrow(-37,-25,1,-25,8,blue)}
    end();
  }
  function badge(x,y,f,good=true,k=1) {
    if(f<.01)return;
    group(x,y,k*spring(f));C(0,0,41,white);C(0,0,35,good?teal:orange);
    if(good)tick(0,0,42,white,span(f,.25,.75));
    else {R(-5,-22,10,27,5,white);C(0,15,6,white)}end();
  }
  function wheelClock(x,y,k,p,offset=0) {
    group(x,y,k);C(0,9,114,deep);C(0,0,114,blue);C(0,0,97,white);
    for(let i=0;i<12;i++){
      group(0,0,1,i*PI/6);
      R(-3.5,-86,7,i%3===0?17:9,4,i%3===0?ink:'#ADC8DE');end()
    }
    const a=offset+p*TAU;
    rod(0,0,60*sin(a),-60*cos(a),10,coral);rod(0,0,42*sin(-1.1+p*.45),-42*cos(-1.1+p*.45),13,ink);
    C(0,0,11,ink);C(0,0,5,yellow);end();
  }
  function terminal(x,y,k,p,mode) {
    group(x,y,k);R(-23,46,46,66,6,'#7499AE');R(-70,96,140,18,9,deep);R(-161,-106,322,189,20,ink);
    R(-149,-94,298,162,10,white);R(-148,-93,296,29,8,'#C6E6F4');
    for(let i=0;i<3;i++)C(-126+i*16,-78,5,[coral,yellow,teal][i]);
    if(mode===0){book(-86,1,.73,-.04,orange,true);R(-21,-32,118,13,6,blue);R(-21,-8,142*p,10,5,'#9CC3DD');R(-21,20,90,26,10,p>.68?teal:butter);tick(22,33,19,white,span(p,.68,1))}
    if(mode===1){for(let z=0;z<4;z++)R(-118,-46+25*z,(96+z%3*47)*p,13,7,pigments[z]);badge(80,12,span(p,.63,.94))}
    end()
  }
  function miniNote(x,y,text,size=30,col=deep,bg=white,w=215){
    const s=min(size,w/measure(text)),width=measure(text)*s+40;
    R(x-width/2,y-size*.86,width,size*1.72,16,bg);
    txt(text,x,y-1,s,col,true,w);
  }

  // 辨析短片在跟拍镜头中加演算和实例。全景与主课都沿用原来的道具。
  const extra=extraObjects?.({R,C,E,poly,group,end,rod,arrow,txt,tick,star,miniNote,formula,matrix,frameSheet,
    book,parcel,person,gearTruck,sheet,coin,stack,terminal,wheelClock,cog,pin,loupe,badge,shadow,
    clamp,pulse,spring,mix,span,ease,ink,deep,steel,water,blue,white,butter,orange,coral,green,leaf,mint,teal,violet,pale});
  function object(s, progress, t, mini=false, unit=null, index=0) {
    const a=s.action, p=clamp(progress), q=span(p,.08,.83), f=span(p,.12,.9), endFx=span(p,.62,.85);
    const phase=mini?1:clamp(p*1.24),bob=mini?0:sin(t*2.9)*3.5, vibrate=mini?0:sin(t*26)*pulse(p,.4,.25);
    const hue=pigments[((unit?.code?.length||0)*3+index)%6];
    const id=unit?.code||'';
    if(!mini&&extra?.(s,p,t,unit,index))return;
    if(!mini&&(id==='26.2'||id==='26.1')){mailReading(id,index,p);return}
    if(!mini&&worked(id,index,p,q,t,s))return;
    if(!mini&&id==='6.2.3'&&index===1){
      person(-163,102,1.24,3,q);wheelClock(0,-30,.85,.01+.26*q);person(163,102,1.24,1,q);
      arrow(-117,107,113,107,9,blue,q);miniNote(-171,-111,'排队',29,deep,white,110);miniNote(170,-111,'受理',29,deep,white,110);
      return
    }
    switch(a){
      case 'queue':{
        const n=5, shift=q*2.96;
        R(100,-34,116,148,12,water);R(86,-44,143,22,10,blue);
        R(120,-105,84,54,8,deep);R(127,-99,70,40,6,pale);R(155,-52,15,14,2,ink);
        for(let j=n;j>=0;j--){
          const z=j-shift,xx=49-z*54;
          if(z<-.36||xx<-229)continue;
          const fade=span(z,-.36,.02)*span(xx,-229,-198);
          group(xx,104+4*sin(j+t*7),1,0,1,fade);
          person(0,0,1.05,j,0,sin(t*7+j)*.76);end()
        }
        let delta=span(p,.37,.83);
        book(134-delta*77,-87-26*sin(delta*PI),.41,-delta*.13,orange);
        const du=id==='start'?20:null;
        if(du){wheelClock(-66,-129,.53,.06+.82*q);miniNote(61,-132,du+' 分',28,ink,white,115)}
        else wheelClock(-49,-128,.52,.1+.76*q);
        break;
      }
      case 'desk':{
        person(68,28,1.24,0,.56+.28*sin(t*3));
        R(-152,18,304,99,12,'#F1AE62');R(-161,7,322,22,8,'#BA7043');R(-124,48,248,8,4,'#D98C4F');
        terminal(-70,-39,.41,phase,0);
        book(-207+236*q,-58-35*sin(q*PI),.47,-.18,teal,true);
        badge(142,-96,endFx);break;
      }
      case 'book':{
        R(-162,-53,324,158,12,'#BF7542');R(-149,-38,298,122,4,'#8D5039');
        for(let j=0;j<8;j++) {
          if(j===4||j===5)continue;
          const h=91+13*cos(4*j),x=j*36-141;
          R(x,82-h,32,h,6,pigments[j%6]);R(x+3,96-h,26,6,2,white);R(x+8,44,15,29,2,white)
        }
        R(-166,82,332,26,5,'#E9AB66');
        book(mix(33,-39,f),mix(32,-73,f)+bob-61*sin(PI*f),.67+.5*f,-.13*f,blue,true);
        if(endFx>0)star(45,-111,17*endFx,butter,t);
        break
      }
      case 'truck':{
        for(let j=0;j<3;j++)R(-236+25*sin(3*t+j),j*24-48,56+12*j,7,4,white);
        gearTruck(-100+q*186,bob*.55+11,1.15,t,4.6,1);
        if(q>.72)pin(143,-63,spring((q-.72)/.28)*.82,coral);
        break;
      }
      case 'clock':{
        const m=id==='start'?5:null;
        wheelClock(-10,bob,1.12,m?mix(.333,m/60,q):.07+.82*q);
        if(m)miniNote(116,76,round(mix(20,m,q))+' 分钟',32,ink,butter);
        else if(p>.66)star(109,-102,21*endFx,butter,t);
        break
      }
      case 'map':{
        const pts=[[-151,52],[-5,-42],[153,51]];
        P('M-209 54 L-89 -80 L81 -113 L216 26 L111 112 L-101 136Z','#96D19D');
        P('M-209 54 L-89 -80 L-100 136Z','#B5E2A4');
        P('M81 -113 L216 26 L111 112Z','#BDE6AD');
        for(let j=0;j<2;j++){
          const [x,y]=pts[j], [x2,y2]=pts[j+1],z=span(p,.04+j*.31,.42+j*.31);
          rod(x,y+17,x2,y2+17,16,white);if(z)rod(x,y+17,mix(x,x2,z),mix(y,y2,z)+17,9,blue)
        }
        for(let i=0;i<3;i++){
          const [x,y]=pts[i],u=span(p,.04+i*.22,.31+i*.22);
          library(x,y,.337+.07*u,i);
          if(u>.01)pin(x,y-77+3*sin(t*2+i),.47*spring(u),[blue,teal,coral][i])
        }
        const path=q*2,j=min(1,floor(path)),z=path-j,a0=pts[j],b0=pts[j+1];
        gearTruck(mix(a0[0],b0[0],z),mix(a0[1],b0[1],z)+23,.34,t,9);
        break
      }
      case 'build':{
        R(-172,93,344,21,8,deep);
        for(let row=0;row<3;row++)for(let c=0;c<3;c++){
          const u=spring((p-.071*(row*3+c))/.23);
          if(u<.01)continue;
          const x=c*101-151,y=36-row*60-150*(1-u);
          group(x,y,1,0,1,u);R(0,0,98,56,8,[water,'#4BBDA9',yellow][row]);R(16,12,29,32,5,white);R(53,12,27,32,5,pale);end()
        }
        group(0,-86-(1-endFx)*90,1,0,1,endFx);P('M-177 0 L-8 -62 Q0 -66 8 -62 L177 0 L177 12 H-177Z',blue);end();
        break;
      }
      case 'screen':terminal(0,0,1.08,phase,index%2);badge(138,59,endFx);break;
      case 'scan':{
        R(-36,-136,210,254,26,blue);R(-26,-145,201,249,21,ink);R(-9,-126,166,195,12,pale);
        for(let j=0;j<15;j++)R(9+j*9,-85,3+mod(j*3,5),75,1,ink);
        R(9,2,125,9,4,water);R(9,18,99,8,4,'#AACAE0');C(73,85,10,white);
        group(-109+f*45,30+sin(t*2)*5,1,-.29);R(-24,-12,38,100,15,deep);R(-69,-57,127,72,19,blue);R(27,-46,34,50,11,water);end();
        if(p>.11&&p<.8){
          const y=-83+70*(.5+.5*sin(p*18));
          poly([-21,-1,139,y-4,139,y+12],'#FF79666B');
          R(5,y,137,6,3,coral)
        }
        badge(151,-97,endFx);break;
      }
      case 'server':{
        for(let j=0;j<3;j++){
          const v=span(p,.08+j*.17,.36+j*.17);group((1-v)*57,-88+j*79);
          R(-130,-29,260,71,12,deep);R(-130,-31,249,63,11,'#436990');
          R(-108,-9,120,17,6,ink);R(-108,-9,120*v,17,6,aqua);
          C(57,0,8,white);C(88,0,8,v>.55?butter:coral);end()
        }
        book(-166+q*81,15+64*cos(q*PI),.42,.1,butter);break
      }
      case 'cloud':{
        cloud(0,-2+bob,2.37,blue);cloud(-3,-15+bob,2.34,white);
        for(let j=-1;j<=1;j++){
          const y=115-mod((j+1)*.32+1.6*p,1)*148;
          const x=93*j;R(x-23,y-23,46,41,9,[teal,water,orange][j+1]);tick(x,y-3,24)
        }
        badge(0,-75,endFx);break
      }
      case 'net':{
        const pts=[[-152,66],[-99,-85],[75,-91],[158,53],[3,92],[0,-5]];
        for(const [i,j] of [[0,1],[1,2],[2,3],[3,4],[4,0],[1,5],[3,5],[4,5]]){
          let [x,y]=pts[i],[xx,yy]=pts[j],v=mod(p*2+(i+j)*.18,1);
          rod(x,y,xx,yy,13,white);rod(x,y,xx,yy,6,'#689BB4');C(mix(x,xx,v),mix(y,yy,v),10,yellow)
        }
        pts.forEach(([x,y],i)=>{C(x,y,29,white);C(x,y,22,p>.11*i?blue:water);if(p>.1*i)tick(x,y,22,white,span(p,i*.1,i*.1+.18))});
        break
      }
      case 'link': {
        const d=mix(64,0,q);
        group(-d,0);R(-122,-84,123,166,16,blue);C(2,0,28,blue);R(-102,-55,58,11,5,'#B2E7FE');end();
        group(d,0);P('M0 -68 Q0 -84 16 -84 H107 Q123 -84 123 -68 V68 Q123 84 107 84 H16 Q0 84 0 68 V28 C40 34 40 -34 0 -28Z',teal);end();
        badge(54,-74,endFx);break
      }
      case 'lock':{
        group(0,-4-(1-f)*36);
        R(-72,-109,144,155,63,deep);R(-46,-82,92,136,40,pale);R(31,-14,48,47*(1-f),7,pale);end();
        R(-111,-29,222,151,22,ochre);R(-111,-37,222,149,22,butter);
        C(0,23,24,deep);P('M-11 34 H11 L16 77 H-16Z',deep);
        badge(103,-48,endFx);break;
      }
      case 'shield':case 'risk': {
        const off=30*(1-q);
        group(-11+off+vibrate*3,3+bob,1.13,.03*sin(t*3));
        P('M0 -119 Q40 -88 103 -84 C104 14 93 71 0 119 C-93 71 -104 14 -103 -84 Q-40 -88 0 -119Z',deep);
        P('M0 -103 Q38 -73 89 -71 Q92 56 0 103 Q-92 56 -89 -71 Q-38 -73 0 -103Z',teal);
        P('M0 -103 Q38 -73 89 -71 Q92 56 0 103Z','#37BEB0');tick(0,-8,85,white,span(p,.26,.76));end();
        for(let j=0;j<3;j++){
          let u=clamp(p*2.3-j*.39);if(u<=0||u>=1)continue;
          group(230-110*sin(PI*u),-126+j*59+94*u+20*u*u,.6,u*4);R(-24,-24,48,48,10,orange);C(0,0,8,butter);end()
        }
        break
      }
      case 'split':case 'merge':case 'branch':case 'sort': {
        const invert=a==='merge',N=a==='branch'?2:3;
        const main=invert?138:-138;
        for(let j=0;j<N;j++){
          const y=(j-(N-1)*.5)*(N===3?91:162), side=-main, xx=main*.34;
          const v=span(p,.09+j*.12,.53+j*.12);
          rod(main,0,xx,0,13,white);rod(xx,0,side,y,13,white);
          if(invert)arrow(side-27,y,main-44,0,9,blue,v);
          else arrow(xx,0,side-38,y*.81,9,pigments[j],v);
          const k=invert?1:.5+.5*v;
          group(side,y,k);R(-38,-32,76,64,13,pigments[j]);
          if(a==='sort') {if(j===0)C(0,0,15,white);if(j===1)R(-14,-14,28,28,4,white);if(j===2)poly([0,-18,17,14,-17,14],white)}
          else if(a==='branch')txt(j?'B':'A',0,-1,32,white);
          else tick(0,0,32,white,span(p,.23+j*.12,.57+j*.12));
          end();
          const m=mod(p*1.6-j*.22,1);C(mix(invert?side:xx,invert?main:side,m),y*(invert?1-m:m),8,butter);
        }
        if(a==='branch')pin(main,35,1.17,orange);
        else parcel(main,0,.68,0,.7*(!invert?q:1-q));
        if(invert)badge(main+22,-60,endFx,true,.8);
        break
      }

      case 'list':case 'file':case 'test':case 'stamp':case 'sign':case 'contract':case 'vote':{
        if(a==='contract'||a==='test'){sheet(-47,5,.94,-.18,teal,phase)}
        const isPen=a==='sign'||a==='contract',isCheck=a==='test'||a==='list'||a==='vote';
        sheet(0,-5,1.04,.035*sin(t*1.8),hue,phase,isCheck?'list':'file');
        if(isPen){
          R(-59,43,126,37,10,white);
          const pts=[-55,71,-28,44,-42,68,8,49,-11,73,39,53,62,63];
          for(let j=0;j<6;j++){
            const l=clamp(q*6-j),i=j*2;
            if(l)rod(pts[i],pts[i+1],mix(pts[i],pts[i+2],l),mix(pts[i+1],pts[i+3],l),5,blue)
          }
          const j=min(5,floor(q*6))*2, v=mod(q*6,1);
          pen(mix(pts[j],pts[j+2],q===1?1:v)+endFx*71,mix(pts[j+1],pts[j+3],v)-endFx*64,1.28,.56);
        }
        if(a==='stamp'){
          const down=pulse(p,.51,.118);
          if(p>.5)badge(25,49,span(p,.5,.69),true,.88);
          group(43+61*(1-down),40-134*(1-down),1,.24*(1-down));
          R(-38,-60,76,45,16,ink);R(-61,-24,122,29,10,coral);R(-56,0,112,11,5,'#9F3A39');C(0,-70,34,coral);R(-19,-88,23,7,4,'#FFB89F');end()
        }
        if(a==='vote')for(let j=0;j<3;j++){
          group(120+(j%2)*28,-79+85*j,1,0,1,span(p,.07+j*.17,.34+j*.17));R(-25,-23,50,45,9,teal);tick(0,0,30);end()
        }
        if(a==='file')pen(-63+mod(phase*4,1)*104+endFx*90,-53+min(3,floor(phase*4))*33-endFx*52,1,.68);
        if(a==='test')badge(104,-56,endFx);break
      }
      case 'archive':case 'version':case 'undo':{
        const backwards=a==='undo',z=backwards?1-q:q;
        if(a==='archive'){
          R(-155,-23,310,132,13,ochre);R(-149,-54,135,54,13,ochre);
          for(let j=0;j<3;j++){
            let v=span(p,j*.16,j*.16+.4);
            sheet(-50+j*39-60*(1-v),11-(1-v)*108,.65,.1*(j-1),pigments[j],1)
          }
          P('M-164 0 Q-164 -11 -149 -11 H152 Q174 -11 169 10 L149 109 Q147 121 132 121 H-135 Q-152 121 -152 100Z',butter);R(-56,19,112,23,9,white);
          badge(119,75,endFx,true,.82)
        }else{
          sheet(-108,bob,.82,-.12,orange,1);sheet(116,-bob,.82,.1,teal,1);
          miniNote(-108,27,'V1',33,white,blue);
          miniNote(116,27,'V2',33,white,teal);
          arrow(backwards?27:-27,-18,backwards?-29:29,-18,11,deep,phase);
          badge(-117+z*241,-91,.8,true,.75);
        }
        break
      }
      case 'gate':{
        R(105,-8,62,118,11,orange);R(101,96,70,19,5,deep);
        group(135,-10,1,1.18*f);R(-270,-17,288,34,13,white);
        for(let i=0;i<5;i++)poly([-259+49*i,-15,-233+49*i,-15,-249+49*i,15,-275+49*i,15],coral);
        C(0,0,24,deep);C(0,0,11,white);end();
        R(-177,-120,63,122,24,deep);C(-145,-85,20,p<.55?coral:steel);C(-145,-35,20,p>.55?aqua:steel);
        gearTruck(-95+129*span(p,.51,.93),71,.55,t,p>.5?5:0);
        break
      }
      case 'target':{
        group(56,3+bob);
        R(-39,64,24,69,6,deep);R(13,64,24,69,6,deep);
        [117,92,68,43,22].forEach((r,i)=>C(0,0,r,i%2?white:i===4?butter:coral));
        const a=spring((p-.17)/.5);
        group(-211*(1-a),97*(1-a),1,-.32-.19*(1-a));arrow(-126,0,8,0,14,ink);
        poly([-125,1,-144,-24,-110,-24,-88,1,-110,24,-144,24],teal);
        end();end();star(167,-93,21*endFx);break
      }
      case 'flag':{
        R(-73,-131,13,242,6,deep);C(-66,-136,13,yellow);
        for(let j=0;j<3;j++)R(-144+j*29,71+j*16,238,17,7,[teal,water,blue][j]);
        group(-63,38-q*162,1,0,1+.06*sin(t*4));
        P('M0 0 Q45 -13 94 2 T194 -4 L160 39 L196 85 Q143 99 93 86 T0 85Z',orange);tick(75,39,54,white,phase);end();star(147,-114,21*endFx,butter,t);break
      }
      case 'team':case 'people':case 'talk':case 'train':{
        if(a==='train'){terminal(0,-40,1,phase,1);person(111,105,.93,2,.78+.2*sin(3*t));person(-95,124,.82,0,.5*f)}
        else if(a==='talk'){
          person(-99,122,1.18,2,.4+.24*sin(t*2));person(102,122,1.2,1,.6*endFx);
          const reply=span(p,.31,.65);
          bubble(-79,-108,1.02,blue,1);bubble(96,-88,reply,teal,-1);
          for(let j=0;j<3;j++) C(-102+j*23,-108+6*sin(5*t+j),6,white);
          tick(96,-88,36,white,span(p,.51,.77))
        }else{
          for(let j of [0,2,1]){
            const v=span(p,.02+.08*j,.44+.11*j);
            person((j-1)*(115+51*(1-v)),108+(j===1?12:0)+3*cos(t*3+j),j===1?1.34:1.19,(a==='team'?0:3)+j,j===2?q*.7:0,sin(6*t)*(1-v))
          }
          if(a==='team')badge(7,-127,span(p,.38,.76),true,.82);
          else {bubble(-6,-133,.79*spring((p-.24)/.5),white,1);if(p>.5)txt('?',-7,-135,34,ink)}
        }
        break
      }
      case 'mail':{
        const x=mix(-118,67,q);
        group(x,48-115*sin(q*PI)+bob,1,-.16+.27*q);
        R(-101,-65,202,133,14,deep);R(-102,-70,204,130,14,butter);
        P('M-101 -56 L-9 23 Q0 32 9 23 L101 -56 V-60 Q101 -70 89 -70 H-90 Q-101 -70 -101 -56Z',ochre);
        P('M-101 -66 L-10 10 Q0 18 10 10 L101 -66 Q101 -75 88 -75 H-89 Q-101 -75 -101 -66Z',white);
        for(let j=0;j<3;j++)R(-170-j*14,-34+j*25,48+9*j,7,4,white);
        end();badge(149,-42,endFx);break
      }
      case 'calendar':{
        R(-141,-104,282,232,17,deep);R(-141,-113,282,231,17,white);
        R(-141,-114,282,63,16,hue===butter?orange:hue);R(-141,-80,282,31,0,hue===butter?orange:hue);
        for(let j of [-91,89])R(j-7,-132,15,49,8,deep);
        for(let j=0;j<12;j++){
          const x=-94+j%4*62,y=-17+floor(j/4)*49;
          const z=span(p,.06+j*.052,.26+j*.052);
          R(x-23,y-18,46,36,8,z>.6?teal:pale);
          if(z>.6)tick(x,y,23,white,span(z,.55,1));
          else txt(j+1,x,y-1,21,steel)
        }
        if(p>.25)pin(-93+62*(floor(11.99*q)%4),-25+49*floor(11.99*q/4),.55,orange);
        break
      }
      case 'path':{
        const pts=[[-176,0],[0,-83],[0,83],[176,0]];
        for(let j=0;j<4;j++){
          const [x,y]=pts[[0,0,1,2][j]],[xx,yy]=pts[[1,2,3,3][j]];
          rod(x,y,xx,yy,22,white);arrow(x,y,mix(x,xx,.8),mix(y,yy,.8),9,j%2?teal:blue,span(q,(j>1?.48:0),(j>1?1:.48)));
        }
        pts.forEach(([x,y],i)=>{C(x,y,32,deep);txt('ABCD'[i],x,y-1,31,white)});
        C(-176+352*q,-83*(1-abs(2*q-1)),13,butter);break
      }
      case 'bar':{
        for(let j=0;j<5;j++){
          const x=-176+j*47,y=-100+j*47,z=span(p,j*.095,j*.095+.41);
          R(-177,y,362,26,9,white);R(x,y,(174-j*11)*z,26,9,[water,teal,orange,blue,green][j])
        }
        R(-161+q*313,-126,8,260,4,ink);C(-157+q*313,-126,10,ink);break
      }
      case 'calc':{
        group(-6,-9,1.07,-.06);
        R(-98,-113,196,243,18,ink);R(-98,-120,196,238,18,deep);
        R(-80,-101,160,56,11,'#DEFFDC');txt(measure(s.label)>6?'= ?':s.label||'0',0,-74,31,ink,true,142);
        for(let j=0;j<12;j++){
          let x=-56+(j%3)*56,y=-18+floor(j/3)*35;
          R(x-23,y-14,46,28,7,(floor(12*p)===j||j===11)?butter:pale);
          txt('789456123+0='[j],x,y-1,20,ink)
        }
        end();break
      }
      case 'coins':{
        stack(-105,94,4,clamp(p*1.5));stack(0,94,8,clamp(p*1.3));stack(104,94,6,clamp(1.25*p));
        coin(-107+168*q,-71-56*sin(PI*q)+bob,1.21,q*.66);break
      }
      case 'scale':case 'law':{
        R(-12,-100,24,209,10,deep);R(-83,94,167,24,12,deep);
        const theta=mix(.17,-.12,span(p,.05,.54))*(1-.96*span(p,.52,.94));
        group(0,-63,1,theta);R(-163,-8,326,16,8,blue);C(0,0,18,deep);C(0,0,9,butter);
        for(let j of [-1,1]){
          group(j*135,0,1,-theta);
          rod(0,0,57,107,5,deep);rod(0,0,-57,107,5,deep);
          if(a==='law'){if(j<0)book(0,74,.43,.08,coral);else sheet(0,65,.33,.12,blue,1)}
          else if(j<0)coin(0,71,.92);else parcel(0,74+.5*bob,.43);
          P('M-68 103 H68 Q60 141 0 141 Q-60 141 -68 103Z',j<0?teal:orange);end()
        }
        end();if(a==='law')C(0,-104,21,yellow);break
      }
      case 'chart':{
        R(-173,96,352,13,6,deep);
        let last=null;
        for(let j=0;j<5;j++){
          const x=-134+j*67,y=92-[85,133,113,161,187][j]*span(p,.03+.103*j,.39+.09*j);
          R(x-21,y,42,97-y,9,j===4?teal:water);
          if(last)rod(last[0],last[1],x,y-21,7,orange);
          C(x,y-21,12,butter);C(x,y-21,6,orange);last=[x,y-21];
        }
        break
      }
      case 'gauge':{
        group(0,49,1.03);
        P('M-171 12 A171 171 0 0 1 171 12Z',ink);P('M-154 12 A154 154 0 0 1 154 12Z',white);
        for(let i=0;i<25;i++){
          group(0,9,1,-PI/2+i*PI/24);
          R(-5,-137,11,35,5,i<8?orange:i<16?butter:teal);end()
        }
        group(0,8,1,mix(-1.28,.93,q)+.07*sin(t*4));P('M-10 5 L0 -134 L10 5Z',deep);end();C(0,8,23,ink);C(0,8,11,water);
        R(-179,8,358,18,8,ink);end();break
      }

      case 'inspect':case 'search':{
        if(a==='search'){
          for(let j=0;j<3;j++)book((j-1)*111,-4+j*6+.6*bob,.91,.07*(j-1),[water,orange,teal][j],true);
        }else sheet(-22,0,1,-.09,blue,1,'list');
        loupe(-107+179*f,-64+94*abs(sin(q*4)),.98,-.24+.3*q,endFx);break
      }
      case 'fix':case 'gear':{
        cog(-49,28,1.25,t*.92,blue);cog(59,-60,.97,-t*1.17,teal);
        if(a==='fix'){
          group(51,0,1,.58+.3*sin(t*2.9));
          R(-16,-51,32,181,16,butter);
          P('M-16 -19 Q-72 -37 -36 -98 L-18 -57 H20 L31 -98 Q71 -48 16 -20Z',yellow);
          C(0,106,8,deep);end()
        }else cog(87,69,.67,t*1.55,orange);
        star(-110,-91,18*endFx,yellow,t);break
      }
      case 'loop':{
        group(0,0,1,p*1.85+.08*t);
        for(let j=0;j<3;j++){
          group(0,0,1,j*TAU/3);
          P('M-8 -129 A129 129 0 0 1 123 -40 L141 -45 L120 -1 L81 -30 L99 -34 A105 105 0 0 0 -8 -105Z',[blue,teal,orange][j]);end()
        }
        end();book(0,bob,.8,-.12,water,true);badge(47,53,endFx,true,.64);break
      }
      case 'alert':{
        group(vibrate*8,bob,1+abs(vibrate)*.06);
        P('M-16 -124 Q0 -150 16 -124 L146 81 Q162 112 128 112 H-128 Q-159 112 -147 81Z',orange);
        P('M-11 -91 Q0 -111 11 -91 L116 72 Q127 95 102 95 H-102 Q-127 95 -116 72Z',butter);
        R(-13,-51,26,76,13,deep);C(0,57,15,deep);
        if(!mini)for(let j of [-1,1])for(let k=0;k<3;k++){
          group(j*106,-77,1,j*(k*.49+.4));R(-5,-56,10,25+abs(11*sin(t*5)),5,orange);end()
        }
        end();break
      }
      case 'box':{
        if(p<.79)book(0,-90+101*f+.5*bob,.93,-.12,teal,true);
        parcel(0,34,1.44,0,1-span(p,.33,.8));badge(98,-59,endFx);break
      }
      case 'idea':{
        group(0,bob,1+.08*pulse(p,.58,.16));
        C(0,-31,88,q>.47?butter:'#FFEEBA');R(-44,-10,88,100,17,q>.47?butter:'#FFEEBA');
        rod(-34,-32,0,39,9,ochre);rod(34,-32,0,39,9,ochre);R(-46,65,92,47,16,deep);R(-50,79,100,9,4,water);
        for(let j=0;j<7;j++){
          group(0,-24,1,(j-3)*PI/5);
          R(-6,-132+3*sin(t*3),12,32*span(p,.36,.62),6,orange);end()
        }
        end();break
      }
      case 'key':{
        group(mix(-54,45,f),-3+bob,1,-.52+.63*q);
        C(-72,0,71,ochre);C(-72,-6,71,butter);C(-80,-3,34,deep);C(-80,-8,32,pale);R(-18,-16,174,39,10,ochre);
        R(-18,-23,174,37,9,butter);R(59,0,27,55,7,butter);R(120,0,34,66,5,butter);
        end();badge(135,-74,endFx);break
      }
      default:throw Error('未绘制动作 '+a);
    }
  }

  // Computations use the numbers of this lesson, including the conditions in the narration.
  function formula(lines,p) {
    lines.forEach((s,i)=>{
      const z=span(p,.04+i*.17,.4+i*.17);
      group(23*(1-z),(i-(lines.length-1)/2)*84,.95+.05*z,0,.95+.05*z,.23+.77*z);
      miniNote(0,0,s,36,i===lines.length-1?white:ink,i===lines.length-1?blue:white,481);end()
    })
  }
  function matrix(row,col,nums,chosen,p,foot){
    R(-212,-148,424,258,23,white);R(-207,-145,414,66,18,'#DCEEF9');
    col.forEach((s,i)=>txt(s,-16+141*i,-112,29,deep,true,132));
    row.forEach((s,j)=>{
      txt(s,-150,-32+85*j,28,ink,true,101);
      nums[j].forEach((n,i)=>{
        let x=-16+i*141,y=-32+j*85,h=chosen.includes(j*2+i),v=span(p,.17+.11*(2*j+i),.47+.1*(2*j+i));
        R(x-62,y-35,124,69,10,h&&v>.31?teal:pale);
        txt(n,x,y,33+3*v,h&&v>.31?white:ink,true,115)
      })
    });
    miniNote(0,131,foot,29,white,deep,446);
  }
  // 例题按条件推进。图中单位、取数口径和推导步骤均与同期讲解一致。
  function frameSheet(){R(-245,-158,490,314,29,'#B9DBE4');R(-245,-164,490,314,29,white)}
  function connections(id,i,p,t){
    const enlarged=id==='14.6',many=enlarged&&i>0;
    const hub=!enlarged&&i===4;
    const points=[];
    for(let k=0;k<(many?7:5);k++){
      const a=TAU*(k/(many?7:5))-.5*PI;
      points.push([182*cos(a),103*sin(a)-27]);
    }
    if(hub){
      points[0]=[0,-26];
      for(let k=1;k<=4;k++)points[k]=[(k%2?1:-1)*145,(k>2?1:-1)*84-25];
    }
    const edges=[];
    for(let a=0;a<points.length;a++)for(let b=a+1;b<points.length;b++){
      if(hub&&a!==0||i===1&&many&&a===5&&b===6)continue;
      edges.push([a,b])
    }
    edges.sort(([a,b],[c,d])=>Number(b>=5)-Number(d>=5));
    edges.forEach(([a,b],j)=>{
      const from=points[a],to=points[b];
      const old=many&&b<5;
      let z=old?1:span(p,.05+.51*j/edges.length,.31+.51*j/edges.length);
      if(!enlarged&&i===0)z=0;
      const col=old?'#83ABD0':b===6&&a===5?coral:b>=5?teal:blue;
      if(z>0)rod(from[0],from[1],mix(from[0],to[0],z),mix(from[1],to[1],z),6,col);
      if(!enlarged&&i===1){
        const k=mod(t*.43+j*.21,1);
        for(const z of [k,1-k])C(mix(from[0],to[0],z),mix(from[1],to[1],z),7,k===z?orange:yellow)
      }
    });
    points.forEach(([x,y],j)=>{
      let k=many&&j>=5?spring(span(p,0,.22)):1;
      if(k<=0)return;
      group(x,y,k);
      C(0,0,31,white);C(0,0,26,j===0?deep:j>=5?teal:water);
      C(0,-8,9,white);E(0,11,15,8,white);end()
    });
    const msgs=enlarged?['5 × 4 ÷ 2 = 10 条','2 × 5 = 10 条','10 + 10 + 1 = 21 条']:
      ['3 + 1 + 1 = 5 人','5 × 4 = 20 次','20 ÷ 2 = 10 条','n (n − 1) ÷ 2','星形网络仅剩 4 条'];
    miniNote(0,134,msgs[i],30,white,deep,430);
  }
  function measureChart(i,p){
    frameSheet();
    const x=n=>-105+40*n,y=n=>101-(n-1)*152;
    for(const [v,col,label]of [[1,teal,'下限 1'],[2,teal,'上限 2'],[1.6,coral,'控制 1.6']]){
      if(i===0&&v===1.6||i===3&&v===1.6)continue;
      txt(label,-173,y(v),23,col,true,112);rod(-112,y(v),209,y(v),4,col)
    }
    const a=i===3?[2.17,2.2,2.18,2.22,2.21,2.2,2.18,2.22]:[1.42,1.31,1.45,1.37,1.41,1.36,1.39,1.8];
    for(let j=0;j<a.length;j++){
      const v=span(p,.04+.07*j,.21+.07*j),xx=x(j),yy=y(a[j]);
      if(j>0)rod(x(j-1),y(a[j-1]),mix(x(j-1),xx,v),mix(y(a[j-1]),yy,v),5,deep);
      C(xx,yy,(j===a.length-1?12:7)*v,(j===a.length-1&&i>0||i===3)?orange:blue)
    }
    txt(i===3?'稳定超出合同上限':'单位为秒',0,i===3?31:-121,28,deep)
  }
  function twoLines(i,p){
    frameSheet();
    const x=n=>-180+n*.247,y=n=>93-n*.0146;
    arrow(-180,96,-180,-136,5,ink);arrow(-184,93,205,93,5,ink);
    const end=1400*span(p,.03,.64);
    rod(x(0),y(6000),x(end),y(6000+4*end),6,blue);
    rod(x(0),y(0),x(end),y(10*end),6,teal);
    txt('自制',-80,-44,24,blue);txt('外购',-8,20,24,teal);
    txt('元',-211,-109,22,ink);txt('张',195,122,22,ink);
    if(i===0||i===1){txt(i?'每张差 6 元':'固定 6000 元',-65,-118,24,ink,true,177)}
    else{
      const z=span(p,.45,.75);
      rod(x(1000),93,x(1000),mix(93,y(10000),z),4,orange);
      C(x(1000),y(10000),12*z,orange);txt('1000',x(1000),118,23,ink);
      if(i===2)txt('同为 1 万元',-64,-114,24,ink);
      else{
        rod(x(1200),y(10800),x(1200),y(12000),6,coral);
        C(x(1200),y(10800),8,blue);C(x(1200),y(12000),8,teal);
        txt('省 1200 元',-64,-114,25,ink)
      }
    }
  }
  function cdf(i,p){
    frameSheet();
    const x=n=>-157+(n-50)*17,y=n=>102-230*n;
    arrow(-157,103,211,103,5,deep);arrow(-157,106,-157,-138,5,deep);
    const val=m=>1/(1+Math.exp(-.457*(m-63)-Math.log(4)));
    for(let a=50;a<70;a+=.5){
      const b=a+.5;rod(x(a),y(val(a)),x(b),y(val(b)),7,teal)
    }
    const xx=x(63),yy=y(.8);
    txt('80%',-203,yy,23,blue);
    const f=span(p,.02,.34),g=span(p,.34,.7);
    rod(-155,yy,mix(-155,xx,f),yy,4,blue);
    rod(xx,yy,xx,mix(yy,102,g),5,blue);
    C(xx,yy,12*span(p,.14,.46),blue);
    if(g>.47||i)txt(i===2?'63':'63 万元',xx,125,23,blue);
    if(i===2){
      const a=x(60);rod(a,102,a,y(val(60)),4,orange);
      txt('60',a-7,125,23,ochre);
      txt('差 3 万',-63,-119,25,deep);
      for(const z of [-1,1])arrow((xx+a)/2,69,z<0?a:xx,69,5,orange)
    }
  }
  function earnedTime(i,p){
    frameSheet();
    const x=t=>-137+(t-5)*316,y=n=>104-(n-20)*19;
    arrow(-137,104,209,104,5,deep);arrow(-137,104,-137,-135,5,deep);
    for(const v of [20,24,30])txt(v+' 万',-188,y(v),23,deep);
    const z=span(p,.04,.63);
    rod(x(5),y(20),x(5+z),y(20+10*z),8,teal);
    for(const w of [5,6])txt('第 '+w+' 周',x(w),127,23,deep);
    if(i>0){rod(x(5),y(24),x(5+.4*z),y(24),5,blue);C(x(5.4),y(24),10*z,blue)}
    if(i>=2){
      rod(x(5.4),y(24),x(5.4),mix(y(24),104,z),5,blue);
      txt('5.4',x(5.4),127,24,blue);
      txt(i===2?'4 ÷ 10 = 0.4':i===3?'5.4 − 6 = −0.6':'5.4 ÷ 6 = 0.9',-13,-111,28,blue,true,216)
    }
  }
  function applyBudget(id,i,p){
    frameSheet();
    const stacked=id==='11.5.2',v=stacked?[56,4,6]:[15,25,20,6],color=stacked?[water,teal,orange]:[blue,water,teal,orange];
    let active=stacked?(i===0?1:3):i+1;
    txt(stacked?'成本逐层汇总':'十二周资金安排',0,-123,30,ink);
    const labs=stacked?['工作','应急','管理']:['前四周','中四周','后四周','管理'];
    for(let j=0;j<v.length;j++){
      const k=span(p,j*.119,.39+.119*j)*(j>=active?.16:1),x=-209+419*(j+.5)/v.length;
      R(x-9,-94,18,18,5,color[j]);txt(labs[j],x,-50,24,deep);txt(v[j]+' 万',x,-13,25,color[j]);
      const xx=-211+6.39*v.slice(0,j).reduce((r,t)=>r+t,0);
      R(xx,18,k*(v[j]*6.39-2),36,4,color[j])
    }
    const num=v.slice(0,active).reduce((a,b)=>a+b,0);
    txt(stacked?(i?'基准 60 万　预算 66 万':'工作估算 56 万'):(i===3?'预算 66 万':'累计 '+num+' 万'),0,106,30,deep,true,432)
  }
  function reusable(id,i,p,q,t){
    if(id==='14.3.2'||(id==='14.6'&&i<=2)){connections(id,i,p,t);return true}
    if(id==='12.6'&&i!==2){measureChart(i,p);return true}
    if(id==='16.3.2'&&i!==4){twoLines(i,p);return true}
    if(id==='15.6.3'&&i<=2){cdf(i,p);return true}
    if(id==='11.1.3'){earnedTime(i,p);return true}
    if(id==='11.5.2'&&i<=1||id==='11.5.3'&&i<=3){applyBudget(id,i,p);return true}
    if(id==='4.3'&&i===2){
      for(let j=0;j<10;j++){
        const x=(j%5-2)*85,y=floor(j/5)*100-88;
        book(x,y,.59,-.074,j<8?teal:orange);
        if(j<8)tick(x,y,24,white,span(p,j*.064,.27+j*.064))
      }
      miniNote(0,128,p<.58?'按到期　8 ÷ 10 = 80%':'只看已还　8 ÷ 8 = 100%',30,white,blue,424);return true
    }
    if(id==='7.2.3'&&i===4){
      frameSheet();
      [30,20,10,5].forEach((v,j)=>{
        const y=-112+j*74,z=span(p,j*.14,.37+j*.14),w=4.4*v*z;
        txt(['粗估','初研','详研','设计'][j],-178,y,26,ink);
        R(3-w,y-18,w*2,36,8,pigments[j]);txt('±'+v+'%',185,y,25,deep);
      });return true
    }
    if(id==='9.8.2'&&i>0){
      frameSheet();
      for(const [j,amount]of [4,10].entries()){
        const x=-87+174*j,z=i===1&&j===1?0:span(p,j*.19,.54+j*.19),h=17*amount*z;
        R(x-49,58-h,98,h,11,j===0?water:orange);txt(['上轮 2/50','本轮 1/10'][j],x,98,25,deep);
        if(z>.27)txt(amount+'%',x,26-h,30,ink)
      }return true
    }
    if(id==='13.4.2'&&i===2){
      for(let j=0;j<5;j++){
        const x=-172+j*87,k=spring(span(p,.05+j*.087,.38+j*.1));
        if(k>.02)person(x,49,.82*k,j,.5*sin(t*2+j));
      }
      miniNote(0,118,p<.53?'1080 ÷ 225 = 4.8':'向上取整　至少 5 人',32,white,deep,438);return true
    }
    if(id==='15.6.2'&&i===2){
      frameSheet();
      txt('到达时刻的变动幅度',0,-116,29,ink);
      for(let j=0;j<3;j++){
        const y=-42+67*j,z=span(p,.12*j,.52+.1*j),a=[132,81,32][j]*z,b=[161,106,43][j]*z;
        txt(['等车','装卸','其他'][j],-187,y,25,deep);
        R(37-a,y-19,a,38,5,water);R(37,y-19,b,38,5,orange);
      }
      rod(37,-71,37,120,4,ink);return true
    }
    return false
  }
  function worked(id,i,p,q,t,s) {
    const eq=calculations[id]?.[i];
    if(eq){formula(eq,p);return true}
    if(reusable(id,i,p,q,t))return true;
    if(id==='13.4.1'){
      if(i===0){
        for(let j=0;j<3;j++) for(let k=0;k<5;k++)book(-126+k*66,-70+j*72-44*(1-q),.43,-.07,pigments[(k+j)%6]);
      }else if(i===1){person(-103,89,1.44,1,q);book(20,-28,.93,.12,water,true);miniNote(99,94,'75 册 / 小时',31,deep,white,258)}
      else if(i===2){wheelClock(0,-7,1.04,q*.25);miniNote(134,72,'3 小时',30,deep,butter)}
      else formula(['共 1080 册','每人 75 × 3 册','至少需要几人？'],p);
      return true
    }
    if(id==='10.7.2'||(id==='10.9'&&i<4)||(id==='10.5.3'&&i!==2)){
      const fast=id==='10.9',num=id!=='10.5.3', adj=i===0?0:i===1?round(2*q):i===2?2+round(q):2;
      const b=fast?5-adj:5, d=fast&&i===3?2-round(q):2,top=2+b+d,btm=5+d;
      const nodes=[[-190,0,'准备',2],[0,-94,'接口',b],[0,94,'清洗',3],[190,0,'联调',d]];
      for(let [from,to] of [[0,1],[0,2],[1,3],[2,3]]){
        const [x,y]=nodes[from],[xx,yy]=nodes[to],critical=(from===1||to===1?top>=btm:btm>=top);
        arrow(mix(x,xx,.18),mix(y,yy,.18),mix(x,xx,.69),mix(y,yy,.69),11,critical&&num?orange:blue);
        const pos=mod(p*1.8+from*.5,1);C(mix(x,xx,pos),mix(y,yy,pos),10,butter)
      }
      for(let [x,y,v,n] of nodes){R(x-62,y-40,124,80,17,deep);txt(v,x,y-(num?17:0),28,white);if(num)txt(n+' 天',x,y+17,27,butter)}
      if(num){
        if(!fast&&i>2){miniNote(0,-1,i===3?'4 − 2 = 2':'7 − 5 = 2',28,ink,white,161)}
        else miniNote(0,0,top+' / '+btm+' 天',30,ink,white,137)
      }
      return true
    }
    if(id==='10.6.2'&&i>=2){
      formula([
        ['乐观 1　最可能 4　悲观 13','(1 + 4 + 13) ÷ 3','期望 6 天'],
        ['1 + 4 × 4 + 13 = 30','30 ÷ 6','期望 5 天'],
        ['(13 − 1) ÷ 6 = 2 天','标准差约 2 天','方差约 4 天²']
      ][i-2],p);return true
    }
    if(id==='11.6.2'||(id==='finish1'&&[1,2,3].includes(i))){
      if(id==='11.6.2'&&i>=3){formula(i===3?['剩余工作 60 − 24 = 36','剩余资金 60 − 27 = 33','TCPI = 36 ÷ 33 ≈ 1.09']:['现有 CPI ≈ 0.89','所需 TCPI ≈ 1.09','复核估算和纠偏措施'],p);return true}
      const end=id==='finish1';
      const lines=[['PV',30,water],['EV',24,teal],['AC',27,orange]];
      R(-250,-150,500,235,24,white);
      lines.forEach(([n,v,col],j)=>{
        const y=-107+68*j;
        txt(n,-198,y,33,ink);R(-145,y-18,263,36,9,pale);R(-145,y-18,263*v/30*span(p,j*.09,.55+j*.08),36,9,col);txt(v+' 万',174,y,29,ink)
      });
      miniNote(0,120,end?['','SV = 24 − 30 = −6 万','CV = 24 − 27 = −3 万','SPI = 0.8　CPI ≈ 0.89'][i]:['CV = 24 − 27 = −3 万','CPI = 24 ÷ 27 ≈ 0.89','SV = −6 万　 SPI = 0.8'][i],31,white,blue,476);
      return true
    }
    if((id==='18.9'&&i===0)||(id==='6.2.3'&&i===2)||(id==='finish3'&&i===1)){
      if(id==='6.2.3'&&i===2){
        [4,5,9].forEach((v,j)=>{const x=-148+j*148;person(x,43,1.03,j,.23*sin(t*2+j));miniNote(x,-124,v+' 分',28,deep,white)});
        miniNote(0,113,p<.55?'4 + 5 + 9 = 18':'18 ÷ 3 = 6 分钟',34,white,blue,453)
      }else if(id==='18.9'){
        for(let j=0;j<10;j++){
          const x=-210+j*46,h=(j===9?159:46)*span(p,.03*j,.39+.03*j);
          R(x-16,65-h,32,h,8,j===9?orange:teal);txt(j===9?'14':'4',x,39-h,26,ink)
        }
        miniNote(0,115,'(9 × 4 + 14) ÷ 10 = 5 分钟',30,white,blue,463)
      }else formula(['100 人合计 460 分钟','460 ÷ 100 = 4.6 分钟','4.6 ≤ 5　平均达标'],p);
      return true
    }
    if(id==='21.2.1'&&i>0){
      const X=x=>x*57-107,Y=y=>130-y*43;
      R(-230,-165,452,329,25,white);
      if(i>1)poly([X(0),Y(0),X(0),Y(4),X(2),Y(2),X(3),Y(0)],'#A7E5D6');
      arrow(X(0),Y(0),X(0),Y(6.6),6,deep);arrow(X(0),Y(0),X(5.05),Y(0),6,deep);
      txt('小箱',X(-1),Y(6.18),23,deep);txt('大箱',X(4.9),Y(.69),23,deep);
      rod(X(0),Y(4),X(4*q),Y(4-4*q),6,blue);rod(X(0),Y(6),X(3*q),Y(6-6*q),6,orange);
      if(i>1){
        for(let [x,y,dx,dy] of [[0,4,-55,0],[3,0,1,-28],[2,2,54,-26]]){
          const best=i>=3&&x===2;
          C(X(x),Y(y),best?12:8,best?coral:deep);txt('('+x+','+y+')',X(x)+dx,Y(y)+dy,23,best?coral:ink)
        }
      }
      txt(i<3?'max  3x + 2y':'3×2 + 2×2 = 10',90,-122,26,ink,true,226);return true
    }
    if(id==='21.2.2'&&i>0){
      const c=i===4?1+round(q*4):i===3?1:0;
      matrix(['甲馆','乙馆'],['东站','西站'],i<3?[[6,2],[3,5]]:[[5-c,c],[c,5-c]],i===1?[0,3]:[1,2],p,i===1?'每箱运费　合计 55 元':i===2?'每箱运费　2 + 3 = 5 元':'运送箱数　合计 '+(55-6*c)+' 元');return true
    }
    if(id==='21.2.3'){
      matrix(['甲','乙'],['装机','录书'],i===2?[[0,1],[0,6]]:i===3?[[0,0],[0,5]]:[[2,3],[3,9]],i===0||i===1&&p<.57?[0,3]:[1,2],p,['每人只接一项任务',p<.57?'2 + 9 = 11 小时':'3 + 3 = 6 小时','各行减去本行最小数','每行每列只选一个零','回到原表　3 + 3 = 6 小时'][i]);return true
    }
    if(id==='21.2.6'&&i>0){
      matrix(['路线一','路线二'],['拦截一','拦截二'],[[4,2],[5,3]],i===1?[]:i===2?[1,3]:i===3?[2,3]:[3],p,['','表中为行方得分','行最小值中取大　3','列最大值中取小　3','第二行第二列　鞍点 3'][i]);return true
    }
    if(id==='21.2.7'){
      matrix(['扩建','维持'],['高客流','低客流'],i===4?[[0,6],[6,0]]:[[10,-2],[4,4]],[[0,1],[0,1],[2,3],[0],[1,2]][i],p,['单位为万元','10×0.75 − 2×0.25 = 7','最低收益　4 ＞ −2','最高收益　10 ＞ 4','悔值表　各行最大值均为 6'][i]);return true
    }
    if(id==='21.1.2'&&i>=1){
      formula([[],['期初投入 10 万','期末净收 12 万','ROI = (12 − 10) ÷ 10 = 20%'],['折现率 10%','现值 = 12 ÷ 1.1','约 10.91 万'],['NPV = 12 ÷ 1.1 − 10','约 0.91 万','净现值为正'],['12 ÷ (1 + r) = 10','r = 20%','IRR = 20%']][i],p);return true
    }
    if(id==='21.2.4'&&i>0){
      formula([[],['东站 → 终点　8 分钟','西站 → 终点　3 分钟'],['走东站　2 + 8','全程 10 分钟'],['走西站　4 + 3','全程 7 分钟'],['7 分钟 ＜ 10 分钟','图书馆 → 西站 → 取书点']][i],p);return true
    }
    return false
  }

  function header(title,reason,n,dy=0,opacity=1) {
    group(640,98+dy,1,0,1,opacity,'explanation');
    const width=max(680,min(1010,measure(reason)*34+98,1100),min(1030,measure(title)*45+151));
    R(-width/2,-64,width,143,36,'#BEDCE9');R(-width/2,-70,width,142,36,white);
    const h=max(1,measure(title)),sz=min(47,(width-154)/h),tw=h*sz;
    C(-tw/2-7,-21,30,blue);
    if(n==='✓')tick(-tw/2-7,-21,35);
    else txt(n,-tw/2-7,-23,n.length>1?27:36,white,true,52);
    txt(title,36,-25,sz,ink,true,width-143);txt(reason,0,35,34,steel,false,width-74);
    end();
  }
  function tag(s,x,y,mini=false,maxW=271,bg=ink) {
    const size=min(mini?30:34,(maxW-33)/max(1,measure(s))),width=min(maxW,max(mini?109:120,measure(s)*size+46));
    const h=mini?53:57;
    R(x-width/2,y-h/2,width,h,h/2,bg);txt(s,x,y-2,size,white,true,width-25);
  }
  function caption(s) {
    if(!s)return;
    const size=min(41,1130/max(1,measure(s))),w=measure(s)*size+65;
    group(W/2,655,1,0,1,1,'subtitles');
    R(-w/2,-33,w,69,19,'#162B43EE');txt(s,0,-2,size,white,true,w-36);end();
  }

  function layout(kind,n) {
    const side=kind==='join'||kind==='fork',m=n-1;
    const stride=n<5?min(335,963/(n-1)):242;
    return Array.from({length:n},(_,i)=>{
      if(!side)return {x:640+(i-(n-1)/2)*stride,y:kind==='cycle'?374:378,k:n>4?.414:n>3?.49:.565,lx:640+(i-(n-1)/2)*stride,ly:490,step:stride};
      const join=kind==='join',root=join?i===n-1:i===0;
      const space=min(150,344/max(1,m-1));
      const x=root?(join?937:302):(join?151:816);
      const y=root?362:415+((join?i:i-1)-(m-1)/2)*space;
      return {x,y,k:root?.52:.335,lx:root?x:x+194,ly:root?480:y,root};
    })
  }
  function connectors(kind,points,p) {
    const n=points.length,left=points[0],right=points[n-1];
    if(kind==='fork'||kind==='join'){
      const join=kind==='join',branch=join?points.slice(0,-1):points.slice(1),from=join?505:447,hub=join?651:590,to=join?790:726;
      rod(hub,branch[0].y,hub,branch.at(-1).y,8,deep);rod(hub,367,join?to-19:from,367,9,deep);
      if(join)arrow(hub-8,367,to,367,10,deep,span(p,.49,.89));
      branch.forEach(({y},i)=>{
        const phase=span(p,i*.105,.41+i*.1);
        if(join)arrow(from,y,hub-2,y,9,deep,phase);else arrow(hub,y,to,y,9,deep,phase);
        C(hub,y,7,deep)
      });
    }else if(kind==='compare'){
      const mid=640,yo=227;
      rod(left.x,yo,right.x,yo,8,deep);
      points.forEach(({x},i)=>{arrow(x,yo,x,yo+49,8,deep,span(p,.04*i,.3+i*.1));C(x,yo,6,deep)});
      C(mid,yo,8,blue);
    }else{
      for(let j=1;j<n;j++){
        const prev=points[j-1],next=points[j],delta=min(prev.step*.346,107);
        arrow(prev.x+delta,prev.y,next.x-delta,next.y,10,deep,span(p,(j-1)*.1,.37+(j-1)*.1));
      }
      if(kind==='cycle'){
        const z=span(p,.28,.86);
        if(z>0){
          const a=clamp(5*z),b=clamp((z-.2)*1.6),c=clamp((z-.825)*5.75);
          rod(right.x,304,right.x,mix(304,221,a),8,deep);
          if(b>0)rod(right.x,221,mix(right.x,left.x,b),221,8,deep);
          if(c)arrow(left.x,221,left.x,298,9,deep,c)
        }
      }
    }
  }
  function panorama(node,time,z,p,cam,filmWide=false,originX=410,originY=418) {
    const {steps,relation}=node,n=steps.length,points=layout(relation,n);
    const fade=span(z,.49,.93),con=span(p,.18,.71);
    if(fade>.005){group(0,0,1,0,1,fade,'paths');connectors(relation,points,con);end()}
    for(let i=0;i<n;i++){
      const pt=points[i],s=steps[i],scale=mix(1,pt.k,z);
      const x=mix(875+(i-cam)*1110,pt.x,z),y=mix(387,pt.y,z);
      if(x<-321||x>1600)continue;
      group(x,y,scale,0,scale,1,'object-'+s.action);
      shadow(0,139,163,13,'#48605728');object(s,1,time,true,node,i);end();
      const b=span(p,.125+i*.067,.32+i*.067);
      if(b>0){
        const k=.85+.15*spring(b);
        group(pt.lx,pt.ly+11*(1-b),k,0,k,b);
        tag(s.label,0,0,true,pt.step?pt.step-14:255);end();
      }
    }
    let endX=points[n-1].lx;
    const cycle=relation==='cycle',side=relation==='fork'||relation==='join';
    if(relation==='compare')endX=640;
    if(side)endX=relation==='fork'?points[0].x:points.at(-1).x;
    const travel=cycle?span(p,.49,.88):0;
    const hx=mix(originX,mix(endX,points[0].x,travel),z),hy=mix(originY,570-16*sin(travel*PI),z);
    const k=mix(1.34,.5,z);
    shadow(hx,hy+92*k,99*k,13*k,'#47625233');
    hero(hx,hy,k,time,{tilt:-.07+.06*sin(4*time),reach:.92,walk:.51*sin(time*7),mood:travel&&travel<.96?'happy':'joy',look:cycle?-1:1,shine:pulse(p,.87,.14)});
    const intro=filmWide?node.title:node.title;
    header(intro,node.takeaway,'✓',-4*(1-z),max(.15,span(z,.14,.58)));
  }

  function supplemental(key,i,p,t){
    if(key==='p14.3.2.1'){
      // Six vertices in this example, distinct from the five-person lead-in.
      const pts=[],starNet=i===2;
      for(let j=0;j<6;j++){
        const a=(j-Number(starNet))*TAU/(starNet?5:6)-PI/2;
        pts.push(starNet&&j===0?[0,0]:[183*cos(a),125*sin(a)])
      }
      if(i){
        let m=0;
        for(let a=0;a<(starNet?1:6);a++)for(let b=a+1;b<6;b++){
          const x=pts[a],y=pts[b];
          const e=span(p,.36*m/(starNet?5:15),.32+.36*m/(starNet?5:15));m++;
          rod(x[0],x[1],mix(x[0],y[0],e),mix(x[1],y[1],e),7,teal);
        }
      }
      for(const [j,[x,y]] of pts.entries()){
        C(x,y,37,white);C(x,y,31,j?blue:ochre);txt(j?String(j):'经',x,y-1,32,white);
      }
      return true
    }
    if(key==='p20.4.1.1'){
      frameSheet();
      const pt=z=>[z*58,64-159*Math.exp(-.5*z*z)];
      const trail=[];
      const extent=i+span(p,.03,.53);
      for(let j=0;j<=94;j++)trail.push(...pt(extent*(j/47-1)));
      poly([-extent*58,64,...trail,extent*58,64],mint);
      for(let j=0;j<84;j++)rod(...pt(-3.78+j*.09),...pt(-3.78+(j+1)*.09),6,blue);
      rod(-219,66,219,66,5,deep);
      if(extent>.05)for(const sign of [-1,1])rod(sign*extent*58,65,...pt(sign*extent),5,teal);
      for(let j=-3;j<=3;j++)txt(10+j,j*58,103,26,abs(j)===i+1?blue:deep);
      txt('平均 10 分钟',0,-127,29,deep);
      return true
    }
    if(key==='p10.8.2.1'){
      frameSheet();
      rod(-184,-108,-184,91,6,deep);rod(-184,91,213,91,6,deep);
      const points=[[-128,-67],[15,-12],[164,-103]];
      for(let j=0;j<=i;j++){
        const [x,y]=points[j],col=j===2?orange:blue;
        if(j){
          const [u,v]=points[j-1],z=j<i?1:span(p,.04,.5);
          rod(u,v,mix(u,x,z),mix(v,y,z),8,col)
        }
        C(x,y,13,col);txt([20,15,23][j],x,y-30,28,deep);
        txt(['早晨','完成','新增'][j],x,121,25,deep)
      }
      return true
    }
    if(key==='p11.5.2.1'){
      frameSheet();
      const vs=[80,10,5],cols=[blue,teal,orange];
      let pos=-204;
      vs.forEach((v,j)=>{
        const on=j<i?1:j===i?span(p,0,.42):0,w=v*4.27;
        R(pos,-18,w-2,55,8,pale);R(pos,-18,(w-2)*on,55,8,cols[j]);
        R(-207+j*147,-113,19,19,4,cols[j]);txt(['工作','应急','管理'][j],-133+j*147,-104,26,deep);
        pos+=w
      });
      txt('合计 '+[80,90,95][i]+' 万',0,96,34,ink);
      return true
    }
    if(key==='p5.1.4.1'){
      const values=[17,18,19,59,60,61],xs=[-200,-129,-60,58,129,200];
      rod(-218,0,218,0,9,deep);
      for(const [j,num]of values.entries()){
         const x=xs[j],active=i===1&&j<3||i===2&&j>=3||i===3&&num===60;
         const k=active?1+sin(p*PI)*.27:1;
         C(x,0,27*k,num>=18&&num<=60?teal:orange);txt(num,x,-2,27*k,white);
         if(active)arrow(x,-102,x,-45,7,blue,.75+.25*span(p))
      }
      txt('18 ≤ 年龄 ≤ 60',0,98,33,deep);
      return true
    }
    return false
  }
  function fieldDemo(c,t) {
    const {at,end:stop,beats,items,props}=c;
    const n=items.length,how=min(1,(stop-at)*.14);
    const entrance=span(t-at,0,.53),out=span(stop-t,0,.39),rev=span(t,stop-1.95,stop-.65);
    let i=0;
    while(i<n-1&&beats[i+1]<=t)i++;
    let a=beats[i],b=beats[i+1]||stop-1.71;
    let progress=span(t,a,b);
    const e=max(.0,min(entrance,out));
    const flying=sin(PI*span(t,a-.36,a+.49));
    // A moving prop on the left and a stable chain of labels keep the transfer example visible.
    group(0,0,1,0,1,1,'transfer');
    header(c.title,c.why,'例');
    const supplementary=numericalNotes[c.key],bilingual=!!c.reading,extended=bilingual||!!c.explain||!!supplementary;
    const pitch=bilingual?137:extended?min(112,396/n):min(81,357/n),slack=392-(n-1)*pitch/2;
    let focus=slack;
    for(let j=1;j<n;j++)focus+=pitch*span(t,beats[j]-.34,beats[j]+.37);
    for(let j=0;j<n;j++){
      const y=slack+j*pitch,base=919;
      const text=items[j];
      const active=!c.together&&j===i,done=!c.together&&j<i;
      const start=span(t-at,.04+.045*j,.52+.045*j);
      const shift=(1-start)*56;
      const y0=pitch*.40;
      group(base+shift,y,1,0,1,.47+.53*start,'point-'+j);
      const w=592,h=2*y0;
      const wash=active?blue:done?'#D7F4EA':white;
      R(-w/2,-y0+5,w,h,19,active?deep:'#BAD4DE');R(-w/2,-y0,w,h,19,wash);
      C(-w/2+43,-1,21,active?butter:done?teal:pale);
      if(done)tick(-w/2+43,-1,21);else txt(j+1,-w/2+43,-2,25,active?ink:blue);
      if(extended){
        const values=bilingual?[text,...c.reading[j]]:supplementary?[text,supplementary[j]]:c.explain[j];
        for(let row=0;row<values.length;row++){
          const y=(row-(values.length-1)*.5)*(bilingual?32:34);
          txt(values[row],27,y-1,row?bilingual?26:28:31,active?row?white:'#FFF1AE':row?steel:ink,!row,w-103)
        }
      }else txt(text,30,-2,36,active?white:ink,true,w-110);
      end()
    }
    const x=595-10*abs(sin(t*3.1));
    if(!c.together)arrow(x-64,focus,x+9,focus,11,blue,.6+.4*entrance);
    const objX=334, ky=323-9*sin(PI*progress);
    const prevPhase=span(t-a,-.31,.32);
    if(i>0&&prevPhase<.997){
      group(objX-149*prevPhase,ky-37*prevPhase,.82*(1-.37*prevPhase),-.12*prevPhase,.82*(1-.37*prevPhase),1-prevPhase);
      object({action:props[i-1],label:items[i-1]},1,t,true);end()
    }
    const inK=.8-.12*(1-prevPhase)+.025*sin(2*PI*progress);
    group(objX+(1-prevPhase)*107,ky,inK,0,inK,(i?prevPhase:entrance)*(.82+.18*e),'prop-'+props[i]);
    if(!supplemental(c.key,i,progress,t))object({action:props[i],label:items[i]},max(.07,progress),t,false,null,i);
    end();
    const hx=209+88*rev+20*sin(progress*PI),hy=501-32*flying-7*sin(t*3);
    shadow(hx,594,109,15,'#65765D23');
    hero(hx,hy,.93,t,{tilt:.1*sin(t*2.1)-.05,reach:.84,walk:.68*flying,mood:rev>.5?'joy':flying>.48?'oh':'happy',shine:pulse(progress,.82,.11)});
    if(progress>.62&&rev<.85)star(464,436,19*pulse(progress,.79,.13),yellow,t*.25);
    end()
  }
  function exampleText(txt0,limit=19){
    const v=String(txt0).replace(/\s+/gu,' ').trim();
    if(measure(v)<=limit)return [v];
    let best=1e9,spot=1;
    for(let i=1;i<v.length;i++){
      const a=measure(v.slice(0,i)),b=measure(v.slice(i)),cost=abs(a-b)+max(0,max(a,b)-limit)*4+
        (/[　，、：；。 ]/.test(v[i-1])?0:3.7)+(/[A-Za-z0-9.]/.test(v[i-1])&&/[A-Za-z0-9.]/.test(v[i])?5:0)+(/^[，、：。%）]/u.test(v[i])?30:0);
      if(cost<best){best=cost;spot=i}
    }
    return [v.slice(0,spot).trim(),v.slice(spot).trim()]
  }
  function practiceCase(c,t) {
    const {at,end:stop,items,props}=c;
    const p=clamp((t-at)/(stop-at)),b=span(t,c.beats[1]-.24,c.beats[1]+.37),on=span(t-at,0,.49);
    group(0,0,1,0,1,1,'practice-example');
    header(c.title,'章末推演 · '+c.why,''+c.rank);
    const xx=290;
    group(xx,335,.88,0,.88,.59+.41*on,'prop-'+props[0]);
    object({action:props[0],label:''},p,t,false,null,c.rank);end();
    for(let j=0;j<2;j++){
      const y=305+j*164,x=842,d=j?b:on,w=756;
      group(x+29*(1-d),y,1,0,1,.47+.53*d);
      R(-w/2,-55,w,125,24,j&&b>.5?'#1D558F':'#BAD5E2');
      R(-w/2,-61,w,125,24,j&&b>.5?blue:white);
      const lines=exampleText(items[j],19.5);
      lines.forEach((line,r)=>txt(line,0,-1+(r-(lines.length-1)/2)*45,36,j&&b>.5?white:ink,true,w-52));
      end()
    }
    const h=210+83*b,f=524-27*sin(PI*b)-7*sin(t*3);
    shadow(h,599,103,13,'#62745824');hero(h,f,.87,t,{reach:.78,tilt:-.07*sin(t*3),mood:p>.75?'joy':p<.19?'oh':'happy',shine:pulse(p,.78,.1)});
    end()
  }
  function goalExample(c,t){
    const {at,solve,review,end:stop,items,working,prompt,answer,rule}=c;
    const intro=span(t-at,.04,.58),resolved=span(t,solve-.18,solve+.36),verdict=span(t,review-.47,review+.28);
    const k=max(0,min(2,floor((t-solve)*3/(review-solve))));
    const n=(t-at)/(stop-at);
    const r=clamp((t-solve)/(review-solve));
    group(0,0,1,0,1,1,'measure');
    header(c.title,c.why,'验');
    const centre=787,ww=871;
    for(let i=0;i<2;i++){
      const [label,number]=items[i].split('=');
      const x=centre+(i?1:-1)*222;
      group(x,233+24*(1-intro),1,0,1,.61+.39*intro);
      R(-211,-35,422,77,24,'#B7D4E2');R(-211,-41,422,77,24,white);
      txt(label,-69,-4,31,steel,true,253);
      txt(number,128,-4,36,blue,true,132);
      end()
    }
    if(resolved<1){
      group(centre-78*resolved,398,1,0,1,1-resolved);
      R(-ww/2,-86,ww,186,28,'#A2C6E4');
      R(-ww/2,-92,ww,186,28,white);
      txt('想一想',0,-52,30,teal);
      const parts=exampleText(prompt,23);
      parts.forEach((line,i)=>txt(line,0,18+(i-(parts.length-1)/2)*45,35,ink,true,ww-49));
      end()
    }
    if(resolved>.001){
      group(centre+56*(1-resolved),0,1,0,1,resolved);
      for(let i=0;i<3;i++){
        const y=327+76*i,active=k===i&&t<review,done=i<k||t>=review;
        const on=span(r,i/3,i/3+.085),bg=active?blue:done?'#D9F6EC':white;
        R(-ww/2,y-27,ww,64,21,active?'#2E6499':'#B2D4DC');
        R(-ww/2,y-32,ww,64,21,bg);
        C(-ww/2+40,y,21,active?butter:done?teal:pale);
        if(done)tick(-ww/2+40,y,20);
        else txt(i+1,-ww/2+40,y-2,26,active?ink:blue);
        if(on>.001){
          group(27+22*(1-on),y-1,1,0,1,on);
          txt(working[i],0,0,33,active?white:ink,true,ww-103);
          end();
        }else{
          R(-ww/2+90,y-7,260,14,7,'#E7EFF5');
          R(-ww/2+368,y-7,100,14,7,'#E7EFF5')
        }
      }
      end()
    }
    if(verdict<1) {
      group(centre,564-8*verdict,1,0,1,1-verdict);
      miniNote(0,0,rule,32,white,ink,847);end()
    }
    if(verdict>.001){
      group(centre+40*(1-verdict),562,1,0,1,verdict);
      const value=[items[2],items[3]].map(s=>s.replace('=',' ')).join('　');
      miniNote(0,0,value,34,white,ink,850);
      end()
    }
    const px=171,py=369-18*sin(PI*resolved)-4*sin(3*t);
    shadow(px,468,98,15,'#688C8836');
    hero(px,py,.96,t,{tilt:-.08+.043*sin(3*t),reach:.82,walk:.11,mood:n<.16?'oh':verdict>.5?'joy':'happy',shine:pulse(n,.79,.1)});
    tag(t>=review?answer:t>=solve?'核对第 '+(k+1)+' 步':'可以暂停试算',174,556,true,304);
    if(t<solve) {
      R(62,496,219,11,6,white);
      R(62,496,219*span(t,at,solve),11,6,blue)
    }
    end()
  }
  function mailReading(id,i,p){
    const statements=id==='26.1'?[
      ['Verify','the test results.','核对测试结果'],
      ['The client may','accept the delivery.','客户有权接受交付物'],
      ['We submitted','a change request.','请求已提交'],
      ['Use the approved','baseline.','使用已批准的基准']
    ]:[
      ['The vendor shall','fix the defect','供货商应修复缺陷'],
      ['before retesting.','','先修复　再复测'],
      ['Do not accept','the delivery yet.','暂不接受交付物'],
      ['We may review','the evidence.','可以核查证据'],
      ['The defect','remains open.','缺陷尚未关闭']
    ];
    const [a,b,hint]=statements[i];
    const fly=span(p,0,.27),underline=span(p,.24,.65);
    group(0,15*(1-fly),.98+.02*fly,0,.98+.02*fly,.73+.27*fly,'message');
    R(-248,-151,496,308,33,'#B8D5E7');R(-248,-158,496,308,33,white);
    C(-209,-120,10,orange);C(-179,-120,10,butter);C(-149,-120,10,green);
    R(-117,-128,329,16,8,pale);
    txt(a,0,b?-70:-42,44,ink,true,453);
    if(b)txt(b,0,-14,44,ink,true,451);
    R(-174,23,348*underline,9,5,butter);
    miniNote(0,91,hint,31,blue,pale,422);
    end()
  }
  function details(card,t) {
    if(card.kind==='goal')return goalExample(card,t);
    if(card.kind==='point')return fieldDemo(card,t);
    if(card.kind==='example')return practiceCase(card,t);
    const {at,end:stop,items,kind,title,why,form}=card;
    const p=clamp((t-at)/(stop-at)),f=span(t-at,.04,.64),exit=span(stop-t,.01,.37);
    const easeIn=min(f,exit),n=items.length;
    const stage=clamp((p-.05)/.81),reading=min(n-1,floor(n*stage));
    let focus=reading;
    if(card.focus){
      focus=-1;
      for(const [at,which]of card.focus)if(t>=at)focus=which;else break;
    }
    group(0,0,1,0,1,1,'concept');
    header(title,why,kind==='itto'?'表':kind==='goal'?'验':card.key[0]==='t'?'表':'图');
    group((1-easeIn)*61,0,1,0,1,.5+.5*easeIn);
    // Graph columns follow the relation of the source, with no artificial cycles.
    const flow=kind==='figure'&&(form==='流'||form==='阶'||form==='环'),branch=kind==='figure'&&(form==='支');
    const dual=n>=6,cols=dual?2:1;
    const rows=Math.ceil(n/cols),slot=min(96,373/rows);
    const baseY=394-(rows-1)*slot*.5;

    const points=items.map((s,i)=>{
      const r=dual&&i>=rows?i-rows:i;
      const col=dual&&i>=rows?1:0;
      const flip=flow&&col>0;
      const cx=dual?(col?1024:573):805;
      return {r,col,cy:baseY+(flip?rows-r-1:r)*slot,cx,width:dual?390:706};
    });
    if(flow){
      for(let i=0;i<n-1;i++){
        const x=points[i],y=points[i+1];
        if(x.cx===y.cx){
          const xx=x.cx-(x.width/2+23),sy=Math.sign(y.cy-x.cy);
          arrow(xx,x.cy+16*sy,xx,y.cy-14*sy,8,deep);
        }else arrow(x.cx+x.width/2+7,x.cy,y.cx-y.width/2-9,y.cy,8,deep)
      }
      if(form==='环'&&n>1){
        const begin=points[0],last=points[n-1];
        if(dual){
          const xx=last.cx+last.width/2+17,yy=183;
          rod(xx,last.cy,xx,yy,6,deep);rod(xx,yy,begin.cx,yy,6,deep);
          arrow(begin.cx,yy,begin.cx,begin.cy-31,7,deep);
        }else{
          const xx=begin.cx+begin.width/2+29;
          rod(last.cx+last.width/2-3,last.cy,xx,last.cy,7,deep);
          rod(xx,last.cy,xx,begin.cy,7,deep);arrow(xx,begin.cy,begin.cx+begin.width/2+1,begin.cy,7,deep)
        }
      }
    }
    if(branch||kind==='itto'){
      const x=dual?337:413;
      if(rows>1)rod(x,baseY,x,baseY+(rows-1)*slot,7,deep);
      for(let r=0;r<rows;r++){
        const y=baseY+r*slot;
        C(x,y,6,deep);arrow(x,y,points[0].cx-points[0].width/2-4,y,7,deep);
      }
    }
    for(const [i,line] of items.entries()){
      const {cx,cy,width}=points[i];
      const v=span(p,.015+i*.012,.125+i*.02),on=i===focus;
      const bg=on?blue:white,fore=on?white:ink,sub=on?'#FFEA9E':teal;
      const h=slot-10;
      group(cx+15*(1-v),cy,1+on*.018,0,1,.64+.36*v);
      R(-width/2,-h/2+5,width,h,19,on?'#2D5696':'#A9C7D8');R(-width/2,-h/2,width,h,19,bg);
      const parts=line.split('='),key=parts.shift(),meaning=parts.join('=');
      if(flow||kind==='itto'){
        let x=-width/2+32;
        C(x,0,19,on?butter:pale);txt(String(i+1),x,-1,23,on?ink:blue)
      }
      const gap=flow||kind==='itto'?44:0;
      if(!meaning){
        txt(key,gap*.5,-1,dual?30:35,fore,true,width-gap-42)
      }else if(dual&&slot>72) {
        txt(key,gap*.5,-17,29,fore,true,width-gap-38);txt(meaning,gap*.5,15,26,sub,true,width-gap-37);
      }else{
        const avail=width-gap-22;
        const split=clamp(measure(key)/(measure(key)+measure(meaning)));
        const k=max(.3,min(.59,split));
        const xx=-width/2+gap+11;
        txt(key,xx+avail*k/2,-2,dual?27:32,fore,true,avail*k-21);
        R(xx+avail*k-2,-14,4,28,2,on?'#8CCCF9':'#BEDCEA');
        txt(meaning,xx+avail*k+avail*(1-k)/2,-2,dual?25:31,sub,true,avail*(1-k)-24);
      }
      end();
    }

    const px=(dual?155:215)+30*sin(PI*stage);
    const py=375+38*(points[reading].cy-381)/145+9*sin(t*3);
    const scale=dual?.90:1.09;
    shadow(px,519,109*scale,14,'#49644233');
    hero(px,py,scale,t,{tilt:.068*sin(t*2.4),reach:.8+.18*sin(t*3),mood:p<.21?'oh':p>.8?'joy':'happy',shine:pulse(p,.83,.1)});
    tag(kind==='itto'?'对照清单':({流:'流程',阶:'层次',比:'并列',支:'分支',环:'循环'})[form],dual?165:222,561,true,273);
    end();end();
  }

  function locate(rows,at,idx=false) {
    let left=0,right=rows.length-1;
    while(left<right){let m=(left+right+1)>>>1;let v=idx?rows[m][0]:rows[m].at;if(v<=at)left=m;else right=m-1}
    return left
  }
  function draw(film,sec,options={}){
    const t=min(film.duration-1/480,max(0,sec)), titleShot=t<film.nodes[0].at;
    const unitIndex=locate(film.nodes,t),node=film.nodes[unitIndex], unitEnd=film.nodes[unitIndex+1]?.at??film.summary.at;
    const whole=t>=film.summary.at,n=node.steps.length;
    const i=locate(node.steps,t),s=node.steps[i],until=node.steps[i+1]?.at??node.recap;
    const spanTime=max(.1,until-s.at),p=clamp((t-s.at)/spanTime);
    let camera=i,move=0;
    for(let z=1;z<n;z++){
      const dt=t-node.steps[z].at;
      if(!options.paused&&abs(dt)<.71){move=span(dt,-.71,.71);camera=z-1+move;break}
    }
    const jumping=sin(PI*move);
    const over=whole?1:span(t-node.recap,-.04,1.03);
    const prev=node.at-t,prevZ=unitIndex>0&&!options.paused?span(prev,-.52,0):0;
    const palette=film.palette||0;
    const absoluteCam=(node.station+camera)*1110+68*over-prevZ*490+43*sin(.45*t);
    start();world(t,absoluteCam,max(over,prevZ),palette,options.quality===0?0:1,environment(film,node));
    const strength=options.reduced?0:1;
    const reach=span(p,.08,.39)-span(p,.72,.98);
    const played=sin(p*PI*2);
    let hx=374+strength*(39*reach+10*sin(2.1*t)+35*jumping),hy=423-10*sin(t*2.81)-strength*(62*jumping+19*reach);
    if(whole){
      const f=clamp((t-film.summary.at)/(film.duration-film.summary.at));
      panorama(film.summary,t,1,f,n-1,true);
    }else if(t>=node.outro&&node.panels?.length){
      details(node.panels[locate(node.panels,t)],t);
    }else if(t>=node.recap){
      const pp=clamp((t-node.recap)/(node.outro-node.recap));
      panorama(node,t,over,pp,n-1,false,hx,hy);
      if(over<.54){
        const alpha=1-span(over,.11,.54);
        group(875,579,1,0,1,alpha);tag(s.label,0,0);end()
      }
    }else {
      const grow=1-prevZ*.4;
      for(let j=max(0,i-1);j<=min(n-1,i+1);j++){
        const st=node.steps[j],nt=node.steps[j+1]?.at??node.recap;
        const x=875+1110*(j-camera)+prevZ*408;
        if(x< -283||x>1563||j!==i&&abs(j-camera)>.94)continue;
        const v=clamp((t-st.at)/(nt-st.at));
        const objectFade=1-span(abs(j-camera),.72,.94);
        group(x,387,grow,0,grow,objectFade,'action-'+st.action);
        shadow(0,143,158,13,'#4C724E28');
        object(st,titleShot?.08:v,t,false,node,j);end();
        const alpha=span(abs(j-camera),.58,.02)*(1-prevZ);
        if(alpha>.002&&!titleShot){
          group(x,579+10*(1-alpha),1,0,1,alpha,'object-caption');
          tag(st.label,0,0);end()
        }
      }
      const worried=/^(queue|risk|alert|gate|law|search|inspect|undo)$/.test(s.action);
      const mood=titleShot?'happy':jumping>.63?'oh':worried&&p<.62?'concern':p<.19||reach>.72&&p<.6?'oh':p>.7&&p<.88?'joy':'happy';
      const yIn=titleShot?1-span(t,0,1.3):0;
      hx-=yIn*169+prevZ*119;hy-=sin(yIn*PI)*56;
      const k=1.34-.17*prevZ;
      const squash=1+strength*(.020*sin(t*3.1)+.065*jumping-.082*pulse(move,.92,.11)+.033*pulse(move,.99,.065));
      shadow(hx,555,128-24*jumping,15-6*jumping,'#45624733');
      if(jumping>.25)for(let m=0;m<4;m++)E(hx-186-m*29,hy+30+m*22,23*jumping,5*jumping,white);
      if(p>.64&&p<.95){
        for(let k=0;k<3;k++){
          const z=clamp((p-.64-k*.032)/.21);
          star(hx+151+k*33+z*25,hy-80-k*32-z*39,17*sin(z*PI),k%2?white:yellow,t+k)
        }
      }
      hero(hx,hy,k,t,{mood,stretch:squash,tilt:strength*(.042*sin(t*2.1)-.1*jumping+.08*played),walk:sin(t*8)*(.09+.83*jumping+.77*yIn),reach,bounce:jumping,shine:pulse(p,.82,.092)});
      if(titleShot)header(film.title,film.question,film.id);
      else header(s.title,s.cause,String(i+1),-4*jumping,1-.17*jumping);
      if(node.practice)miniNote(220,216,node.practice+' · '+Math.max(1,Math.ceil(node.recap-t))+' 秒',29,white,blue,361);
    }
    if(options.captions!==false){
      const line=film.subs[locate(film.subs,t,true)];
      if(line&&t>=line[0]&&t<line[1])caption(line[2]);
    }
    // A book-page sweep hides the cut between two separate panoramas.
    const at=whole?film.summary.at:node.at;
    const next=whole?Infinity:unitEnd;
    const dt=at===film.nodes[0].at&&t<next-.37?Infinity:abs(t-at)<.58?t-at:t-next;
    if(!options.paused&&abs(dt)<.38){
      const v=span(dt,-.38,.38);
      group(-1810+3640*v,0,1,0,1,1,'turn');
      P('M-150 0 H1580 L1820 720 H90Z','#84CEE9');P('M-330 0 H1450 L1690 720 H-90Z','#DDF1FA');end()
    }
    return done()
  }
  function poster(pose=0,compact=false,year=1) {
    start();world(1.6,pose*183,0,year,1);
    if(!compact){
      gearTruck(984,458,1.18,5,1,1);
      library(288,495,1.22,0);
      tree(98,541,.97);
      tree(1189,543,1.1,green,leaf,1);
    }
    shadow(620,580,198,23);
    hero(633,363,compact?2.56:1.94,1.84,{mood:'happy',reach:1,tilt:-.135,shine:1,walk:.88});
    star(365,271,24,white);star(918,264,24,yellow);star(889,222,13,white);return done()
  }
  function cover(action,seed=0,style='tile') {
    start();
    const k=seed%4;
    if(style==='banner'){
      world(1.6,-387,0,0);
      R(0,501,1280,219,0,'#FBF4DE');R(0,502,1280,7,0,white);
      library(850,493,1.51,0);
      tree(1131,502,1.31,'#75C572','#45965C');tree(575,506,.99,green,leaf,1);
      tree(85,508,1.17,'#69BA93','#409978');
      for(let j=0;j<6;j++)R(115+j*176,562,91,9,4,white);
      shadow(893,594,203,26,'#E9DFBA');
      gearTruck(900,486,1.07,2,1,1);
      shadow(365,630,205,27,'#E9DFBA');
      hero(358,424,1.96,1.5,{reach:.92,shine:.84,walk:.92,tilt:-.13});
      book(111,240,.85,-.46,butter,true);
      star(599,178,35,yellow);star(652,145,14,orange);
      star(100,389,18,white);star(621,621,24,white);
      for(let i=-1;i<=1;i++)grass(1149+i*32,580,1.15-i*.3,green);
      for(let i=0;i<4;i++)E(38+102*i,802,176,147-i*6,i%2?green:'#82C976');
      E(1243,769,206,154,'#A9D990');E(1239,728,149,94,green);
    }else if(style==='mark'){
      group(636,364,2.32,-.13);
      hero(0,0,1.1,1.1,{mood:'happy',tilt:.02,reach:.96,shine:.7,walk:.31});end()
    }else{
      const bg=['#D5EDF9','#D7F3E4','#FCEBCB','#E2E3FC'][k];
      const hills=['#A5D6F1','#A8DFC7','#F9D8A7','#C4C9FA'][k];
      R(0,0,1280,720,0,bg);
      cloud(198,139,1.45);cloud(998,136,1.95);
      E(607,906,984,409,hills);E(1100,738,553,169,bg);
      star(602,116,41,yellow,.16);star(645,68,21,white,-.13);
      star(1124,443,32,white,.09);C(68,431,12,white);
      group(865,345,1.45,-.04);object({action,label:'算一算'},.81,seed/7+.6,true);end();
      shadow(325,578,198,25,'#4A789A25');
      hero(309+16*sin(seed),385,1.85,seed*.284,{reach:.81,tilt:-.13+.1*sin(seed),mood:['happy','joy','happy','oh'][seed%4],walk:.67,shine:.5})
    }
    return done()
  }
  function catalogue(action,progress=.65,at=1.6){
    start();R(0,0,W,H,0,pale);
    group(640,355,1.8);object({action,label:'验算'},progress,at);end();return done();
  }
  return {draw,poster,catalogue,cover}
}
return {painter,locate:(rows,t)=>{let i=0;while(i+1<rows.length&&t>=rows[i+1].at)i++;return i},width:W,height:H}
});
