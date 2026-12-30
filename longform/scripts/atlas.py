"""Offline study guide. Every click uses a frame or subtitle cue from a locked Remotion edit."""
import csv,html,re
from collections import Counter
from produce import *
from compose import tc

BOOK=Path('../信息系统项目管理师')
COURSE=BOOK/'趣味讲义-从入门到精通'
DA=Path('work/plans')
def ms(p,fr):return round(1000*fr/p['fps'])
def stamp_at(p,fr):return tc(ms(p,fr)).replace(',','.')
def pc(code):return f'{code:02d}'
def extract(raw,pattern):return re.search(pattern,raw,re.M)[1].strip()
def read_book(name):return (BOOK/(name+'.md')).read_text()
def write_tsv(name,head,data):
    """Use BOM for older Windows Excel. Prevent any title becoming a spreadsheet formula."""
    def safe(value):
        txt=str(value).replace('\r',' ').replace('\n',' ').replace('\t',' ')
        return "'"+txt if txt.lstrip().startswith(('=','+','-','@')) else txt
    def output(f):
        w=csv.writer(f,delimiter='\t')
        w.writerow(head.split('/'))
        for row in data:
            assert len(row)==len(head.split('/')),(name,row)
            w.writerow([safe(v) for v in row])
    with (META/(name+'.tsv')).open('w',encoding='utf-8-sig',newline='') as f:output(f)

def read_sources():
    toc=read_book('README').split('## 教材目录')[-1]
    heads={k:[v,int(n)] for k,v,n in re.findall(r'^ *- [*]{0,2}(\d+\.\d+(?:\.\d+)?) (.+?)(?:\*\*)?（第 (\d+) 页）',toc,re.M)}
    leaves={k:v for k,v in heads.items() if k+'.1'not in heads}
    assert len(heads)==542 and len(leaves)==426
    titles=[(int(k),v.strip()) for k,v in re.findall(r'^### 第(\d+)章 (.+)',toc,re.M)]
    assert len(titles)==24
    outline=[]
    for row in (COURSE/'考纲与课程映射.md').read_text().splitlines():
        if '#outline/' not in row:continue
        title=extract(row,r'\[([^\]]+)\]\([^\)]+?#outline/')
        codes=[s.replace('-','.')for s in re.findall(r'#u([\d-]+)',row)]
        assert codes and len(set(codes))==len(codes)
        outline.append([title,codes])
    assert len(outline)==271 and sum(len(x[1]) for x in outline)==405
    page=[]
    for row in (COURSE/'页码索引.md').read_text().splitlines():
        if '#u'not in row:continue
        _,n,_,question,_,_=row.split('|')
        code=extract(row,r'#u([\d-]+)').replace('-','.')
        page.append([int(n),code,question.strip()])
    assert len(page)==788 and {row[0] for row in page}==set(range(1,731))
    questions=[]
    for r in read_book('高项专题/五年变式回看').splitlines():
        if r.startswith('## '):year=int(extract(r,r'^## (\d+) 年'))
        if '/pmy' not in r:continue
        _,period,q,links,_,src,_=r.split('|')
        num=int(extract(q,r'/pmy(\d+)/'))+1
        assert len(questions)==num-1
        subject=extract(q,r'\[([^\]]+)\]')
        codes=re.findall(r'\[([\d.]+)\]',links)
        batch,section=map(str.strip,period.split('·'))
        assert codes and batch and section
        questions.append([year,batch,section,subject,codes,extract(src,r'\[([^\]]+)\]')])
    assert len(questions)==112 and Counter(q[2] for q in questions)=={'综合知识':41,'案例分析':58,'论文':13}
    groups=[]
    tips=read_book('高频清单')
    picks=j('content/picks.json')
    for num,title,txt in re.findall(r'^### (\d\d) ([^\n]+)\n(.*?)(?=^### \d\d |\Z)',tips,re.M|re.S):
        ids=[]
        for y,theme,idx in re.findall(r'\[(\d+) (.+?)\]\(近五年考点.md#考点-(\d+)\)',txt):
            k=int(idx)-1
            assert questions[k][0]==int(y) and questions[k][2:4]==['案例分析',theme]
            ids.append(k)
        assert len(groups)==int(num)-1 and len(ids)==int(extract(txt,r'(\d+) 条'))
        groups.append([title,extract(txt,r'\*\*默写要点\*\*\s+(.+)'),extract(txt,r'\*\*常见失分\*\*\s+(.+)'),ids,picks[int(num)-1]])
    assert len(groups)==len(picks)==13 and len({n for g in groups for n in g[3]})==58
    processes=[]
    blocks=re.split(r'^### (\d\d) (.+?) · (.+?)\n',read_book('49个过程总表'),flags=re.M)
    for offset in range(1,len(blocks),4):
        idx,h,group,txt=blocks[offset:offset+4]
        code=extract(txt,r'第 (\d+\.\d+) 节')
        tools=[]
        for typ,n,entries in re.findall(r'^- (输入|工具与技术|输出)（(\d+)）\s+(.+)',txt,re.M):
            items=entries.split(' / ')
            assert len(items)==int(n)
            tools.append('、'.join(items))
        assert len(tools)==3 and len(processes)==int(idx)-1
        tip=extract(txt,r'\*\*辨析\*\*\s+(.+)') if '**辨析**' in txt else ''
        example=extract(txt,r'\*\*应用\*\*\s+(.+)')
        processes.append([code,h,group,tools,tip,example])
    assert len(processes)==49 and Counter(t[2] for t in processes)=={
       '启动过程组':2,'规划过程组':24,'执行过程组':10,'监控过程组':12,'收尾过程组':1}
    return dict(titles=titles,toc=leaves,pages=page,outline=outline,exams=questions,high=groups,proc=processes)

def more_exercises(c):
    """Build self-contained prompts from the parts actually shown on screen."""
    k=c['k']
    m=c.get('m')
    if k=='goal' and m[2]==0:
        def value(label,unit,v):
            return label+('第'+str(v)+'天' if unit=='第几天' else str(v)+unit)
        def line(s):return s.rstrip('。')+'。'
        given='，'.join(value(*card)for card in m[5])
        q=line(given)+line(c['exercise']['given'])+'\n约定是'+line(m[7])+'\n'+c['exercise']['ask']
        ans='　'.join(label+' '+v for label,v in m[6])
        why='\n'.join([*m[11],line(m[10])+line(m[9])])
        return [m[0]+' · '+m[3],q,[], -1,ans,why]
    if k=='process' and m[0]=='case':
        return [m[2]+' · '+m[3],m[4],[], -1,m[5],m[8]]
    if k=='desk':
        # The shot title and the blue label together provide the reasoning.
        # The print-edition answer m[2] refers to a separate item.
        ans=c['h'].rstrip('。')+'。'+m[1].rstrip('。')+'。'
        # Each card can be seen alone in a random practice session.
        context={
            '图 10-25 中':'从同一个时点出发，零时滞，两条支路全部完成后 J 才能启动。',
            '已找到关键线路':'路径 A、B、C、D、G、J、M、N 上的工期依次为 2、4、10、4、5、8、5、6 天。',
            '工期 44 天':'最长线经过 J 与 N，压缩每一天分别要 100 元和 120 元。',
            '再压 G 或 M':'目标是把 44 天缩到 38 天。J 压 2 天，N 压 3 天，花了 560 元，工期还要 39 天。G 和 M 每压一天都要 150 元。'
        }
        lead=next((v+'\n'for s,v in context.items()if m[0].startswith(s)),'')
        return ['情境简答',lead+m[0],[], -1,ans,''.join(a[-1]for a in c['q'])]

def build_atlas():
    import fieldwork
    practice=fieldwork.parse()
    additions=dict(fieldwork.rows('conditions.txt'))
    answers=dict(fieldwork.rows('answers.txt'))
    assert len(answers)==83
    silent=[];walk=[]
    sourcefile=DA/'sources.json'
    if BOOK.exists():
        sources=read_sources()
        sourcefile.write_text(json.dumps(sources,ensure_ascii=False,separators=(',',':'))+'\n')
    else:
        sources=j(sourcefile)
        sources['titles']=[tuple(p)for p in sources['titles']]
        picks=j('content/picks.json')
        assert len(picks)==len(sources['high'])
        for group,selection in zip(sources['high'],picks):
            group[4]=selection
    tracks=[j(DA/'Promo.json')]+[j(DA/(e['id']+'.json'))for e in j(DA/'catalog.json')]
    assert [(p['n'],p['title'])for p in tracks[1:]]==sources['titles']
    assert [p['n'] for p in tracks]==list(range(25))
    ref={};film=[];chapters=[];captions=[];tasks=[];anchors=[];steps=[];bookmarks=[]
    cuts_count=Counter();more=[]
    labels=dict(main='教材',bonus='大纲补充',deep='难点推演',review='三问快测',field='考点加练')
    for n,p in enumerate(tracks):
        fid=p['id']
        cues=j(DA/(fid+'.markers.json'))
        subs=j(DA/(fid+'.captions.json'))
        name=titlepath(p).relative_to(D).as_posix()
        t=lambda frm:stamp_at(p,frm)
        assert len(cues)==p['markerCount'] and len(subs)==p['captionCount']
        bookmarks += [[pc(n),title, t(frame),name] for frame,title in cues]
        if n:
            assert [u['fromFrame']for u in p['units']]==[frame for frame,_ in cues[1:-1]]
            assert [u['title']for u in p['units']]==[t for _,t in cues[1:-1]]
            ep=p['edition'];story,hook,reply=ep['story'],ep['hook'],ep['answer']
        else:
            story='找回那一分'
            hook='明天考场上丢的那一分，今天自己跑回来了。'
            reply='把一个错因，换一道题验证。'
        film.append(dict(n=n,file=name,title=p['title'],story=story,hook=hook,answer=reply,duration=ms(p,p['frames']),
                         cues=[[ms(p,frame),title]for frame,title in cues],sub='字幕/'+ident(p)+'.srt'))
        captions.append([[line['startMs'],line['text']]for line in subs])
        chapters.append([pc(n),p['title'],story,hook,reply,t(p['frames']),name,len(cues),len(subs)])
        for i,u in enumerate(p['units']):
            code=u['c'];tag=u['stage'];key=u['key'];page=u['p']
            label='章末练习' if u.get('type')=='exercise' else labels[tag]
            assert u['end']==cues[i+2][0] and u['end']>u['fromFrame']
            h=u['title'].split(' · ',1)[-1]
            if tag in ('main','bonus'):
                assert code not in ref
                if tag=='main':
                    assert page[0]==sources['toc'][code][1],(code,page)
                ref[code]=[n,i+1]
            group=u.get('group','')
            anchors.append([pc(n),p['title'],label,code,h,t(u['fromFrame']),t(u['end']),page[0] or '',page[1] or '',key,name])
            film[n].setdefault('units',[]).append([code,h,group,label,page[0],page[1],key,u.get('t','')])
        row=[]
        for i,c in enumerate(p['cuts']):
            k=c['k'];cuts_count[k]+=1
            ts=ms(p,c['fromFrame']);si=c.get('unit',-1)+1
            code=c['c']
            row.append([ts,c['h'],k,code,si])
            if k=='field':
                e=practice[n]
                j0=c['index'];b=e['beats'][j0]
                assert b['c']==code and b['title']==c['h']
                info=b['setup']
                if info[-1] not in '。？':info+='。'
                prompt_id=str(n)+'.'+str(j0+1)
                given=additions.pop(prompt_id,'')
                answer=answers.pop(prompt_id)
                ask=info+given+'\n'+b['captions'][0]
                explanation=''.join(b['lines'])
                silent.append([n,ts,code,k,b['title'],ask,[],-1,answer,explanation])
                relate=[]
                for ex in e['exams']:
                    year,half,genre,theme,codes,source=sources['exams'][ex-1]
                    assert n in {int(leaf.split('.')[0])for leaf in codes}
                    if code in codes:relate.append(str(year)+half+' '+genre+' · '+theme)
                walk.append([pc(n),e['title'],j0+1,t(c['fromFrame']),code,b['title'],info+given,
                    b['captions'][0],answer,b['result'],explanation,'  /  '.join(relate),name])
                continue
            extra=more_exercises(c)
            if extra:more.append([n,ts,code,k,*extra])
            if k not in ('review','check','test'):continue
            spoken=''.join(a[-1]for a in c['q'])
            if k=='review':
                _,title,q,ans,_=c['review'];choices=[];correct=-1
            elif k=='check':
                q,choices,correct=c['m']
                assert len(choices)==3 and 0<=correct<len(choices)
                ans=choices[correct];title='随堂选择'
            else:
                case,claim,ok,reason,_=c['m']
                title='情境判断';q=case+'\n'+claim
                choices=['成立','不成立'];correct=0 if ok else 1
                ans=reason
            tasks.append([n,ts,code,k,title,q,choices,correct,ans,spoken])
        steps.append(row)
    assert len(tasks)==760 and len(ref)==429
    # Never remap a learner's existing progress when adding exercises.
    tasks.extend(more)
    assert len(tasks)==1082 and {r[2]for r in tasks}==set(ref)
    assert len(silent)==len(walk)==83 and not additions and not answers
    tasks.extend(silent)
    assert Counter(r[3]for r in more)==dict(process=49,goal=39,desk=234)
    assert len({r[5]for r in tasks})==len(tasks)
    assert len(anchors)==510 and len(bookmarks)==576
    assert len(steps[0])==34 and sum(len(r)for r in steps[1:])==3245
    assert len(set(sources['toc']))==426
    assert set(sources['toc'])=={code for page,code,_ in sources['pages']}
    assert set(sources['toc'])|{'25','26.1','26.2'}==set(ref)
    assert {c for _,a in sources['outline']for c in a}=={code for code in ref if sources['toc'].get(code,[''])[0]!='本章练习'}
    assert all(row[2]in ref and ref[row[2]][0]==row[0] for row in tasks)
    def link(code):
        n,b=ref[code];cue=film[n]['cues'][b]
        return [pc(n),code,film[n]['units'][b-1][1],tc(cue[0]).replace(',','.'),film[n]['file']]
    write_tsv('01-全片目录','章号/片名/故事/开场问题/回顾/时长/文件/书签数/字幕数',chapters)
    write_tsv('02-片内书签','章号/名称/起点/文件',bookmarks)
    write_tsv('03-教材小节','章号/片名/类型/编号/讲解/起点/终点/印刷起页/印刷止页/检验要点/文件',anchors)
    write_tsv('04-页码查课','印刷页/电子页/页内自问/章号/编号/对应小节/起点/文件',
        ([page,page+15,q,*link(c)]for page,c,q in sources['pages']))
    write_tsv('05-考纲对照','考纲条目/章号/编号/对应小节/起点/文件',
        ([h,*link(code)] for h,codes in sources['outline']for code in codes))
    write_tsv('06-历年考点','样本/年/批次/科目/主题/资料性质/章号/编号/关联小节/起点/文件',
        ([f'{i+1:03}',y,b,kind,h,src,*link(c)]for i,(y,b,kind,h,codes,src)in enumerate(sources['exams']) for c in codes))
    focus=[]
    # Build these lookups independently of the video compositor to allow a
    # cross-check between the table of contents and the actual timed badges.
    highlights=[line.split('|')for line in Path('content/handbook.txt').read_text().splitlines()
                if line and not line.startswith('#')]
    assert len(highlights)==72
    for serial,(code,topic,detail) in enumerate(highlights):
        n,idx=ref[code]
        assert n==serial//3+1
        start=film[n]['cues'][idx][0]
        shot=next(i for i,row in enumerate(steps[n])if row[0]==start and row[3]==code and row[4]==idx)
        film[n].setdefault('flags',{})[str(shot)]=dict(key=serial%3+1)
        film[n].setdefault('highlights',[]).append([topic,detail])
    for i,(topic,main,pit,qs,picks)in enumerate(sources['high']):
        for n,shot in picks:
            ts,h,k,c,idx=steps[n][shot]
            assert k in ('point','example','atlas','story')and ref[c][0]==n
            film[n]['flags'].setdefault(str(shot),{})['topic']=i+1
            focus.append([pc(i+1),topic,main,pit,len(qs),pc(n),c,h,tc(ts).replace(',','.'),film[n]['file']])
    write_tsv('07-高频主题','序号/主题/默写要点/易错处/相关案例样本数/章号/小节/精选片段/起点/文件',focus)
    itto=[]
    for i,(code,h,group,items,tip,example)in enumerate(sources['proc']):
        scenes=steps[int(code.split('.')[0])]
        assert sum(s[2]=='process'and s[3].rsplit('.',1)[0]==code for s in scenes)==3
        for k,typ in enumerate(['输入','工具与技术','输出']):
            c=code+'.'+str(k+1);n,idx=ref[c]
            # All 147 lists are on screen. Three lists accompany a longer scene.
            cards=[s.get('term',s.get('echo')) for s in tracks[n]['cuts']
                   if s['c']==c and (s.get('term') or s.get('echo'))]
            assert len(cards)==1 and cards[0][1]==k
            assert cards[0][0].replace('制订','制定')==h
            assert '、'.join(cards[0][2]).replace('／','、')==items[k]
            itto.append([pc(i+1),group,h,typ,items[k],example,*link(c)])
    write_tsv('08-管理过程','序号/过程组/过程/类别/一级条目/应用/章号/编号/小节/起点/文件',itto)
    write_tsv('09-三问快测','章号/考点/问题/快测起点/小节/回看起点/文件',
       ([pc(n),title,q,tc(ts).replace(',','.'),code,*link(code)[3:]]for n,ts,code,k,title,q,*_ in tasks if k=='review'))
    write_tsv('10-讲解与推演','章号/小节/片段/起点/文件',
       ([pc(n),code,h,tc(ts).replace(',','.'),film[n]['file']]for n,b in enumerate(steps)if n for ts,h,k,code,_ in b
        if k in ('point','atlas','example','process','goal')))
    write_tsv('11-每章重点','章号/章名/标记/辨析主题/回看提示/手册页/编号/对应小节/起点/文件',
       ([pc(n),film[n]['title'],'重点 '+str(i%3+1),topic,detail,n+2,*link(code)[1:]]
        for i,(code,topic,detail)in enumerate(highlights)for n in [ref[code][0]]))
    overview=[]
    for n,m in enumerate(film[1:],1):
        from_book=[u for u in tracks[n]['units'] if u['stage']=='main']
        core={u['c']for u in from_book if u['type']=='book'}
        assert len(from_book)==len(core)+1 and from_book[-1]['type']=='exercise'
        sections={code for _,codes in sources['outline']for code in codes if code in core}
        assert core==sections
        years=[year for year,_,_,_,codes,_ in sources['exams'] if any(c in core for c in codes)]
        count=Counter(row[3] for row in tasks if row[0]==n)
        clips=sum('topic'in row for row in m['flags'].values())
        overview.append([pc(n),m['title'],tc(m['duration']).replace(',','.'),len(core),1,len(sections),
            len(years),len(m['highlights']),clips,sum(count.values()),*(count[k] for k in ('check','test','desk','process','goal','field','review')),
            len(m['cues']),len(captions[n]),m['file']])
    assert sum(row[3]for row in overview)==402 and sum(row[8]for row in overview)==51
    write_tsv('12-逐章核对','章号/章名/时长/教材知识小节/章末练习单元/有考纲映射的知识小节/关联历年记录/辨析主题/案例高频片段/自测合计/选择/判断/简答/过程案例/绩效域演算/考点加练/三问快测/片内书签/字幕/文件',overview)
    write_tsv('13-考点加练','章号/加练主题/步骤/起点/对应小节/题眼/情境与已知条件/先想一想/本问答案/结论/解题笔记/同小节历年考点参考/文件',walk)
    print('Books',len(sources['toc']),'Syllabus',len(sources['outline']),'High',len(focus),'ITTO',len(itto),
          'Markers',len(bookmarks),'Practice',len(tasks),'Subtitles',sum(map(len,captions)))
    export=dict(films=film,ref=ref,steps=steps,caps=captions,tasks=tasks,
                **{k:sources[k] for k in ('pages','outline','exams','high','proc')})
    file=Path('work/atlas.json')
    file.write_text(json.dumps(export,separators=(',',':'),ensure_ascii=False)+'\n')
    return export

if __name__=='__main__':build_atlas()
