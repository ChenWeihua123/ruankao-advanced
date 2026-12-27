'use strict';
const mapList=(k=track)=>caseMaps.filter(o=>o.track===k);
const currentMap=()=>mapList().find(o=>o.id===params[0]);
const mapScore=(o,m)=>sum(o.steps.map((s,i)=>Number(s.correct===m.values[i])));
const mapAnswer=(q,j,v)=>q.steps[j].options[v]??'未选';
function mapMarks(o){return db.maps[o.id]??(db.maps[o.id]={values:o.steps.map(()=>null),submitted:false})}
function mapSvg(o,m=null,active=null,role='task'){
 const print=role==='paper'||role==='answer',key=role+o.id;
 const label=(x,y,w,c='',size=0)=>`<text x="${x}" y="${y}" text-anchor="middle" class="${c}"${size?' style="font-size:'+size+'px"':''}>${esc(w)}</text>`;
 const marker=(id,form)=>`<marker id="${key}${id}" viewBox="0 0 10 10" markerWidth="${id==='gen'?10:6}" markerHeight="${id==='gen'?10:6}" refX="9" refY="5" orient="auto">${form}</marker>`;
 const defs=marker('tip','<path d="M0 0L10 5L0 10Z" class="ink"/>')+marker('open','<path d="M1 1L9 5L1 9" fill="none" class="edge"/>')+marker('gen','<path d="M1 1L9 5L1 9Z" class="genHead"/>');
 const a=[],spots=[];
 const ctx={
  text(...args){a.push(label(...args))},
  line(d,k='plain'){
   const tip=['n','hi','grid','dash'].includes(k)?'':k==='gen'?'gen':k==='d'?'open':'tip';
   a.push(`<path d="${d}" fill="none" class="edge e-${k}" ${tip?'marker-end="url(#'+key+tip+')"':''}/>`)
  },
  box(x,y,w,h,t,k=''){
   a.push(`<rect class="mapBox b-${k}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${['rect','head','frame'].includes(k)?0:8}"/>`);
   if(t)a.push(label(x+w/2,y+h/2+6,t,k==='fill'?'flag':''))
  },
  node(x,y,t){a.push(`<circle class="mapBox" cx="${x}" cy="${y}" r="25"/>`+label(x,y+6,t,'flag'))},
  oval(x,y,rx,ry,t){a.push(`<ellipse class="mapBox" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`+(t?label(x,y+6,t):''))},
  polygon(p){a.push(`<polygon points="${p}" class="ink"/>`)},
  actor(x,y){a.push(`<circle cx="${x}" cy="${y-13}" r="11" class="mapBox"/><path class="edge" d="M${x} ${y-2}v32m-22 -22h44m-40 45l18 -23l18 23" fill="none"/>`)},
  dot(x,y,end=false){a.push(`${end?`<circle class="mapBox" cx="${x}" cy="${y}" r="13"/>`:''}<circle class="ink" cx="${x}" cy="${y}" r="8"/>`)},
  bar(x,y,h){a.push(`<rect class="ink" x="${x-5}" y="${y}" width="10" height="${h}"/>`)},
  diamond(x,y){a.push(`<path class="mapBox" d="M${x} ${y-28}l28 28l-28 28l-28 -28Z"/>`)},
  slot(j,x,y,w){spots.push([j,x,y,w])}
 };
 o.draw(ctx);
 const keys=spots.map(([j,x,y,w])=>{
  const z=o.steps[j],val=m?.values[j],filled=val!=null,done=m?.submitted,it=role==='answer'||done?z.answer:filled?z.options[val]:'';
  const txt=it?(j+1)+' · '+it:(j+1)+'　____',width=Array.from(txt).reduce((n,c)=>n+(/[\x00-\x7f]/.test(c)?.59:1),0);
  const font=Math.min(18,Math.floor((w-12)/width*10)/10);
  const cls='mapSlot'+(filled?' chosen':'')+(done?val===z.correct?' solved':' incorrect':'')+(j===active?' current':'');
  const hint='空 '+(j+1)+' '+z.name+'，'+(it||'待填写');
  return `<g class="${cls}" data-map-slot="${j}"${print?'':' role="button" tabindex="0" aria-label="'+esc(hint)+'" aria-pressed="'+(j===active)+'"'}><title>${esc(hint)}</title><rect x="${x-w/2}" y="${y-22}" width="${w}" height="44" rx="7"/>${label(x,y+font*.34,txt,'slotText',font)}</g>`
 }).join('');
 return `<svg class="exerciseMap" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 ${o.height}" role="${print?'img':'group'}" aria-label="${esc(o.kind+' · '+o.title)}"><desc>${esc(o.description)}</desc><defs>${defs}</defs>${a.join('')}${keys}</svg>`
}
function validateMaps(data,k,assert){
 const out={};if(!data)return out;
 for(const q of mapList(k)){
  const m=data[q.id];if(!m)continue;
  assert(Array.isArray(m.values)&&m.values.length===q.steps.length&&m.values.every((val,i)=>val===null||Number.isInteger(val)&&val>=0&&val<q.steps[i].options.length));
  assert(!m.submitted||m.values.every(x=>x!=null));
  out[q.id]={submitted:!!m.submitted,values:m.values.slice()}
 }
 return out
}

function mapExerciseLink(o,cls='lessonLine'){
 const m=db.maps[o.id],hits=m&&mapScore(o,m),txt=m?.submitted?hits===5?'全部正确':hits+' / 5 正确':m?.values.some(v=>v!=null)?'继续作答':'开始';
 return href('maps/'+o.id,`<span class="tileIcon">${pad(o.index+1)}</span><div class="rowmain"><b>${o.title}</b><div class="details"><span>${o.kind}</span><span>5 个空位</span></div></div><span class="rowend">${txt}</span>${I('chevron-right',16)}`,cls)
}
function mapOutline(){
 const list=mapList(),ok=list.filter(o=>db.maps[o.id]?.submitted&&mapScore(o,db.maps[o.id])===o.steps.length);
 return crumb('cases','案例分析')+heading('读图填空',list.length+' 组原创图题 · '+list.length*5+' 个空位 · 已全对 '+ok.length+' 组',href('maps/'+(list.find(o=>!ok.includes(o))||list[0]).id,I('circle-play',16)+' '+(ok.length===list.length?'回顾图题':'继续练习'),'btn primary'))+
 `<div class="stack"><section class="panel mapIntro">
 <div><h2>从题干找条件，在图上填答案</h2><p class="desc">先读题，直接点图中的空位，或按编号依次选择。提交后逐空核对理由。每组对应一条历年考点，图示和数字为独立练习。</p>
 <small>全部答对的图题</small>${meter(ok.length,list.length)}</div><div class="mapPreview" aria-hidden="true">${mapSvg(list[0],null,null,'paper')}</div>
 </section>
 <section class="panel group">${list.map(o=>mapExerciseLink(o)).join('')}</section></div>`
}
function mapActive(o,m){
 if(!state.mapActive||state.mapActive.id!==o.id){
  const n=m.submitted?o.steps.findIndex((s,j)=>s.correct!==m.values[j]):m.values.indexOf(null);
  state.mapActive={id:o.id,slot:Math.max(0,n)}
 }
 return state.mapActive.slot
}
function mapAnswerPanel(o,m){
 const n=mapActive(o,m),s=o.steps[n],v=m.values[n],done=m.submitted,count=m.values.filter(v=>v!==null).length,total=mapScore(o,m);
 const nav=`<div class="mapSteps" aria-label="题图空位">${o.steps.map((x,i)=>`<button type="button" aria-pressed="${n===i}" aria-label="空 ${i+1} ${x.name}，${done?x.correct===m.values[i]?'正确':'需订正':m.values[i]===null?'未选':'已选'}" data-act="mapStep" data-id="${i}" class="${m.values[i]==null?'':'filled'} ${done&&x.correct!==m.values[i]?'error':''}">${i+1}${done?I(x.correct===m.values[i]?'check':'x',13):m.values[i]!==null?'<i></i>':''}</button>`).join('')}</div>`;
 return `<div class="row between"><h2>${done?'逐空解析':'选择答案'}</h2>${tag(done?'正确 '+total+' / 5':'已填 '+count+' / 5','blue')}</div>${nav}
 <div class="mapActions" aria-live="polite"><h3 id="mapPrompt" tabindex="-1">${n+1}. ${s.name}</h3>
 ${done?`<p class="mapVerdict ${v===s.correct?'':'wrong'}">${v===s.correct?'答对了':'需要订正'}　·　你的答案　${esc(mapAnswer(o,n,v))}</p><p class="mapWhy"><b>${s.answer}</b>　${s.why}</p>
 <div class="buttons">${n>0?`<button class="btn small" data-act="mapStep" data-id="${n-1}">上一空</button>`:''}${n<4?`<button class="btn small" data-act="mapStep" data-id="${n+1}">下一空</button>`:''}</div><hr>
 <div class="buttons">${total<5?' <button class="btn primary" data-act="mapRetry" data-id="wrong">只重做错空</button>':''}
 <button class="btn" data-act="mapRetry">全部重做</button></div>`:`<div class="mapOptions">${s.options.map((a,i)=>`<button class="opt ${v===i?'selected':''}" data-act="mapOption" data-id="${i}" aria-pressed="${v===i}"><span>${'ABC'[i]}</span>${a}</button>`).join('')}</div>
 <div class="row between"><button class="minor" data-act="mapClear" ${v===null?'disabled':''}>清除此空</button><button class="btn small" data-act="mapStep" data-id="${(n+1)%5}">下一空 ${I('chevron-right',15)}</button></div>
 <button data-act="mapSubmit" class="btn primary full" ${count!==5?'disabled':''}>${count<5?'还差 '+(5-count)+' 空':'提交并核对'}</button>`}
 </div>`
}
function mapReport(o,m){
 if(!m.submitted)return '';
 return `<section class="panel mapReport">
 <div class="row between"><h2>解题复盘</h2><button class="minor" data-act="mapDownload">${I('download',15)} 保存记录</button></div>
 <p class="desc">${o.summary}</p>${pmReview(o)}
 ${o.steps.map((s,i)=>`<details><summary><span>${i+1}. ${s.name}　${tag(m.values[i]===s.correct?'正确':'需订正',m.values[i]===s.correct?'':'red')}</span>${I('chevron-down',15)}</summary><p>${s.answer}　·　${s.why}</p></details>`).join('')}
 </section>`
}
function mapRelated(o){
 const a=byId(o.related),l=findLesson(o.lesson);
 return `<section class="panel"><h2>换个情境再试</h2>
 <p class="desc">${a.year} 年${a.season}　·　${a.source}　·　${a.kind}</p>
 <p class="mapWhy">${a.summary}</p><div class="buttons">${href('question/'+a.id+'/exams','历年考点变式 · '+a.topic,'link')}${ext(a.url,'出处')}</div><hr>
 <div class="buttons">${href('notes/'+o.lesson,'讲义 · '+l.name,'link')}${l.video?href('video/'+o.lesson,'回看微课','link'):''}${o.calc?href('number/m_'+o.calc+'_149','同类计算','link'):''}</div>
 </section>`
}
function mapPractice(o){
 const m=mapMarks(o),i=mapActive(o,m),next=nextOne(mapList(),o.id);
 return crumb('maps','读图填空')+heading(o.title,o.kind+' · 原创图题 '+pad(o.index+1)+' / '+pad(mapList().length),heart(o.id))+
 `<div class="mapRoom"><div class="stack">
 <section class="panel mapProblem"><p class="mapStory">${o.story}</p>
 <div class="mapScroll" id="mapDisplay">${mapSvg(o,m,i)}</div>
 <small class="mapCaption">${m.submitted?'图中已填入标准答案，订正项用不同边框标注。':'点空位或按编号作答。屏幕较窄时可横向滑动题图。'}</small>
 <details><summary>题图文字说明 ${I('chevron-down',16)}</summary><p class="desc">${o.description}</p></details>
 </section>
 </div><section class="panel mapCard" id="mapCard">${mapAnswerPanel(o,m)}</section>
 <div class="stack mapSecond">
 ${m.submitted?mapReport(o,m)+mapRelated(o):''}
 <section class="panel">${noteEditor(o.id,'写下图中容易混淆的条件或推导过程…')}</section>
 <div class="row between">${href('maps','返回全部图题','link')}${href('maps/'+next.id,I('chevron-right',15)+' 下一组','btn')}</div>
 </div></div>`
}
views.maps=()=>currentMap()?mapPractice(currentMap()):mapOutline();
function mapUpdate(mode='slot'){
 const o=currentMap(),m=mapMarks(o),i=mapActive(o,m),d=$('#mapDisplay'),panel=$('#mapCard');
 if(!d||!panel)return;
 d.innerHTML=mapSvg(o,m,i);panel.innerHTML=mapAnswerPanel(o,m);
 if(mode==='option'){$('[data-act=mapOption][aria-pressed=true]')?.focus({preventScroll:true});return}
 if(mode==='clear'){$('[data-act=mapOption]')?.focus({preventScroll:true});return}
 const el=$('[data-map-slot="'+i+'"]');
 if(el&&d.scrollWidth>d.clientWidth) d.scrollLeft+=el.getBoundingClientRect().x-d.getBoundingClientRect().x+(el.getBoundingClientRect().width-d.clientWidth)/2;
 if(mode==='keyboard')el?.focus({preventScroll:true});else $('#mapPrompt')?.focus({preventScroll:true});
 if(mode==='point'&&panel.getBoundingClientRect().top>window.innerHeight*.68)panel.scrollIntoView({block:'center',behavior:'smooth'})
}
actions.mapStep=(id,btn,e)=>{
 const o=currentMap();if(!o||!o.steps[+id])return;
 state.mapActive={id:o.id,slot:+id};mapUpdate(e?.type==='keydown'?'keyboard':btn?'slot':'point')
};
function mapTouch(e){
 const slot=e.target.closest?.('[data-map-slot]');if(!slot||section!=='maps'||!currentMap())return;
 if(e.type==='keydown'&&(e.key!=='Enter'&&e.key!==' '))return;
 e.preventDefault();actions.mapStep(slot.dataset.mapSlot,null,e)
}
document.addEventListener?.('keydown',mapTouch);
document.addEventListener?.('click',mapTouch);
actions.mapOption=id=>{
 const o=currentMap();if(!o)return;
 const m=mapMarks(o),i=mapActive(o,m);if(m.submitted||o.steps[i].options[+id]==null)return;
 m.values[i]=+id;save();mapUpdate('option')
};
actions.mapClear=()=>{
 const o=currentMap(),m=mapMarks(o);if(m.submitted)return;
 m.values[mapActive(o,m)]=null;save();mapUpdate('clear')
};
actions.mapSubmit=()=>{
 const o=currentMap(),m=mapMarks(o);if(m.submitted||m.values.includes(null))return;
 m.submitted=true;const n=mapScore(o,m);
 state.mapActive={id:o.id,slot:Math.max(0,o.steps.findIndex((s,i)=>s.correct!==m.values[i]))};
 results(o.id,n===5,'正确 '+n+' / 5');tick('case',o.id);render(false);
 $('#mapCard').scrollIntoView({block:'nearest'})
};
actions.mapRetry=id=>{
 const o=currentMap(),m=mapMarks(o);
 m.values=m.values.map((v,i)=>id==='wrong'&&v===o.steps[i].correct?v:null);
 m.submitted=false;state.mapActive={id:o.id,slot:Math.max(0,m.values.indexOf(null))};
 save();render(false);$('#mapDisplay').scrollIntoView({block:'nearest'})
};
actions.mapDownload=()=>{
 const o=currentMap(),m=mapMarks(o);if(!m.submitted)return;
 const txt='# '+o.kind+' · '+o.title+'\n\n'+o.story+'\n\n'+o.description+'\n\n'+
 '本次正确 '+mapScore(o,m)+' / 5\n\n'+o.steps.map((s,i)=>'## '+(i+1)+' '+s.name+'\n\n我的答案　'+s.options[m.values[i]]+'\n\n参考答案　'+s.answer+'\n\n'+s.why).join('\n\n')+'\n\n'+o.summary+
 '\n\n[同类考点出处]('+byId(o.related).url+') · [在线练习](https://zhixu-ruankao-studio.lattercroft2.chatgpt.site/#'+track+'/maps/'+o.id+')\n\n'+(db.notes[o.id]?'## 我的笔记\n\n'+db.notes[o.id]:'');
 download(o.title+'-读图记录.md',txt)
};
