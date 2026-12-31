
// Performance domains. A stable queue replenishes on the left at the same rate
// at which finished work leaves on the right. The boundary is moved explicitly.
function throughTime(){
 const t=secs,arrival=stepEase(t,1.62,3.24),stable=stepEase(t,4.43,5.56);
 const reveal=stepEase(t,9.15,10.97),expand=stepEase(t,11.34,12.71);
 const door=stepEase(t,14.55,15.71),recap=stepEase(t,17.27,18.26);
 landscape(1,chapterAge*8+92*expand+122*recap);
 setHeader(t<11.34?'十张单子，平均要待几天？':t<17.36?'把起点再往前移两天':'度量之前，先问要做什么决定',t<11.34?'系统在稳定运行时，平均在制量 ＝ 平均吞吐率 × 平均周期':t<17.36?'从最初提交算起，还要包括进入本环节前的等待时间':'明确度量目的、行动阈值和责任人','度量绩效域');
 const x0=122+132*expand,w=98,ww=5*w,y=317;
 const f=wrapN(t*.71,1),x1=x0+ww;
 if(recap<1)alpha(1-recap,()=>{
   if(expand>.03)alpha(expand,()=>{
      box(62,207,171,259,23,'#fff6db');
      ftext('上游等待',147,253,27,DARK);ftext('2 天',148,344,39,'#a05c20');
      trail(204,417,248,417,1,DEEP,8)
   });
   box(x0,188,ww,272,26,'#ffffffe9');
   ftext('同时在办 10 张',x0+ww*.5,234,29,DEEP);
   clip(x0,260,ww,192,13,()=>{
    for(let j=-1;j<5;j++){
      const x=x0+(j+.5+f*stable)*w;
      for(let k=0;k<2;k++){
        const q=stepEase(t,.09+(j+1)*.112+k*.05,.44+(j+1)*.112+k*.05);
        if(q>.01)local(x,y+79*k,()=>{
          const active=(j+Math.floor(t*.71)+12)%5===2&&k===1;
          box(-36,-35,72,67,12,active?GOLD:BLUE);
          for(let i=0;i<3;i++)box(-21,-19+13*i,i===2?26:43,6,3,active?DARK:W)
        },.82+.18*pop(q),0,q)
      }
    }
   });
   if(arrival>.06){
     const xx=x1+81;
     for(let j=0;j<2;j++){
        trail(x1+12,y+j*79,xx+16,y+j*79,arrival,SEA,9);
        if(stable>.28)disk(x1+10+84*f,y+j*79,8,GOLD)
     }
     capsule('每天完成 2 张',xx+57,230,25,W,SEA,252,17,52)
   }
   let equation=door>.42?'从头到尾约 2 ＋ 5 ＝ 7 天':reveal>.58?'10 ÷ 2 ＝ 5 天':'10 ÷ 2 ＝ ？';
   if(door<.4&&t<4.49)equation='在制量和吞吐率';
   capsule(equation,x0+ww*.5,539,31,W,door>.48?SEA:DEEP,638,20,60)
 });
 if(recap>.02)alpha(recap,()=>{
    const tags=[['目的','据此决定要不要加人'],['阈值','什么情况下采取行动'],['责任人','由谁跟进处理结果']];
    for(let j=0;j<3;j++){
      const y=239+j*131,u=stepEase(t,[17.31,20.01,22.86][j],[17.96,20.68,23.53][j]);
      alpha(.19+.81*u,()=>{
        box(99,y-53,778,108,26,W);
        capsule(tags[j][0],260,y,28,W,SEA,254,19,55);
        ftext(tags[j][1],576,y,30,DARK,true,'center',416)
      })
    }
 });
 hero(1078,361+10*hover(.64),1.08,t>9.11&&t<11.45?'happy':t>17?'bright':'think',-1,-.067,'point');
 capsule(recap>.53?'行动要明确':door>.39?'整体用时':'平均周期',1078,511,27,DARK,GOLD,282,17,54);
 return true
}
function deliveryCadence(){
 const t=secs,compare=stepEase(t,8.51,9.13);
 const phone=stepEase(t,2.49,3.21),give=stepEase(t,5.34,6.14);
 const timing=stepEase(t,13.4,14.08),total=stepEase(t,17.97,19.79);
 landscape(0,chapterAge*10+97*compare);
 setHeader(t<6.13?'图纸做设备，页面改三轮':t<16.28?'改了三轮，要上线三次吗？':'开发方法和交付节奏分开看',t<8.54?'一边分批送达，另一边反复修改后再发布':t<16.28?'开发中有三次迭代，最终向用户发布一次':'交付安排还要考虑需求是否稳定、能否分批使用','开发方法和生命周期');
 for(let j=0;j<2;j++){
    const y=271+204*j;
    if(j&&phone<.01)continue;
    alpha(j?phone:1,()=>{
       box(51,y-84,892,167,29,'#fffffff4');
       ftext(j?'预约页面':'机器设备',173,y-29,30,DARK);
       ftext(j?'迭代完善':'按图生产',173,y+30,24,STEEL);
       if(!j){
          for(let k=0;k<2;k++){
            let f=stepEase(t,.11+k*1.16,.94+k*1.16);
            const x=386+218*k;
            local(x-45*(1-f),y+23,()=>{
              truck(0,0,.48,k?SEA:BLUE,.83,false);
              ftext('第 '+(k+1)+' 批',0,35,24,DEEP)
            },.92+.08*f,0,f)
          }
       }else{
          for(let k=0;k<3;k++){
             let f=stepEase(t,2.53+k*.91,3.28+k*.91);
             const x=346+149*k;
             if(f<.01)continue;
             local(x,y,()=>{
                box(-36,-61,72,121,11,DARK);box(-30,-53,60,102,7,'#e8f5fc');
                for(let i=0;i<k+1;i++)box(-22,-38+i*17,44,11,4,[BLUE,SEA,GOLD][i]);
                ftext('v'+(k+1),0,31,22,DEEP);
                if(k<2)trail(42,0,96,0,f,BLUE,6)
             },.87+.13*pop(f),0,f)
          }
       }
       const u=j?give:stepEase(t,1.62,2.49);
       if(u>.34){
         const col=j?SEA:BLUE;
         capsule(j?'发布 1 次':'分 2 批交付',814,y,25,W,col,217,16,54)
       }
    })
 }
 hero(1099,323+23*compare+12*hover(.67),1.08,t>=6.19&&t<12.8?'think':'bright',-1,-.07,'wave');
 const topic=total>.26?'分批还是一次':timing>.31?'发布次数':compare>.56?'迭代次数':'分别记录';
 capsule(topic,1096,513,27,DARK,GOLD,277,18,54);
 return true
}
function throughputForecast(){
 const t=secs,base=stepEase(t,.12,1.3),supply=stepEase(t,1.67,3.93);
 const doubt=stepEase(t,4.69,5.66),diff=stepEase(t,7.69,9.76),delay=stepEase(t,10.93,12.32);
 const move=stepEase(t,16.64,17.37);
 landscape(4,chapterAge*9+76*diff+83*move);
 setHeader(t<16.77?'每周八件，五周就能做完？':'计划要细到什么程度？',t<4.78?'按历史平均吞吐率，可以先做一个初步预测':t<16.77?'核对大小、假期、依赖，再给出预测范围':'近期写到可执行，远期等信息更清楚再逐步细化','规划绩效域');
 box(66,176,818,400,27,'#fffffff4');
 if(move<.52){
   for(let j=0;j<5;j++){
     const x=169+154*j,f=j===0?base:clamp(4*supply-j+1);
     ftext('第 '+(j+1)+' 周',x,226,26,DEEP);
     for(let i=0;i<8;i++){
        const xx=x+(i%2-.5)*51,yy=287+43*Math.floor(i/2),u=clamp(8*f-i);
        const bigger=(i+j*3)%7===1;
        const gap=delay>.62&&j===3&&i<2;
        box(xx-23,yy-18,46,36,9,'#e4ebef');
        if(u>.01)alpha(u,()=>box(xx-22,yy-17,44,34,8,gap?'#bf4a2f':bigger&&diff>.57?'#d28c19':BLUE));
        if(gap)ftext('休',xx,yy,21,W)
     }
   }
   const rule=delay>.71?'遇到假期或依赖，重新估算':diff>.51?'任务的大小一样吗？':doubt>.5?'五周是估计，能承诺吗？':'40 ÷ 8 ≈ 5 周';
   capsule(rule,461,507,29,W,doubt>.6?DEEP:SEA,713,22,59)
 }else{
   for(let i=0;i<2;i++){
     const x=277+383*i;
     ftext(i?'远期':'近期',x,231,30,DEEP);
     for(let j=0;j<(i?2:3);j++){
       const row=i?['阶段目标','里程碑']:['明确任务','约定负责人','明确检查办法'];
       box(x-152,281+j*86,304,69,17,i?'#dfeef3':SEA);
       ftext(row[j],x,315+j*86,28,i?DARK:W)
     }
   }
 }
 hero(1057,332+10*hover(.58),1.16,doubt>.57?'think':'bright',-1,-.07,'wave');
 capsule(move>.39?'滚动式规划':delay>.39?'先核实条件':diff>.53?'工作量改变':'初步估算',1059,514,28,DARK,GOLD,303,18,57);
 return true
}
