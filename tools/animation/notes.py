"""Make the reading companion and indices from the same edit the web player and MP4 use."""
from webdata import *
from urllib.parse import quote
from html import escape
from pathlib import Path
from datetime import timedelta
import hashlib,zipfile
titles=read('source/blurbs.json')
groups={u['c']:u for u in allunits.values()}
allsec={s['id']:s for s in sc}
kinds={'story':'故事开场','lens':'换个场景','story2':'换个角度','desk':'练习拆解','atlas':'看图找线索','example':'案例推演','term':'考点拆解','point':'要点精讲','process':'过程演练','goal':'结果验证','test':'情境判断','check':'易错辨析'}
labsByCode=defaultdict(list)
for task in read('source/math-labs.json'):labsByCode[task['c']].append(task)
bytype=Counter()
def fmt(ms,full=False):
 t=round(ms/1000) if full else ms//1000
 return (f'{t//3600:d}:'if t>=3600 else '')+f'{t//60%60:02d}:{t%60:02d}'
def length(ms):
 t=(ms+500)//1000
 return (str(t//3600)+' 小时 ' if t>=3600 else '')+(str(t//60%60)+' 分 ' if t>=60 else '')+str(t%60)+' 秒'
def label(n):
 return (f'第 {n} 章' if n<=24 else f'补充课 {n-24}')+'　'+names[n]
def longname(u):
 h=u['h'];g=u.get('group')
 if u['type']=='exercise':return '章末练习 · '+h
 return (g+' · 'if g and g not in h and re.match('^(过程|管理|相关|输入|输出|工具与技术|角色|重要性|执行效果|基本概念|工作程序|管理原则|裁剪|目标|绩效要点)',h)else '')+h
def pg(u):
 p,q=u['p']
 if u['n']>24 or not p:return '大纲补充'
 return str(p)+('–'+str(q)if q and q>p else '')+' 页'
def line(t):
 if t is None:return ''
 if isinstance(t,list):return '　'.join(line(v)for v in t if v is not None)
 return str(t).strip().replace('<','&lt;').replace('>','&gt;').replace('|','&#124;').replace('\n',' ')
def ln(cap,t):return f'**{cap}**　'+line(t) if t else ''
def key(c):return 'u'+c.replace('.','-')
def page(c,prefix='讲义/'):
 return prefix+name(groups[c]['n'])+'.md#'+key(c)
def watch(c,at=None):
 return public+'#learn/'+c+('' if at is None else '/'+str(max(0,at))+'/go')
def vfile(n,ms=None,base='../'):
 return base+'视频/'+name(n)+'.mp4'+((''if ms is None else '#t=%.3f'%(ms/1000)))
def notes(n,base='../'):return base+'字幕/'+name(n)+'.srt'
def mdrows(a):return '\n'.join(x for x in a if x)
def mdbody(a):return '\n\n'.join(x.strip()for x in a if x and x.strip()).strip()+'\n'
def link(c,folder='讲义/'):
 u=groups[c];return '['+c+' '+line(u['h'])+']('+page(c,folder)+')'
def qna(q,*a,caption='核对答案'):
 a=[line(r)for r in a if r]
 if not a:return line(q)
 return line(q)+'\n\n<details><summary>'+caption+'</summary>\n\n'+'\n\n'.join(a)+'\n\n</details>'
def saveMD(fn,data):
 text=mdbody(data)
 for bad in ['</summary><summary>','undefined','[object Object]','None]','/scratch/','databasetemp']:
  assert bad not in text,(fn,bad)
 assert text.count('<details>')==text.count('</details>')
 fn.write_text(text)
def forunit(u,goalseen):
 n=u['n'];c=u['c'];les=companion(c);z=course[n];start=u['start'];frombook=u['type']=='book'
 pp=[p for p in z['steps']if p['c']==c];bytype.update(p['k']for p in pp)
 refs={p['ref']:p for p in pp if p['ref']}
 items=['<a id="'+key(c)+'"></a>','## '+c+'　'+line(longname(u))]
 ref='　·　'.join(['[看这一节]('+watch(c)+')','[本地视频 '+fmt(start)+']('+vfile(n,start)+')',length(u['b']-start),pg(u)])
 if les.get('scope'):
  k=les['scope'];s=allsec[k];ref+='　·　[考纲 '+k+' '+line(s['h'])+']('+public+'#outline/'+k+')'
 items+=[ref,'> '+line(u['key'])]
 if les.get('explain') and les['explain']!=u['key']:items+=[line(les['explain'])]
 if les.get('detail'):items+=[mdrows([str(i)+'. '+line(v) for i,v in enumerate(les['detail'],1)])]
 if les.get('attention')!=u['key']:items+=[ln('容易混淆',les.get('attention'))]
 if les.get('lens') and les['lens']!=les.get('explain') and not any(p['k']=='lens' for p in pp):
  items+=['### 补充例子',line(les['lens'])]
 for v in les.get('plus')or []:
  a=refs.get(v.get('id'));tag=('[动画 '+fmt(a['a']-start)+']('+watch(c,a['a']-start)+')')if a else '文字补充'
  items+=['### '+line(v['label'])+'　'+tag]
  items+=[mdrows([str(j)+'. '+ln(b,r) for j,(b,r) in enumerate(zip(v['notes'],v['rows']),1)])]
 if les.get('process'):
  v=les['process']
  items+=['### '+line(v['title'])+' · '+v['mode'],line(v['body'])]
  items+=[mdrows(['| 条目 | 合上教材先想一想 | 核对依据 |','| --- | --- | --- |']+['| '+line(t)+' | '+line(q)+' | '+line(a)+' |'for t,q,a in v['terms']])]
 if les.get('targets'):
  visible={p['m'][0]for p in pp if p['k']=='goal'}
  check=[]
  for idx,(title,goal,question,proof)in enumerate(les['targets']):
   tid=B[c]['targets'][idx][0]
   if tid in visible or not any(p['k']=='goal'and p['m'][0]==tid for p in z['steps']):
    if tid in goalseen:continue
    goalseen.add(tid);check+=[qna('**'+line(title)+'**　'+line(goal),question,proof,caption='展开检查方法与证据')]
  if check:items+=['### 用什么证明有效',*check]
 if les.get('extra'):
  early=[]
  for v in les['extra']:
   if isinstance(v,list)and len(v)>=2:early.append(qna(v[0],*v[1:],caption='展开思路'))
   else:early.append(line(v))
  items+=['### 多问一步',*early]
 if les.get('figures'):
  items+=['### 图表怎么读']
  for f in les['figures']:
   items+=['**'+line(f['h'])+'**　'+line(f['desc']),qna(f['q'],f['a'],f['mistake'],caption='核对读图方法与易错点')]
 if les.get('pages'):
  items+=['### 对照教材自查']
  for f in les['pages']:items+=[qna('第 '+str(f['p'])+' 页　'+line(f['q']),f['a'],f['extra'])]
 if les.get('ask') and les.get('answer'):
  items+=['### 闭卷复述',qna(les['ask'],les['answer'],caption='核对复述要点')]
 if les.get('test'):
  v=les['test'];items+=['### 情境判断',line(v['case']),qna(v['claim'],('成立。'if v['truth']else'不成立。')+line(v['clue']),v['proof'],caption='查看判断依据')]
  if v.get('variant'):items+=[qna('换个条件　'+line(v['variant']),v.get('answer'))]
 q,o,k,a,b=les['check']
 items+=['### 随堂自测',line(q),mdrows(['- '+chr(65+i)+'. '+line(s) for i,s in enumerate(o)])+qna('',chr(65+k)+'。'+line(a),b)]
 if les.get('works'):
  items+=['### 教材练习解析','题干按知识点改写。答案中的选项字母与纸质教材原题对应。']
  for v in les['works']:
   items+=['**'+line(v['title'])+'**　教材第 '+str(v['p'])+' 页',line(v['q']),ln('切入点',v['hint']),qna(v['how'],v['answer'],v['more'],caption='展开参考思路')]
 if labsByCode[c]:
  items+=['### 动手算',mdrows(['- ['+line(v['name'])+']('+public+'#lab/'+v['k']+')　·　[查看原题与变式](../动手算.md#lab-'+v['k'].replace('.','-')+')'for v in labsByCode[c]])]
 transcript=[]
 for p in pp:
  ms=p['a']-start
  caption=''.join(row[2]for row in p['q'])
  transcript+=['['+fmt(ms)+']('+watch(c,ms)+')　**'+kinds[p['k']]+' · '+line(p['h'])+'**',line(caption)]
 items+=['<details><summary>展开本节逐段字幕稿，点击时间重听</summary>\n\n'+mdbody(transcript)+'\n</details>']
 items+=['[回本章目录](#contents)　·　[回全书索引](../README.md)　·　[在高项专题继续练习]('+les['hub']+')','---']
 return items
def forchapter(n):
 z=course[n];units=z['units']
 head=['# '+label(n),'[全书索引](../README.md)　·　[动画课堂]('+watch(units[0]['c'])+')　·　[整章 MP4]('+vfile(n)+')　·　[中文字幕]('+notes(n)+')',
       titles[n-1],f"本章共 {len(units)} 节，{length(z['total'])}。目录中的时间从整章视频开头起算。每节末尾的逐段字幕稿从该节起算。",'<a id="contents"></a>','## 本章目录']
 table=['| 章节位置 | 讲义 | 对照页 | 在线听讲 |','| --- | --- | --- | --- |']
 for u in units:
  c=u['c']
  table+=['| ['+fmt(u['start'])+']('+vfile(n,u['start'])+') | ['+c+' '+line(longname(u))+'](#'+key(c)+') | '+pg(u)+' | ['+fmt(u['b']-u['start'],True)+']('+watch(c)+') |']
 head+=[mdrows(table)]
 goalseen=set()
 for u in units:head+=forunit(u,goalseen)
 if n<26:head+=['下一章　['+label(n+1)+']('+name(n+1)+'.md)']
 saveMD(OUT/'讲义'/(name(n)+'.md'),head)
 return len(goalseen)
def roadmap(final=False):
 day=0
 total=sum(z['total']for z in course.values());cues=sum(len(p['q'])for z in course.values()for p in z['steps'])
 arr=['# 趣味讲义 · 从入门到精通','**信息系统项目管理师**　[进入独立课堂]('+public+')　·　[动手算]('+public+'#lab)　·　[按大纲找课]('+public+'#outline)　·　[学习记录]('+public+'#my)　·　[回到备考资料站]('+L['public']+'major)',
 '一条“8”的消息传到仓库，到底是八点、八箱，还是八摄氏度？第一节从这个问题说起。接下来会用图书馆、公交车、冷链和校园改造等案例，把数据、技术、立项、项目管理和组织治理连起来。',
 f"按《信息系统项目管理师教程》第 4 版（清华大学出版社）组织了 **24 章、402 个教材知识单元、24 节章末练习**。另有职业道德规范和专业英语 2 门大纲补充课，共 3 个单元。**总计 429 个单元，{length(total)}，{cues:,} 条中文字幕**。",
 '## 从哪里开始',
 '- **第一次备考**　先看 [1.1.1 信息与比特]('+watch('1.1.1')+')，试着解释四个等概率选项有多少比特。离线可直接打开[第一节 MP4](先看两节/1.1.1-信息与比特.mp4)。\n- **集中练案例**　从[创建 WBS 的输出]('+watch('9.6.3')+')到[关键路径与资源优化]('+watch('10.7.2')+')，再做[挣值练习]('+watch('11.7')+')。离线可直接打开[关键路径 MP4](先看两节/10.7.2-关键路径与资源优化.mp4)。\n- **准备绩效域论文**　从[干系人绩效域]('+watch('18.1.1')+')的参与证据入手，用[校园公交综合练习]('+watch('18.9')+')检验推理。把个人经历中的数据和证据换进去。\n- **查漏补缺**　[考纲与课程映射](考纲与课程映射.md)列出 271 个对照条目。[过程与术语速查](过程与术语速查.md)可按 49 个管理过程定位输入、工具与技术、输出。纸书旁也可以直接查[页码索引](页码索引.md)。',
 '## 视频旁边的推演题',
 '在[动手算]('+public+'#lab)里选一道题，或在相关视频下切到“动手算”。35 道题都能拖动滑块、恢复原题、回看讲解。纸上复习可用[推演题与解析](动手算.md)。讲义另收录 339 项图表读法、238 道教材练习解析和覆盖 730 个教材印刷页的 788 道自查题。',
 '## 在线与离线',
 '[全书讲义与字幕](全书讲义与字幕.zip)可单独下载。网页用同一条时间轴驱动普通话合成配音、扁平 MG 动画和中文字幕。按 / 搜考点或逐句字幕。进入单元后按空格暂停，按 J 或 L 回退或前进 10 秒，按 C 切换字幕，按 F 全屏。点字幕或笔记中的时间会跳回那一处。播放记录、笔记和答题进度保存在本浏览器，换机前请在“学习记录”里导出。',
 '[离线课堂 ZIP](离线课堂.zip) 解压后，保留全部目录，用桌面浏览器打开 index.html。离线包内含课堂程序、动画、讲义、自测和配音。外部专题链接仍需要联网。下表的 MP4 与 SRT 独立提供，MP4 已内嵌中文字幕。需要复制字幕或自行排版时再使用 SRT，避免重复显示。',
 '## 逐章目录']
 tab=['| 教材章节 | 单元 | 时长 | 在线 | 离线 | 笔记与字幕 |','| --- | ---: | ---: | --- | --- | --- |']
 for n,z in course.items():
  first=z['units'][0]['c']
  tab+=['| '+label(n)+' | '+str(len(z['units']))+' | '+fmt(z['total'],True)+' | [开讲]('+watch(first)+') | [MP4]('+vfile(n,base='')+') | [讲义](讲义/'+name(n)+'.md) · [SRT]('+notes(n,'')+') |']
 arr+=[mdrows(tab),'## 范围与使用说明',
 '课程依据[第 4 版教材目录](../README.md#教材目录)与[2023 版考试大纲](../考试大纲.md)逐节编写，覆盖核心概念、管理过程、绩效域与例题思路。视频是备考解说，原文、图表细节与勘误请对照[配套教材](../信息系统项目管理师第四版.pdf)和出版机构公告。补充课与自编案例用于练习，法律法规部分以教材口径讲题，实际应用请另核对现行规定。',
 '讲义同时收录图表读法、逐页自查、情境变式和课后题解析。所有教学单元均有有声动画和字幕。少量独立补充录音未能取得，个别补充片段因音色不一致未采用，对应内容可在同节讲义查阅。部分听到的例子经过剪辑，逐段字幕稿与成片对应。合成音可能有个别读音或衔接痕迹，术语和算式可用字幕、讲义交叉核对。',
 '需要按条目检查范围时可查看[课程内容核对表](课程内容核对表.md)。']
 saveMD(OUT/'README.md',arr)
def outlineMD():
 vals=['# 2023 版考试大纲与动画课对照','[返回全书索引](README.md)　·　[完整大纲](../考试大纲.md)　·　[在线筛选]('+public+'#outline)',
 '依照备考站整理的 271 个大纲条目定位教学单元。编号按大纲排列，教材编号在右侧。点击考点打开在线对照，点击小节进入讲义。案例、论文可结合相应主题串联练习。']
 for n in range(1,27):
  items=[s for s in sc if s['n']==n]
  if not items:continue
  rows=['| 大纲条目 | 教材与补充课 |','| --- | --- |']
  for s in items:
   rows+=['| ['+s['id']+' '+line(s['h'])+']('+public+'#outline/'+s['id']+') | '+' · '.join(link(c)for c in s['codes'])+' |']
  vals+=['## '+label(n),mdrows(rows)]
 saveMD(OUT/'考纲与课程映射.md',vals)
def pagesMD():
 rows=['# 第 4 版教材页码速查','[返回全书索引](README.md)　·　[打开配套教材](../信息系统项目管理师第四版.pdf)',
 '以印刷页计，共 788 条。索引采用这页主要内容所在的小节。如果一页有多个标题，请从相邻条目继续找。']
 bookrows=sorted(L['physical'],key=lambda x:int(x[0]))
 st=0;tab=[]
 for p,c,h,q,a,x,*_ in bookrows:
  n=groups[c]['n']
  if n!=st:
   if tab:rows.append(mdrows(tab))
   st=n;rows+=['## '+label(n)];tab=['| 页码 | 讲义 | 先问自己 | 对应单元 |','| ---: | --- | --- | --- |']
  tab+=['| '+str(p)+' | '+link(c)+' | '+line(q)+' | [看课]('+watch(c)+') |']
 if tab:rows.append(mdrows(tab))
 saveMD(OUT/'页码索引.md',rows)
def procMD():
 rows=['# 十大管理 · 49 个过程与术语速查','[返回全书索引](README.md)　·　[管理过程总表](../49个过程总表.md)',
 '按过程分组，先盖住术语，依次回答三个问题。开始工作要拿到什么？采用哪种方法？留下的成果给谁用？一共 147 组、667 个条目。同一术语出现在多个过程时分开列出，方便对照含义。']
 count=0;num=0
 for n in range(8,18):
  rows+=['## '+label(n)]
  prior=None
  for c in chapter(n):
   if c not in byTerm:continue
   k=companion(c)['process'];pid=k['id'];mode=k['mode']
   if prior!=pid:rows+=['### '+line(pid)+'　'+line(k['title'])];num+=1;prior=pid
   terms=k['terms'];count+=len(terms)
   rows+=['['+c+' '+mode+']('+page(c)+')　·　[视频]('+watch(c)+')　·　'+str(len(terms))+' 项',
          '、'.join(line(t)for t,q,a in terms)]
 assert count==667 and num==49,(count,num)
 saveMD(OUT/'过程与术语速查.md',rows)
def auditMD():
 vals=['# 课程内容核对表','[全书索引](README.md)　·　[考纲映射](考纲与课程映射.md)',
 '按本节时间轴核对普通话配音、中文字幕和讲义。图表、习题和过程条目为讲义收录数量，同一主题也可能在动画中讲解。各小节按主要内容归类，页码可能交叉。']
 total=Counter();unplayed=[];echo=[];missing=[];emph=[];nop=[]
 for n,z in course.items():
  tab=['| 小节与在线课程 | 讲义 | 视频时长 | 配音段落 | 字幕 | 图表 | 练习解析 | 过程条目 |','| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |']
  for u in z['units']:
   c=u['c'];e=companion(c);seg=[p for p in z['steps']if p['c']==c]
   assert seg and any(p['k']=='story'for p in seg)
   assert all(p['q'] for p in seg)
   count=[u['b']-u['start'],len(seg),sum(len(p['q'])for p in seg),len(e['figures']),len(e['works']),len((e.get('process')or{}).get('terms',[]))]
   total.update(dict(enumerate(count)))
   tab+=['| ['+c+' '+line(u['h'])+']('+watch(c)+') | [阅读]('+page(c)+') | '+fmt(count[0],True)+' | '+' | '.join(str(x)for x in count[1:])+' |']
   for x in e.get('plus')or []:
    if not any(p['ref']==x['id']for p in seg):unplayed.append((c,x['label']))
   if any('echo'in p for p in seg):echo.append(c)
   if e.get('lens')and not any(p['k']=='lens'for p in seg):missing.append(c)
   if not any(p['k']=='check'for p in seg):nop.append(c)
  vals+=['## '+label(n),mdrows(tab)]
 vals[3:3]=['全书 '+str(len(groups))+' 个单元，共 '+str(total[1])+' 段解说、'+str(total[2])+' 条同步字幕。全书共有 '+str(total[3])+' 项图表自查、'+str(total[4])+' 道教材练习解析、'+str(total[5])+' 个过程条目。各章总时长包括转场间隔。',
 '## 文字补充与合并讲授',
 '以下内容可从讲义里查到。未制成独立片段的内容仍有本节主讲视频。']
 notes0=[]
 if unplayed:notes0+=['- 文字案例　'+'、'.join(link(c)+'（'+line(h)+'）'for c,h in unplayed)]
 if missing:notes0+=['- 补充场景以文字为主　'+'、'.join(link(c)for c in missing)]
 if echo:notes0+=['- 过程条目配合本节情境讲解展示　'+'、'.join(link(c)for c in echo)]
 if nop:notes0+=['- 随堂自测用文字作答　'+'、'.join(link(c)for c in nop)]
 vals[6:6]=[mdrows(notes0)]
 print('total',total,'plus omitted',unplayed,'echo',echo,'example text',missing,'check text',nop)
 saveMD(OUT/'课程内容核对表.md',vals)
def labMD():
 labs=read('source/math-labs.json')
 def one(row):
  c=row['c']; k=row['k']; u=groups[c]
  z=course[u['n']]
  p=next(p for p in z['steps']if p['c']==c and (p['ref']==row['ref']if row['ref']!='story'else p['k']=='story'))
  pos=p['a']-u['start']if row['ref']!='story'else 0
  yield '<a id="lab-'+k.replace('.','-')+'"></a>'
  yield '### '+c+'　'+line(row['name'])
  yield '[动手调参数]('+public+'#lab/'+k+')　·　[回看解说 '+fmt(pos)+']('+watch(c,pos)+')　·　[读讲义]('+page(c)+')'
  yield line(row['statement'])
  yield mdrows(['- '+line(field[0])+'　'+str(field[1])+str(field[4])for field in row['fields']])
  yield qna('写出列式，再看参考计算。',row['sol'][0],*row['sol'][1],caption='核对原题的计算过程')
  yield qna('**再试一次**　'+line(row['task']),row['why'],caption='核对变式')
  yield '[回到本页目录](#lab-list)'
 assert len(labs)==35
 items=['# 动手算 · 35 道推演题','[全书索引](README.md)　·　[打开互动课堂]('+public+'#lab)',
  '从字幕里的数字出发，先列式，再回到网页滑动参数。案例为教学示例，部分加设了条件或比较方案。计算使用未舍入的中间值，显示到小数点后三位以内。','<a id="lab-list"></a>','## 推演题目录']
 ix=['| 教材小节 | 推演 | 参考章节 |','| --- | --- | --- |']
 for row in labs:
  ix.append('| '+row['c']+' | ['+line(row['name'])+'](#lab-'+row['k'].replace('.','-')+') | '+line(names[groups[row['c']]['n']])+' |')
 items.append(mdrows(ix));n=0
 for row in labs:
  i=groups[row['c']]['n']
  if i!=n:n=i;items.append('## '+label(n))
  items.extend(one(row))
 saveMD(OUT/'动手算.md',items)
def make(final=False):
 if final:
  for n in range(1,27):
   assert bookpath(n).parent.name=='final',n
   for f in [OUT/notes(n,''),OUT/vfile(n,base='')]:assert f.is_file()and f.stat().st_size>2000,f
 count=sum(forchapter(n)for n in range(1,27))
 print('shown goals',count,'segment types',bytype)
 roadmap(final);outlineMD();pagesMD();procMD();auditMD();labMD()
 print('notes',sum(f.stat().st_size for f in OUT.rglob('*.md')))
if __name__=='__main__':make('release'in sys.argv)

