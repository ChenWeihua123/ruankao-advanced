'use strict';
/* 先留出思考时间，再跟着小约走三步。时间轴以相对时刻标注，赶工图固定按四条线路对照。 */
(function(root,make){
  if(typeof module!=='undefined'&&module.exports)module.exports=make(require('./lab-art.js'));
  else root.CheckpointArt=make(root.LabArt)
})(typeof window==='undefined'?globalThis:window,function(LabArt){
  const routes=['ABCDGJMN','ABCDGJLN','ABCEJMN','ABCEJLN'];
  const days={A:2,B:4,C:10,D:4,E:7,G:5,J:8,L:4,M:5,N:6};
  function lengths(caseNo){
    return routes.map(r=>[...r].reduce((sum,k)=>sum+days[k]-(caseNo&&k==='J'?2:caseNo&&k==='N'?3:
      caseNo===2&&k==='G'||caseNo===3&&k==='M'?1:0),0))
  }
  function build(api){
    const original=LabArt(api);
    const {R,C,group,end,rod,arrow,txt,miniNote,frameSheet,span,mix,clamp,spring,ink,deep,steel,blue,white,butter,orange,pale}=api;
    const {PI,cos,sin,min,max}=Math,teal='#08796E',red='#A5422B',violet='#6551AC',light='#EAF4FA',dark='#234967';
    function think(t,d){
      const elapsed=clamp(t/d),show=span(d-t,0,.48),wave=sin(t*2.7);
      group(0,7+wave*4+27*(1-show),.94+.06*show,-.028*wave,.94+.06*show,show,'try-first');
      R(-162,-158,304,300,29,dark);R(-152,-163,302,294,26,blue);
      R(-130,-151,281,284,23,'#BCDDEC');R(-127,-155,279,275,23,white);
      for(const y of [-111,-38,35,92])rod(-173,y,-131,y,13,steel);
      for(const [j,w]of [141,193,146].entries())R(-91,-106+j*38,w*span(t,-.3+.08*j,.54+.11*j),14,7,j?light:pale);
      const f=.9+.1*spring(span(t,.12,.82));
      group(-17,42,f,-.04+wave*.07);C(0,0,57,butter);txt('?',0,-2,84,dark,true,83);end();
      group(126,62,1);
      C(0,0,78,'#B8D6E5');C(0,-5,78,teal);C(0,-5,64,white);
      for(let i=0;i<12;i++){
        const theta=PI*i/6;
        C(52*sin(theta),-5-52*cos(theta),i%3?3:5,i%3?steel:deep)
      }
      const angle=elapsed*PI*2;
      rod(0,-5,43*sin(angle),-5-43*cos(angle),9,red);C(0,-5,8,deep);end();
      miniNote(0,186,'先自己想一想',30,white,deep,280);end()
    }
    function interval(lead,p){
      const first=lead?12:8,second=6,offset=lead?5:3;
      const x=i=>-203+i*(406/(first+second)),v=span(p,.15,.57),endDay=first-offset;
      const label=lead?'12−5＝7':'改成部分并行';
      txt(lead?'FS−5 · 时间轴 / 天':'快速跟进 · 示意',0,-126,30,deep,true,405);
      for(const i of [endDay,first]){
        const c=i===first?steel:teal;
        for(let k=-77;k<75;k+=16)rod(x(i),k,x(i),k+5,3,c)
      }
      function bar(a,b,y,col,s){
        const w=x(b)-x(a);
        R(x(a),y-24,w,48,12,col);txt(s,x(a)+w/2,y-1,27,white,true,w-12)
      }
      bar(0,first,-62,blue,lead?'前项':'接口');
      R(x(first),21,x(first+second)-x(first),48,12,light);
      const start=mix(first,endDay,v);
      bar(start,start+second,45,teal,lead?'后项':'页面');
      arrow(x(first)-2,-4,x(endDay)+2,-4,7,red,span(p,.12,.56));
      if(lead){
        for(const i of [0,endDay,first])txt(i,x(i),88,24,dark,true,50)
      }else txt('重叠部分要评估返工风险',0,89,25,steel,true,410);
      miniNote(0,124,label,24,white,deep,374)
    }
    function comparePaths(caseNo,p){
      const data=lengths(caseNo),sum=Math.max(...data),x=v=>-55+(v-34)*21;
      txt(['正常工期','J 缩 2 天，N 缩 3 天','再缩 G 一天','改为再缩 M 一天'][caseNo],0,-131,28,dark,true,411);
      for(const [i,k]of data.entries()){
        const y=-80+i*51,z=span(p,.065*i,.42+.065*i),color=k===sum?(k>38?red:teal):blue;
        txt(routes[i],-139,y,27,ink,true,164);
        R(x(34),y-14,x(44)-x(34),28,11,light);
        R(x(34),y-14,(x(k)-x(34))*z,28,11,color);
        if(z>.66)txt(k+' 天',193,y,26,color,true,77)
      }
      rod(x(38),-103,x(38),94,4,violet);
      txt('34',x(34),120,22,steel,true,40);
      txt('目标 38',x(38),120,23,violet,true,86);
      txt('44 天',x(44),120,22,steel,true,68)
    }
    return function(s,p,t,unit,i){
      if(t<unit.at){think(t,unit.at);return true}
      const [style,n]=s.drawing||[];
      if(!['routecheck','leadcheck','overlapcheck'].includes(style))return original(s,p,t,unit,i);
      group(0,0,1,0,1,1,'exercise-'+style);frameSheet();
      if(style==='routecheck')comparePaths(n,p);
      else interval(style==='leadcheck',p);
      end();return true
    }
  }
  build.lengths=lengths;return build
});
