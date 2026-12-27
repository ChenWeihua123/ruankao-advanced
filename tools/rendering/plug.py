from pathlib import Path
def patch(name,edits):
 p=Path('dist/'+name)
 s=p.read_text()
 for a,b in edits:
  assert a in s,(name,a)
  s=s.replace(a,b)
 p.write_text(s)
patch('index.html',[('<script src="model.js">','<script src="data/drills.js"></script>\n<script src="model.js">'),('<script src="ui.js">','<script src="mock.js"></script>\n<script src="ui.js">'),('<link rel="stylesheet" href="study.css">','<link rel="stylesheet" href="study.css">\n<link rel="stylesheet" href="mock.css">')])
patch('model.js',[('recent:[],stage:',"mock:null,history:[],recent:[],stage:"),('const reviewCards=',"""for(const q of drills){q.topic=findLesson(q.refId).name;q.title=q.topic+' · '+q.prompt.slice(0,22)+(q.prompt.length>22?'…':'')}
const reviewCards="""),('questions=[...trackCases,...trackArchive];','questions=[...trackCases,...trackArchive,...drills.filter(q=>q.track===k)];'),("['cases','mistakes','saved']","['cases','mistakes','saved','test']"),("(item.year?'exams':'cases')","(item.year?'exams':item.isDrill?'test':'cases')")])
patch('training.js',[("function provenance(q){","""function provenance(q){
 if(q.isDrill)return '<div class="origin">'+href('notes/'+q.refId,'回顾讲义 · '+esc(q.topic),'link')+'</div>';"""),("function contextQueue(q){","""function contextQueue(q){
 if(q.isDrill&&params[1]==='test')return questions.filter(x=>x.isDrill);"""),("a:q.year?trackArchive","a:q.isDrill?[q]:q.year?trackArchive"),(":tag(q.type)+tag('原创案例')",":q.isDrill?tag('原创单选'):tag(q.type)+tag('原创案例')"),("esc(q.title||q.topic)","esc(q.isDrill?q.topic:q.title||q.topic)")])
patch('personal.js',[('[...caseBank,...archive]','[...caseBank,...archive,...drills]'),("(q.year?'exams':'cases')","(q.year?'exams':q.isDrill?'test':'cases')"),("(q.year?q.year+' 年 ':'')+q.subject","(q.year?q.year+' 年 ':q.isDrill?'原创自测 · ':'')+q.subject"),('...own(archive),','...own(archive),...own(drills),'),("if(lessons.includes(data.last))","""if(data.mock)d.mock=importRound(data.mock,k,false,assert);
  if(data.history){assert(Array.isArray(data.history));d.history=data.history.slice(0,30).map(v=>importRound(v,k,true,assert))}
  if(lessons.includes(data.last))""")])
patch('learn.js',[("function bindView(){","function bindView(){if(section==='test')initMock();")])
patch('ui.js',[("['专项训练',['cases'","['专项训练',['test','clipboard-check','综合自测'],['cases'")])
