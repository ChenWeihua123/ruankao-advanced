'use strict'
module.exports=async({D,w,dom,assert,downloaded,evaluate,errs,printed,scrolls,isFile,fmt})=>{
 const $=s=>D.querySelector(s),$$=s=>Array.from(D.querySelectorAll(s)),app=$('#content'),check=(s)=>assert(app.textContent.includes(s),'missing '+s+' on '+w.location.hash),click=s=>{assert($(s),s+' @'+w.location.hash);$(s).click()},get=s=>JSON.parse(evaluate('JSON.stringify('+s+')')),setRoute=s=>{w.location.hash=s;evaluate('render()');checkTitle(s)},checkTitle=(s)=>{assert($('h1'),s);assert(!$('h1').textContent.includes('没有对应'),s);assert(!/\bundefined\b|\bNaN\b|\[object Object\]|�/.test(app.textContent),s)};
 const change=(el,v)=>{el.value=v;el.dispatchEvent(new w.Event('input',{bubbles:true}))};
 const search=t=>{change($('#search'),t);$('#searchForm').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));evaluate('render()')};
 const q=(id,op,opt='')=>'[data-question="'+id+'"] [data-op="'+op+'"]'+opt;
 const grade=id=>click(q(id,'grade'));
 try{
 assert.equal($('#warning').hidden,!isFile);
 check('项目就能提前 3 天吗');
 assert.equal($$('header nav a[aria-current]').length,1);
 click('#theme');assert.equal(D.documentElement.dataset.theme,'night');
 assert.equal($('#theme').textContent,'浅色');
 setRoute('book');check('第 01 章');check('教程 1–36 页');
 for(const t of ['教程 37–66 页','教程 717–730 页','项目绩效域','大纲 25'])check(t);
 setRoute('chapter/10');check('制订进度计划');check('10.9');
 setRoute('unit/10.7.2');check('资源平滑');check('上例只把 B');check('进度网络分析');check('P18');check('模拟题');
 assert(!app.textContent.includes('整个项目只缩短两天'));
 let z='u10.7.2',r='recall10.7.2';
 click(q(z,'peek'));assert.equal(evaluate('Object.keys(memory.records).length'),0);click(q(z,'retry'));
 click(q(z,'choose','[data-i="0"]'));check('需要订正');
 assert.equal(evaluate('memory.records["u10.7.2"].ok'),false);
 click('[data-op=star]');assert(evaluate('memory.saved["unit/10.7.2"].on'));
 change($('textarea[data-draft="'+r+'"]'),'<甲>算法和工期 & 20天\n\n多次重算。');
 click(q(r,'peek'));check('整个项目只缩短两天');grade(r);
 assert(evaluate('memory.records["recall10.7.2"].ok'));
 setRoute('saved/wrong');check('10.7.2');assert.equal($$('main a[href="#unit/10.7.2"]').length,1);
 if(!isFile){evaluate('memory=fresh();init()');assert.equal(evaluate('memory.records["u10.7.2"].ok'),false)}
 setRoute('unit/10.7.2');assert($('textarea').value.includes('<甲>'));assert.equal($$('textarea').length,1);
 click(q(z,'retry'));click(q(z,'choose','[data-i="1"]'));check('回答正确');
 assert.deepEqual(get('[memory.records["u10.7.2"].ok,memory.records["u10.7.2"].had,memory.records["u10.7.2"].times]'),[true,true,2]);
 setRoute('saved/retry');check('10.7.2');setRoute('saved/stars');check('10.7.2');setRoute('saved/drafts');check('多次重算。');
 setRoute('days/30/23');check('第 23 天');assert.equal(evaluate('memory.plan'),30);assert.equal(evaluate('memory.day'),23);assert.equal($$('.dayGrid a').length,30);
 setRoute('days/60/29');assert.equal(evaluate('memory.plan'),60);assert.equal(evaluate('memory.day'),29);check('间隔复习');
 setRoute('days');check('第 29 天');check('按今日小节选印');
 setRoute('sheet/30/1');check('闭卷小测');assert(!app.textContent.includes('第一步'));check('中文义');setRoute('sheet/30/1/answers');check('参考答案');
 setRoute('print/10');check('分册页码');check('222-249');check('进度管理');check('案例联训');
 setRoute('print/25');check('职业道德规范');setRoute('print/26');check('专业英语');
 setRoute('outline');assert.equal($$('.copy table').length,4);check('职业道德规范');check('题型举例');click('[data-op=jump][data-v=p1]');assert(scrolls()>0);
 setRoute('samples');check('后悔值');check('论文题');setRoute('sources');assert.equal($$('.copy a').length,7);
 setRoute('syllabus');check('大纲 25');setRoute('subject/10');check('制订进度计划');
 setRoute('scope/8.2');assert($$('main .question').length===2);
 setRoute('scope/10.7');check('T113');check('项目总工期只缩短 1 天');click(q('s10.7','choose','[data-i="0"]'));check('回答正确');check('关键路径');click(q('v10.7','peek'));check('关键路径回到');click(q('v10.7','again'));
 setRoute('drills/board');assert.equal($$('details.entry').length,39);
 setRoute('drills/process');assert.equal($$('details.entry').length,49);
 setRoute('art/1');assert($('.graphic svg[viewBox]'));check('安全库存');click(q('art1','peek'));check('信息处理模型');click('#theme');assert($('.graphic svg'));check('信息处理模型');
 setRoute('work/1');check('校外停电');click(q('work1','peek'));check('原书对照');
 setRoute('chapter/10/physical');check('赶工表');assert($('a[href="#page/348"]'));
 setRoute('page/348');check('第 332 页');check('费用由');click(q('page348','peek'));check('120 元');
 setRoute('drills/hint');check('沟通规划');check('找茬');setRoute('hint/11');check('配置与整体');check('配置与变更管理');click(q('hint11','peek'));check('配置标识');grade('hint11');
 setRoute('drills/recite');check('143');setRoute('recite/1');check('新型基础设施');click(q('recite1','peek'));check('创新基础设施');grade('recite1');
 setRoute('evidence/1');check('三家医院');click(q('evidence1','peek'));check('项目章程');grade('evidence1');assert($('a[href="#evidence/51"]'));
 setRoute('recalc/12');check('B 至少缩短');click('[data-op=checkNumber]');check('有效数字');assert(!evaluate('memory.records.recalc12'));change($('[data-calc="0"]'),'1');change($('[data-calc="1"]'),'1');assert.equal(evaluate('memory.drafts.recalc12.txt'),'1\n1');click('[data-op=checkNumber]');check('正确 1 / 2');assert.equal(evaluate('memory.records.recalc12.ok'),false);click('[data-op=clearNumber]');assert.equal($('[data-calc="1"]').value,'');
 for(let k=1;k<=45;k++){setRoute('recalc/'+k);assert($('.altFigure svg'));let steps=get('d.recalc['+(k-1)+'][5]');for(const [j,[l,u,v]]of steps.entries())change($('[data-calc="'+j+'"]'),u==='时刻'&&v===11.5?'11：30':v+(u==='%'?'%':''));click('[data-op=checkNumber]');check('正确 '+steps.length+' / '+steps.length);assert(evaluate('memory.records.recalc'+k+'.ok'))}
 setRoute('recalc/12');assert.equal($('[data-calc="0"]').value,'2');check('B 至少缩 2 天');
 setRoute('math/65');check('赶工费');assert($('table'));click(q('math65','peek'));check('沿全部路径验算');assert($$('table').length>=2);grade('math65');check('自评已掌握');
 setRoute('math/66');check('内部收益率');click(q('math66','peek'));check('期末现金流');
 setRoute('case/10');assert.equal($$('textarea').length,3);click(q('case10_2','peek'));check('自查');
 setRoute('studio/10');check('替班');click(q('studio10','peek'));check('从今天'&&'基准');setRoute('studio/10/essay');check('校准仪');assert.equal($('textarea').maxLength,6000);change($('textarea'),'a'.repeat(2211));click(q('essay10','peek'));check('示范正文');check('交卷自查');check('2211 / 6000');
 setRoute('past/1');check('第一批');click(q('past1','choose','[data-i="1"]'));check('回答正确');setRoute('past/112');check('QA');click(q('past112','peek'));assert($('.feedback'));
 setRoute('papers');assert.equal($$('.card.book').length,0);setRoute('paper/1/subject');assert.equal($$('.dayGrid>a').length,75);
 setRoute('mock/1');click(q('mock1','choose','[data-i="1"]'));check('回答正确');setRoute('paper/1');check('本组已答 1 / 75');
 setRoute('mock/76');check('问题 1');click(q('mock76','peek'));check('弱网');
 setRoute('mock/79');check('本人实际');click(q('mock79','peek'));check('构思示例');
 setRoute('passage/10');assert.equal($$('.choice').length,12);click(q('passage10_0','choose','[data-i="1"]'));check('回答正确');check('connect');assert.equal($$('.feedback').length,1);
 setRoute('word/172');assert(!app.textContent.includes('紧前关系绘图法'));click(q('word172','peek'));check('紧前关系绘图法');grade('word172');check('自评已掌握');assert($('a[href="#word/329"]'));
 setRoute('word/329');click(q('word329','peek'));check('产品数据管理');
 for(const [s,title,sel]of [['教材 332 页','赶工表','#page/348'],['PDF 347','教材第 332 页','#page/348'],['1','第 1 页','#page/1'],['730','第 730 页','#page/788'],['10.7.2','制订进度计划','#unit/10.7.2'],['PDM','紧前关系绘图法','#word/329'],['第 3 卷 第 5 题','卷 3','#mock/163'],['图 10-14','关键路径法',null],['T113','制订进度计划','#scope/10.7'],['考纲 10.7','制订进度计划','#scope/10.7'],['J65','赶工费','#math/65'],['2022','2022','#past/112'],['PDF 746','找不到',null],['350','第 350 页',null],['/','本地搜索',null],['<script>','<script>',null],['toString','toString',null]]){
   search(s);check(title);if(sel)assert($('main a[href="'+sel+'"]'),s+' '+sel)
 }
 setRoute('shelf');check('3,573');assert.equal($$('.book').length,14);
 assert.equal(!!$('a[href^="讲义/"]'),fmt.endsWith('index.html'));
 click('[data-op=print]');assert.equal(printed(),1);
 setRoute('saved/wrong');check('T113');click('[data-op=log]');click('[data-op=export]');assert.equal(downloaded.length,2);
 const obj=get('memory'),copy=w.JSON.parse(JSON.stringify(obj));assert.equal(evaluate('Object.keys(restore(memory).records).length'),Object.keys(obj.records).length);
 for(const str of ['({file:"bad"})','Object.assign(fresh(),{drafts:{bad:{ts:0,txt:""}}})','Object.assign(fresh(),{drafts:{essay10:{ts:0,txt:"b".repeat(6001)}}})','Object.assign(fresh(),{records:{u25:{ts:0,pick:50,had:true,ok:true,times:1}}})','Object.assign(fresh(),{saved:{"__value__":{ts:0,title:"",on:false}}})'])assert.throws(()=>evaluate('restore('+str+')'));
 evaluate('pending=restore(memory);memory=fresh()');click('button[data-op=confirm]');assert.equal(evaluate('Object.keys(memory.records).length'),Object.keys(obj.records).length);assert.equal(get('memory').drafts.essay10.txt.length,2211);
 assert.equal(errs.length,0);
 console.log('PASS',fmt,isFile?'storage denied':'persistence','clicks, dark, backup, draft, grading, history, search, sheets and cross-reference checks')
 }finally{dom.window.close()}
}
