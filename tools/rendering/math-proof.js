const assert=test;
let n=0;
for(let def of calcTypes.slice(30)){
 setTrack(def.tracks[0]);let ids=new Set();
 for(let j=0;j<3000;j++){
  const seed=(Math.imul(j,286293355)+91272683)>>>0;
  const ex=makeNum(def.id,seed),f=ex.fields.map(v=>v.answer),z=ex.prompt.match(/-?\d+(?:\.\d+)?/g)?.map(Number)||[],t=ex.table?.slice(1);
  ids.add(JSON.stringify([ex.prompt,ex.table]));let s,a,b,c,d,e,x,y,l,m,q;
  const eq=(i,val)=>assert.equal(f[i],rnd(val,ex.fields[i].digits),[def.id,seed,i,f[i],val,ex.prompt].join(' '));
  switch(def.id){
   case 'workvalue':
    a=b=c=d=0;for(let [id,v,p,w,r] of t){a+=v*parseFloat(p);b+=v*parseFloat(w);c+=r;d+=v}eq(0,a/100);eq(1,b/100);eq(2,b/d);eq(3,c);eq(4,(b-a)/100);eq(5,b/100-c);break;
   case 'monthly':
    let [start,M]=z;let pv=0;for(const [job,from,to,price] of t){for(let i=from;i<=to;i++)if(i<=M)pv+=price/(to+1-from)}
    eq(1,pv);let series=z.slice(4);assert.equal(series.length,M+1);eq(3,series[M-1]);eq(2,series[M-1]-series[M-2]);eq(4,sum(t.map(v=>v[3]))-pv);break;
   case 'aoa':
    [a,b,c,d,e]=ex.graph.vals;let paths=[a+c+e,b+d+e,a+d+e];l=Math.max(...paths);eq(0,Math.max(a,b));eq(1,l);eq(2,l-e-Math.max(c,d));eq(3,l-Math.max(paths[0],paths[2]));eq(4,Math.max(a-b,0));eq(5,paths.filter(v=>v===l).length);break;
   case 'probability':
    [a,b,c,d,e]=z;eq(0,c*c+d*d);eq(1,Math.hypot(c,d));eq(2,(e-a-b)/f[1]);eq(3,[2.28,6.68,15.87,30.85,50,69.15,84.13,93.32,97.72][Math.round(2*f[2]+4)]);eq(4,100-f[3]);break;
   case 'staff':
    let u=t.map(v=>v[1]);[a,b]=z;eq(0,sum(u));eq(1,2);eq(2,3);eq(3,b*3-sum(u));assert(u[0]*2>b&&u[0]+u[3]+u[4]<=b);assert(u.every(v=>v>0));break;
   case 'routing':
    [a,b,c,d,e]=ex.graph.vals;let weights=[a,b,c,d,e];let pathslist=[a+c+e,b+c+d,a+d,b+e];eq(0,Math.min(...pathslist));eq(1,3);
    let trees=[];for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)for(let k=j+1;k<5;k++)if(i+''+j+k!=='012'&&i+''+j+k!=='234')trees.push(weights[i]+weights[j]+weights[k]);eq(2,Math.min(...trees));eq(3,f[2]*6);break;
   case 'backward':
    [a,b,c,,d]=z;eq(0,(a*(b+c)-100*c)/100);eq(1,Math.max(f[0],0));eq(2,a/100*(b-d)-(1-a/100)*d);eq(3,f[2]+d-f[1]);break;
   case 'transport':
    let poss=[];for(let i=0;i<=t[0][3];i++)for(let j=0;j<=t[1][3];j++){if(i+j!==t[2][1])continue;poss.push({i,cost:i*t[0][1]+j*t[1][1]+(t[0][3]-i)*t[0][2]+(t[1][3]-j)*t[1][2]})}eq(0,poss[0].i);eq(1,poss.at(-1).i);poss.sort((u,v)=>u.cost-v.cost);eq(2,poss[0].i);eq(3,poss[0].cost);break;
   case 'backlog':
    [a,b,c,d,e]=z;eq(0,a*b);eq(1,(d-a*b)*c);eq(2,f[1]/(a*b-e));assert(d<=(f[3]*b)&&d>(f[3]-1)*b);break;
   case 'indexpages':
    [a,b,c,d,,,,e]=z;s=1024*c-d;eq(0,Math.floor(s/b));eq(1,Math.ceil(a/f[0]));eq(2,Math.floor(s/e));eq(3,Math.ceil(Math.log(f[1])/Math.log(f[2])-1e-9));eq(4,f[3]+1);break;
   case 'raid':
    [a,b]=z;eq(0,(a-2)*b);eq(1,(a-3)*b);eq(2,(a-1)*b/2);eq(3,b*1000000/z.at(-1)/3600);break;
   case 'budget':
    eq(0,432*(100-z[1]));eq(1,z.at(-1));eq(2,f[0]-f[1]);eq(3,(43200-f[1])/432);break;
   case 'portfolio':
    let bag=['A','B','C','AC','BC','CD','ACD','BCD'].map(str=>[...str].reduce(([c,g],n)=>[c+t['ABCD'.indexOf(n)][1],g+t['ABCD'.indexOf(n)][2]],[0,0])).filter(([v])=>v<=z[0]).sort((p,q)=>q[1]-p[1]||p[0]-q[0]);eq(0,bag.length);eq(1,bag[0][1]);eq(2,bag[0][0]);break;
   case 'schedule':
    x=y=0;a=b=c=0;for(let [name,at,dur] of t){while(x<at)x++;a+=x-at;for(let i=0;i<dur;i++)x++;b+=x-at;c+=(x-at)/dur};eq(0,x);eq(1,a/4);eq(2,b/4);eq(3,c/4);break;
   case 'decision':
    [a,b,c,d]=z;s=0;for(let i=0;i<a;i++)for(let j=0;j<b;j++)if(i>=c||j>=d)s++;eq(0,2*a*b);eq(1,2*(a*b-s));eq(2,s*2);eq(3,s+1);break;
   default:throw Error(def.id)
  }
  n++
 }
 console.log(def.id,ids.size)
}
console.log(n+' generated exercises verified independently');
