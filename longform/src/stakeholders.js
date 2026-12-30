
// Power is vertical and interest horizontal, including when only one group is shown.
function peopleGrid(){
 const t=secs,lens=part.k==='lens';
 const focus=lens?stepEase(t,6.94,7.93):stepEase(t,14.65,15.61);
 const before=lens?stepEase(t,10.49,11.33):stepEase(t,.01,1.52);
 const desk=lens?0:stepEase(t,2.54,4.13);
 const x=119,y=211,h=290,w=684;
 landscape(1,chapterAge*9+108*focus);
 const top=lens?'物业经理在哪一格？':'馆长和柜台人员，需要同样的信息吗？';
 const header=lens?(t>10.44?'决策权大但较少关注细节，保持满意':'资源调配权大，又高度关注项目，需要重点管理'):(t<6.48?'先看谁能影响决定，再看谁关心细节':t<9.7?'馆长掌握决策权，重大事项及时请示':t<14.77||t>18.42?'一线使用者利益高，及时告知并主动听取意见':'权力高、利益高，重点管理');
 setHeader(top,header,'权力利益方格');
 box(53,177,827,392,30,'#ffffffef');
 const cells=[[0,0,'令其满意',before,'#d3eefa',DEEP],[1,0,'重点管理',focus,'#b7ecd8',SEA],[0,1,'监督',0,'#e7eef3',STEEL],[1,1,'随时告知',desk,'#ffdfab','#a45123']];
 const chosen=lens?(t<10.58?1:0):t<2.5?0:t<6.41?3:t<9.78?0:t<14.64?3:t<18.37?1:3;
 for(let i=0;i<4;i++){
   const [a,b,tag,p,bg,c]=cells[i],left=x+21+a*w*.5,yy=y+b*h*.5;
   box(left,yy,w*.5-9,h*.5-10,16,chosen===i?c:bg);
   const fg=chosen===i?W:c;
   ftext(tag,left+162,yy+39,28,fg);
   const names=lens?['关注不多的决策者','物业经理','','']:['馆长','双高群体','','柜台人员'];
   if(p>.02)local(left+164,yy+92,()=>{
      capsule(names[i],0,0,25,DARK,W,298,17,45)
   },.83+.17*pop(p),0,p)
 }
 trail(x+1,y+h,x+1,y-20,1,DEEP,5);
 trail(x+1,y+h,x+w+36,y+h,1,DEEP,5);
 ftext('权',84,316,25,DARK);ftext('力',84,352,25,DARK);
 ftext('高',86,221,23,DARK);ftext('低',90,491,23,DARK);
 ftext('利益',475,535,25,DARK);
 ftext('低',157,535,24,DARK);ftext('高',793,535,24,DARK);
 hero(1057,316+13*hover(.63),1.11,t<4.63?'think':'bright',-1,-.09,'point');
 const term=['重大事项请示','及时共同决策','保持观察','反馈使用体验'][chosen];
 capsule(term,1056,489,28,W,DEEP,351,22,56);
 return true
}
function engageGrid(){
 const t=secs,lens=part.k==='lens';
 const matrix=stepEase(t,lens?0:16.93,lens?.53:17.61);
 const cur=lens?2:1,dest=lens?4:3;
 const current=stepEase(t,lens?2.17:17.09,lens?4.35:19.27);
 const goal=stepEase(t,lens?8.83:20.02,lens?10.25:21.73);
 const gap=stepEase(t,lens?11.67:22.45,lens?12.98:23.81);
 landscape(matrix>.54?0:5,chapterAge*7+133*matrix);
 const header=lens?'小林现在和期望各在哪一格？':matrix>.51?'班长现在和期望分别在哪一格？':'夜班班长为什么摇头？';
 const note=matrix>.52?'C 表示当前参与程度，D 表示期望参与程度':t<8.12?'想让他愿意参与试用，先了解他的顾虑':'夜间出问题找不到人，先落实接听安排，再来演练';
 setHeader(header,note,'干系人参与度');
 if(!lens&&matrix<.57){
   const worry=stepEase(t,8.05,9.02),fix=stepEase(t,11.95,13.44);
   box(87,178,375,394,33,'#ffffffec');
   disk(141,223,26,'#ffce53');disk(151,214,22,W);
   face(275+12*sin(t*9)*(1-stepEase(t,2.49,3.81)),472,1.14,4,1,fix>.3?'wave':'think',t>8.31&&t<11.91);
   capsule('夜班班长',280,525,28,W,DEEP,301,17,56);
   if(t>5.18&&t<8.23){
     for(let j=0;j<3;j++){
        const u=stepEase(t,5.2+j*.32,6.57+j*.32);
        if(u>.01)mail(873-378*u+55*j,272+63*j,.6,BLUE)
     }
   }else if(worry>.4){
     box(501,202,422,277,29,W);
     ftext('半夜出了问题',710,258,31,DARK);
     ftext('谁来接电话？',710,311,33,DARK);
     capsule(fix>.36?'安排值守，联合演练':'找不到人',710,415,27,W,fix>.3?SEA:'#b14230',377,18,55)
   }else{
     capsule(t<3.06?'抵制夜间切换':'希望参与试用',709,349,33,W,t<3.06?'#b14731':SEA,403,23,68)
   }
   hero(1071,356+10*hover(.6),1.17,fix>.51?'happy':'think',-1,-.055,'point');
   return true
 }
 const labels=['不了解','抵制','中立','支持','领导'];
 const colors=[STEEL,'#a9422e',DEEP,SEA,'#61549d'];
 const x0=151,dx=177;
 box(48,184,921,381,30,'#ffffffee');
 for(let j=0;j<5;j++){
   const x=x0+dx*j;
   const highlight=j===cur&&current>.5||j===dest&&goal>.38;
   box(x-78,213,156,225,23,highlight?colors[j]:'#e3edf3');
   ftext(labels[j],x,258,29,highlight?W:DARK);
   if(j===cur||j===dest){
      const p=j===cur?current:goal;
      if(p>.02)local(x,358,()=>{
        disk(0,0,43,j===cur?W:GOLD);ftext(j===cur?'C':'D',0,-2,41,DARK);
      },.83+.17*pop(p),0,p)
   }
 }
 if(gap>.01){
   const x=x0+dx*cur,y=x0+dx*dest;
   trail(x,480,y,480,gap,DEEP,9);
   capsule(lens?'期望带头试用':'期望支持演练',(x+y)/2,523,26,W,SEA,379,17,48)
 }
 hero(1107,317+9*hover(.53),1,goal>.42?'bright':'think',-1,-.06,'wave');
 capsule(lens?'代表小林':'夜班班长',1106,488,27,DARK,GOLD,245,14,53);
 return true
}
function shiftMeeting(){
 const t=secs,appear=stepEase(t,6.71,7.68),crossTime=stepEase(t,8.76,9.92),move=stepEase(t,11.65,13.66);
 const retest=stepEase(t,15.25,16.04);
 landscape(3,chapterAge*9+122*appear+96*move);
 const statement=t<6.79?'三次没来，能直接判成抵制吗？':t<15.28?'两项工作挤在同一时间':'态度变了，先查什么？';
 setHeader(statement,t<6.8?'缺席是能看到的事实，背后原因还要核实':'核实原因，调整参与方式，再检查效果','监督参与');
 if(appear<.46){
   for(let i=0;i<3;i++){
      const x=203+266*i,y=356;
      box(x-113,y-116,226,237,28,W);
      box(x-113,y-116,226,63,21,BLUE);
      ftext('第 '+(i+1)+' 次',x,y-85,30,W);
      if(t>i*.54+.31){
        cross(x,y+8,56,RED);
        ftext('缺席',x,y+76,30,DARK)
      }
   }
   if(t>2.12)capsule('“反对方案”有证据吗？',469,533,29,W,DEEP,586,23,57);
 }else if(retest<.58){
   box(64,173,846,398,28,W);
   const a=350,b=561;
   for(let i=0;i<2;i++){
      const y=309+i*123,x=a+(i?move*249:0);
      ftext(i?'例会':'交接班',175,y,32,DARK);
      if(!i&&crossTime<.2)continue;
      const color=i?BLUE:SEA;
      box(x,y-31,217,62,16,color);
      ftext(i?move>.52?'调到交接后':'原定会议':'需要在岗',x+108,y,27,W)
   }
   if(crossTime>.45&&move<.5){
     dash(a,235,a,483,RED,5,[12,7],-t*7);
     dash(b,235,b,483,RED,5,[12,7],-t*7);
     capsule('时间冲突',455,218,26,W,'#b5442f',252,17,50)
   }
   trail(316,493,865,493,1,DEEP,5);
   ftext('先后顺序示意',606,538,23,STEEL)
 }else{
   for(let i=0;i<3;i++){
     const x=214+275*i;
     const hot=t>=[15.28,18.69,20.57][i];
     box(x-115,281,230,180,24,hot?W:'#ffffff72');
     disk(x,328,25,hot?SEA:STEEL);
     ftext(i+1,x,328,26,W);
     ftext(['看变化','问原因','验证调整'][i],x,405,30,DARK);
     if(i>0)trail(x-153,371,x-121,371,1,DEEP,8)
   }
 }
 hero(1063,351+10*hover(.51),1.07,t<7?'surprise':t<12?'think':'bright',-1,-.08,'point');
 capsule(t<6.82?'先别下结论':t<11.72?'先问本人':t<15.58?'再看出席情况':'再次确认',1062,507,28,W,DEEP,330,19,55);
 return true
}
