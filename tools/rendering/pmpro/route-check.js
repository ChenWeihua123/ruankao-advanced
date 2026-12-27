function routeMajor(r){
 let [k,v,a,b,c,d,e]=r.split('/');
 if(v==='itto')return k==='pm'&&!b&&(!a||/^pr\d+$/.test(a)&&+a.slice(2)<49)
 if(v==='outline')return k==='pm'&&!b&&(!a||scopeDocument.html.includes('id="ol-'+a+'"'))
 if(k!=='pm'||v!=='major'||e)return false;
 if(!a)return true;
 const day=(n,t)=>['30','60'].includes(n)&&(!t||+t>0&&+t<=+n&&String(+t)===t);
 const okM=m=>['queue','due','review','new','case','star','done','all'].includes(m);
 const group=g=>g==='0'||pmChapters.includes(+g);
 switch(a){
  case 'read':case 'watch':{
   const view=pmFind(pmCode(b)),m=/^g([0-9]{1,3})_([1-4])$/.exec(c);
   return !!(view&&!d&&(!c||a==='watch'&&(c==='resume'||m&&pmMargin.find(+m[1],+m[2])?.u===view)))
  }
  case 'chapter':return !c&&pmChapters.includes(+b);
  case 'pages':return b==='paper'?(!c||!!pmMargin.groupFor(c))&&(!d||['questions','answers','mix'].includes(d)):!c&&!d&&(!b||!!pmMargin.groups[+b-1]);
  case 'page':return (!b&&!c&&!d||!!pmMargin.find(+b,+(c||1))&&(!d||!!pmMargin.groupFor(d)));
  case 'print':return !d&&(!b||day(b,c)||['all','practice','films','lab'].includes(b)&&!c);
  case 'solutions':return !d&&(!b&&!c||pmSolved(+b)&&(!c||/^[123]$/.test(c)));
  case 'full':return pmSession.route(b,c,d);
  case 'deep':return pmJourney.validRoute(b,c,d);
  case 'reel':return pmReel.route(b,c,d);
  case 'studio':{
   const z=pmDesk,scope=v=>z.scopeKeys.some(([id])=>id===v);
   if(!b||b==='papers'||b==='report')return !c&&!d;
   if(b==='case')return z.nums.map(String).includes(c)&&!d;
   if(b==='read')return z.ns.map(String).includes(c)&&(!d||/^[1-6]$/.test(d));
   if(b==='projects')return (!c||/^[0-6]$/.test(c))&&!d;
   if(b==='print')return (!c||scope(c))&&!d;
   return b==='list'&&scope(c)&&!d
  }
  case 'bridge':{
   const z=pmTrail,span=s=>!s||z.groups().some(x=>x[0]===s)||!!z.topic(s)||/^d(30|60)_[1-9]\d?$/.test(s)&&+s.slice(4)<=+s.slice(1,3);
   if(!b||b==='report'||z.film(b))return !c&&!d;
   if(z.topic(b))return !d&&span(c);
   if(b==='apply')return !!z.topic(c)&&span(d);
   if(b==='watch')return !!z.film(c)&&(!d||z.film(c).scenes.some(o=>o.key===d));
   if(b==='recalc'){
    const mode=k=>!k||z.mathSets.some(x=>x[0]===k);
    return !!z.topic(c)?.retry&&mode(d)||mode(c)&&!d
   }
   if(b==='paper')return span(c)&&(!d||z.modes.some(([k])=>k===d));
   return b==='list'&&!d&&span(c)
  }
  case 'board':{
   const z=pmBoard,span=s=>!s||z.scopeOpts.some(x=>x[0]===s);
   if(!b||b==='report'||z.film(b))return !c&&!d;
   if(z.topic(b))return !d&&(!c||c==='1'||c==='2');
   if(b==='watch')return !!z.film(c)&&(!d||z.film(c).scenes.some(o=>o.key===d));
   if(b==='write')return !d&&(!c||!!z.word(c));
   if(b==='sim')return !c&&!d||!!z.topic(c)&&(!d||z.fromPair(z.topic(c),d).ab.join('_')===d);
   if(b==='paper')return span(c)&&(!d||z.modes.some(([k])=>k===d));
   if(b==='list')return !d&&span(c);
   return false
  }
  case 'process':{
   const z=pmWeave;
   if(!b||b==='report')return !c&&!d;
   if(z.film(b))return !d&&(!c||/^[123]$/.test(c));
   if(b==='set')return !!c&&!!z.collection(c)&&!d;
   if(b==='read')return !!z.topic(c)?.kind&&!d;
   if(b==='ask'||b==='word')return !!z.topic(c)&&(b==='ask'||!!z.topic(c)?.kind)&&(!d||!!z.collection(d));
   if(b==='route')return (!c||z.traces.some(t=>t.id===c))&&!d;
   if(b==='compare')return (!c||!!z.film(c))&&(!d||c!==d&&!!z.film(d));
   if(b==='watch')return !!z.film(c)&&(!d||z.film(c).scenes.some(t=>t.key===d));
   if(b==='term')return (!c||z.index.has(c))&&!d;
   if(b==='paper')return (!c||!!z.collection(c))&&(!d||['questions','answers','blank'].includes(d));
   return false
  }
  case 'atlas':{
   if(!b||b==='report')return !c&&!d;
   if(b==='set')return !!c&&!!pmAtlas.collection(c)&&!d;
   if(b==='chapter')return !!pmAtlas.film(+c)&&!d;
   if(b==='watch')return !!pmAtlas.get(c)&&(!d||pmAtlas.stageKeys.includes(d))||!!pmAtlas.film(+c)&&!d;
   if(b==='paper')return (!c||!!pmAtlas.collection(c))&&(!d||['questions','answers'].includes(d));
   if(b==='matrix')return !d&&(!c||c==='goals'||!!pmEvidence.get(c));
   if(b==='standards')return !d&&(!c||/^g[0-4]$/.test(c)||pmAtlas.standards.some(r=>r.id===c));
   if(b==='decision')return !d&&(!c||/^[0-6]$/.test(c));
   if(b==='haul')return !d&&(!c||/^[0-2]$/.test(c));
   return !!pmAtlas.get(b)&&!d&&(!c||!!pmAtlas.collection(c))
  }
  case 'evidence':{
   if(!b||b==='report'||b==='goals')return !c&&!d;
   if(b==='paper')return (!c||pmEvidence.collection(c).k===c)&&(!d||['questions','answers','mix'].includes(d));
   if(b==='set')return !!pmEvidence.film(+c)&&!d;
   if(b==='film')return !!pmEvidence.film(+c)&&!d||!!pmEvidence.get(c)&&(!d||['start','diagram','step1','step2','step3','trap'].includes(d));
   return !!pmEvidence.get(b)&&!d&&(!c||pmEvidence.collection(c).k===c)
  }
  case 'workshop':{
   if(!b)return !c&&!d;
   if(b==='paper')return (!c||['all','left','miss','star'].includes(c)||!!pmWorkshop.film(+c))&&(!d||['questions','answers','mix'].includes(d));
   const g=pmWorkshop.film(+b);
   if(!g)return false;
   if(c==='film')return !d||!!g.rows[+d-1];
   if(!c)return !d;
   return !!g.rows[+c-1]&&(!d||['all','left','miss','star','ok','retry'].includes(d))
  }
  case 'clinic':{
   if(!b)return !c&&!d;
   if(b==='mark')return !d&&(!c||c==='last'||!!pmClinic.sheetSet(c));
   if(b==='report')return !d&&(!c||pmChapters.includes(+c));
   if(b==='paper')return (!c||['all','star','miss'].includes(c)||!!pmClinic.forDay(c)||pmChapters.includes(+c))&&(!d||['questions','answers','mix'].includes(d));
   const f=pmClinic.films[+b-1];
   if(!f||f.n!==+b)return false;
   if(c==='film')return !d||pmClinic.byCode.get(pmCode(d))?.n===f.n;
   const o=pmClinic.byCode.get(pmCode(c));
   if(!c)return !d;
   return o?.n===f.n&&(!d||['miss','star','left','all'].includes(d)||d.startsWith('d')&&pmClinic.collect(o,d).mode===d)
  }
  case 'lab':return !d&&(!b&&!c||!c&&(['crash','irr'].includes(b)||pmLabKit.byKey(b))||!!pmLabKit.entry(b,c));
  case 'schedule':return !d&&(!b||day(b,c));
  case 'syllabus':return !d&&(!b||pmChapters.includes(+b)&&(!c||pmCut(pmCode(c))?.chapter===+b));
  case 'cases':return !c&&(!b||pmCaseNums.includes(+b));
  case 'papers':return !c&&(!b||PM.essays.some(t=>t.chapter===+b));
  case 'practice':return !d&&(!b||group(b))&&(!c||okM(c));
  case 'drill':return pmQA.some(u=>u.id===b&&(!c||c==='0'||u.chapter===+c)&&(!d||okM(d)));
  case 'test':return !c&&PM.quiz.some(t=>t.id===b);
  case 'english':return !c&&(b===undefined||/^\d+$/.test(b)&&!!PM.lexicon[+b]);
 }
 return false
}
