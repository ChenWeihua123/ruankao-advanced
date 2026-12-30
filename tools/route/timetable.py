"""《小约的项目课》半小时课表。和学习手册共用印刷样式、分镜、项目资料及链接校验。"""
import argparse
import json
from pathlib import Path
import subprocess
from io import BytesIO

from workbook import (TMP, ROOT, W, M, R, A, ink, blue, sky, mist, green, ice, gray, white,
                      doc, contents, checks, printed, web, qr_targets,
                      tasks, stages, films, Sheet, assemble, check, width, rows, data)

dest=ROOT/'web'/'route'/'timetable.pdf'
# 知识面较宽的阶段拆开印，按实际学习次序分页。
sections=[
    (1,1,8,'读者排队的原因找对了吗？'),
    (2,9,20,'这次投入值得吗？'),
    (3,21,28,'怎样把抱怨写成验收条件？'),
    (4,29,38,'工期一压缩，成本会怎样变？'),
    (5,39,52,'哪些事得在出问题前说好？'),
    (6,53,64,'从按下预约键到稳定提供服务'),
    (6,65,75,'三套系统怎样合在一起验收？'),
    (7,76,84,'从团队协作到干系人参与'),
    (7,85,92,'质量、风险和采购怎样跟进？'),
    (8,93,104,'发现偏差后，先做哪一步？'),
    (9,105,116,'哪些证据能证明试点有效？'),
    (10,117,124,'把个人经验留给下一支团队'),
    (10,125,133,'下一座城还该这样做吗？')
]
midpoints={
   64:('说给运维负责人听','到馆提醒延误时，你会先查哪三处记录？如果只看短信平台的发送成功率，会漏掉哪一段等待？'),
   84:('说给夜班馆员听','通知发到了所有群里，夜班还是照旧操作。接下来怎么判断是消息没被理解、大家有顾虑，还是排班不允许？'),
   124:('说给新同事听','一次跨馆故障已经解决。请写出下次可以直接复用的做法，再指出哪些经验还需要老师傅在现场演示。')
}
assert len(sections)==13 and all(a[2]+1==b[1]for a,b in zip(sections,sections[1:]))
def span(a,b):
    return str(a) if a==b else f'{a} - {b}'
def setup(raw):
    global sessions,summary,chapters,allowed
    sessions=raw['slots']
    summary=raw['summary']
    chapters=raw['units']
    assert [s['n']for s in sessions]==list(range(1,134))
    assert sorted(ch['n']for ch in chapters)==list(range(1,25))
    assert summary[1]==[133,3585]
    allowed={'focus/film/75','mastery','welcome','logbook/01','fieldwork','film/76'}
    for i in range(1,11):
        allowed.update({f'mastery/{i}',f'practice/{i}',f'tour/{i}'})
    for ch in chapters:
        allowed.add('chapter/'+str(ch['n']))
        allowed.add('focus/solve/'+str(ch['n'])+'/1')
    for s in sessions:
        allowed.add(s['first'][1])
        if s['last']:allowed.add(s['last'][1])
        assert s['minutes']<=30 and int(s['from'])<=int(s['to'])<=75
        assert s['stage']==films[int(s['from'])-1]['stage']==films[int(s['to'])-1]['stage']
def cover():
    p=Sheet()
    contents.append([1,'每次半小时',1])
    p.rect(0,0,W,246,'#DDF1FA')
    p.art('banner',0,185,W)
    p.rect(0,516,W,326,white)
    p.text(M,46,'知序    /    小约的项目课',11.3,blue,True)
    p.text(R,46,'信息系统项目管理师    /    第 4 版',11.3,blue,True,'right')
    p.text(M-2,113,'每次半小时',42,ink,True)
    p.text(M,151,'跟着一张预约单，从三馆排队走到项目交接',17,ink,True)
    p.text(M,180,'10 个阶段    /    75 集主线    /    133 次学习    /    24 章回顾',12,blue,True)
    p.text(M,560,'从哪里开始？',18,ink,True)
    p.para(M,590,'先看 2 分 39 秒导学，再扫码打开“全书精学”。展开“这次有多少时间？”，选 30 分钟，点“按计划开始”。',380,12,ink,False,20,2)
    p.text(M,636,'第一天先看读者为什么还要排队，学到第 02 集的“本集一问”。',11.65,gray,False,maxw=395)
    p.qr(R-91,539,91,'mastery')
    p.text(R-45.5,647,'全书精学',10,blue,True,'center')
    for i,(label,ref,target)in enumerate([('先看导学','welcome',0),('十个阶段','',2),('按章回顾','',16),('三馆项目档案','logbook/01',0)]):
        x=M+i*131
        p.rect(x,673,121,36,sky if i!=1 else blue,9)
        p.text(x+60.5,696,label,11.6,white if i==1 else blue,True,'center')
        if target:p.go(x,673,121,36,target)
        else:p.request(x,673,121,36,ref)
    p.para(M,740,'打印后每学完一行，在方框打勾。电子版可以点蓝字、勾选并另存。课堂链接和二维码需要联网及相应访问权限。PDF 的勾选与课堂进度分开保存。',A,10.5,gray,False,17.4,2)
    p.line(M,777,R,777)
    p.text(M,806,'姓名',10.5,gray,True)
    p.line(M+35,809,251,809)
    p.text(300,806,'开始日期',10.5,gray,True)
    p.line(365,809,R,809)
    p.finish(777)
def directory():
    p=Sheet('半小时课表','十个阶段，十份实作','点阶段名称翻到课表')
    p.heading('以下按从头开始、每次 30 分钟安排。时间不固定时，选好时长，展开课堂里的“剩余课表”。')
    p.rect(M,137,A,74,sky,10)
    for i,((n,mins),m) in enumerate(zip(summary,[15,30,45,60])):
        x=M+(i+.5)*A/4
        if i:p.line(M+i*A/4,151,M+i*A/4,197,'#B6D7EC')
        p.text(x,159,f'每次 {m} 分钟',10.4,blue if i==1 else gray,True,'center')
        p.text(x,185,f'约 {n} 次',14.7,blue if i==1 else ink,True,'center')
        p.text(x,201,f'{mins//60} 小时 {mins%60} 分钟',9.35,gray,False,'center')
    p.para(M,233,'按原速估算，含答题、实作和每次 1 分钟回想。导学、复看、订正、选学另留时间。若选 15 分钟，实作加回想约 16 分钟，第 63 集加回想约 17 分钟，可以暂停。',A,10.45,gray,False,16.25,2)
    cols=[M+5,M+39,M+197,M+278,M+367,R-5]
    for j,v in enumerate(['阶段','学习目标','集号','第几次学','实作成果','页码']):
        p.text(cols[j],287,v,9.7,gray,True,'right'if j==5 else'left')
    for i,t in enumerate(tasks,1):
        y=298+(i-1)*33
        sub=[r for r in sessions if r['stage']==i]
        dest=[n for n,q in enumerate(sections,3)if q[0]==i]
        page=span(dest[0],dest[-1])
        p.line(M,y,R,y)
        p.text(cols[0]+1,y+21,f'{i:02d}',10.4,ink,True)
        p.text(cols[1],y+21,stages[i-1]['name'],11,blue,True,maxw=147)
        p.text(cols[2],y+21,span(sub[0]['from'],sub[-1]['to']),10.1,ink)
        p.text(cols[3],y+21,span(sub[0]['n'],sub[-1]['n']),10.1,ink)
        p.text(cols[4],y+21,t['sheet'],10.25,ink,maxw=110)
        p.text(cols[5],y+21,page,10.5,blue,True,'right')
        p.go(M,y+1,A,31,dest[0])
    p.line(M,628,R,628)
    p.label(M,666,'第一次可以试试这样学',green)
    p.para(M,693,'跟着小约从左栏学到右栏。遇到算例，先写下题里的条件，再动笔计算。答错时回到原来的镜头，换一个条件再做。每完成一行，合上讲义，说出刚才那次决定靠什么证据。',A,11.05,ink,False,18,3)
    p.text(M,756,'有已学记录时，课堂会跳过完成的步骤，起止位置以课堂为准。',10.5,gray)
    p.text(R,756,'进入全书精学',10.7,blue,True,'right')
    p.request(R-75,736,75,27,'mastery');p.finish(769)
def slot_text(v):
    if not v:return ('做完实作，自评后再核对','')
    title,uri=v
    return (title,uri)
def column(p,v,x,y,w,h):
    title,target=slot_text(v)
    # 优先保住编号和题型。两行并排时，让第二行保留完整的知识点名称。
    for size in (10.45,10.15,9.95,9.75,9.5,9.2):
        if width(title,size)<=w:lines=[title];break
        if ' · 'in title:
            choices=[]
            for i in range(1,len(title.split(' · '))):
                a=' · '.join(title.split(' · ')[:i]);b=' · '.join(title.split(' · ')[i:])
                if max(width(a,size),width(b,size))<=w:choices.append((abs(width(a,size)-width(b,size)),a,b))
            if choices:
                _,a,b=min(choices)
                lines=[a,b];break
    else:
        # 题干比一整栏还宽时，尽量在分句间换行，让引号紧跟文字。
        for size in (10.45,10.15,9.95,9.75,9.5,9.2):
            choices=[]
            for i,char in enumerate(title):
                if char not in '，。、！？：；':continue
                a,b=title[:i+1],title[i+1:]
                if not b or b[0]in '”’）'or max(width(a,size),width(b,size))>w:continue
                choices.append((abs(width(a,size)-width(b,size)),a,b))
            if choices:
                _,a,b=min(choices)
                lines=[a,b];break
        else:lines=rows(title,size,w)
    assert all(line[0]not in '，。、！？：；”’）·'and line[-1]not in '“‘（·' for line in lines),lines
    assert 1<=len(lines)<=2,(title,lines)
    step=size*1.31
    for i,line in enumerate(lines):
        p.text(x,y+h*.5+size*.36+(i-(len(lines)-1)*.5)*step,line,size,blue if target else gray,maxw=w)
    if target:p.request(x-2,y+1,w+4,h-2,target)

def stage(index,first,last,headline):
    block=sessions[first-1:last]
    a,b=block[0],block[-1]
    n=index-1
    task=tasks[n]
    assert all(s['stage']==index for s in block)
    cont=first>1 and sessions[first-2]['stage']==index
    more=last<len(sessions)and sessions[last]['stage']==index
    label='阶段 %02d    /    课表'%index+(' 下'if cont else' 上'if more else'')
    extra='第 '+span(first,last)+' 次    /    第 '+span(a['from'],b['to'])+' 集'
    p=Sheet(label,headline,extra)
    p.text(M,114,stages[n]['name'],11.7,blue,True)
    p.text(R,114,'按行学习，先答后看，最后合书回想',10,gray,False,'right')
    p.rect(M,132,A,62,mist,10)
    p.art('case'+str(index),M,132,110,62)
    goal=stages[n]['goal']
    if width(goal,10.6)>296:
        split=min((i+1 for i,c in enumerate(goal)if c=='，'),key=lambda i:abs(2*i-len(goal)))
        goal=goal[:split]+'\n'+goal[split:]
    p.para(M+125,157,goal,296,10.6,ink,False,17.3,2)
    p.text(R-12,158,'看导览',10.5,blue,True,'right')
    p.request(R-80,139,75,27,'tour/'+str(index))
    p.text(R-12,180,'精学进度',10.5,blue,True,'right')
    p.request(R-80,168,75,24,'mastery/'+str(index))
    pos=[M+4,M+28,M+55,M+103,M+285,R-4]
    for i,s in enumerate(['完成','次序','集号','从这里开始','完成这一步后停下','分钟']):
        p.text(pos[i],217,s,9.5,gray,True,'right'if i==5 else'left')
    rh=min(44,454/len(block))
    for j,line in enumerate(block):
        top=228+j*rh
        mid=top+.5*rh
        if j%2==0:p.rect(M,top,A,rh,'#F5F9FD')
        p.line(M,top,R,top)
        p.checkbox(pos[0]+1,mid-6,'plan%03d'%line['n'],'第 %d 次学习'%line['n'])
        p.text(pos[1]+1,mid+3.5,str(line['n']),10.25,ink,True,maxw=23)
        p.text(pos[2],mid+3.5,span(line['from'],line['to']),9.7,gray,maxw=45)
        column(p,line['first'],pos[3],top,pos[4]-pos[3]-14,rh)
        column(p,line['last'],pos[4],top,R-35-pos[4],rh)
        p.text(pos[5],mid+3.5,str(line['minutes']),10.7,ink,True,'right')
    end=228+rh*len(block)
    p.line(M,end,R,end)
    if more:
        topic,question=midpoints[last]
        jump='接着学第 %d 次'%(last+1)
    else:
        topic='实作 · '+task['sheet']
        question=task['transfer']
        jump='实作与自评'
    y=end+12
    p.rect(M,y,A,74,ice,10)
    p.text(M+12,y+21,topic,11,green,True,maxw=A-195)
    if not more:p.text(R-115,y+21,f'学习手册第 {2*index+2} 页',9.8,green,False,'right')
    p.text(R-12,y+21,jump,10.3,blue,True,'right')
    if more:p.go(R-112,y+1,106,27,p.n+1)
    else:p.request(R-110,y+1,105,27,'practice/'+str(index))
    p.para(M+12,y+43,question,A-24,10.9,ink,False,17,2)
    y+=74
    if y<724:
        p.text(M,y+25,'我的判断和依据',10.5,gray,True)
        p.line(M+92,y+28,R,y+28)
        p.rules(y+51,771,24)
    p.finish(max(y,771))

def recap():
    p=Sheet('章末回顾','什么时候做这一章的题？','第 4 版     /     24 章',accent=green)
    p.heading('按最后一次相关讲解的先后顺序复习。例如，先排工期，到第 55 集再查进度，学完再做第 10 章的题。')
    x=[M+3,M+42,M+186,M+253,M+344,R-6]
    for i,s in enumerate(['章号','点章名回看','学至','课表次序','解题入口','翻到课表']):
        p.text(x[i],154,s,9.6,gray,True,'right'if i==5 else'left')
    for i,ch in enumerate(chapters):
        y=163+i*23.25
        if i%2==0:p.rect(M,y,A,23.25,'#F5F9FD')
        p.line(M,y,R,y)
        n=ch['n'];where=next(k for k,s in enumerate(sections,3)if s[1]<=ch['from']<=s[2])
        p.text(x[0]+1,y+15.4,f'{n:02d}',10.25,ink,True)
        p.text(x[1],y+15.4,ch['title'],10.25,blue,True,maxw=139)
        p.request(x[1]-8,y+1,146,21,'chapter/'+str(n))
        p.text(x[2],y+15.4,'第 '+ch['due']+' 集',10,ink)
        p.text(x[3],y+15.4,'第 '+span(ch['from'],ch['to'])+' 次',9.8,gray,maxw=83)
        p.text(x[4],y+15.4,'核对 '+str(ch['count'])+' 题',10.2,blue,True)
        p.request(x[4]-4,y+1,76,21,'focus/solve/'+str(n)+'/1')
        p.text(x[5],y+15.4,f'第 {where} 页',10.2,blue,True,'right')
        p.go(R-66,y+1,62,21,where)
    p.line(M,721,R,721)
    p.para(M,744,'先做书上的原题，圈出决定答案的条件，再看动画核对。错在条件、算法，还是判断依据？把原因写在学习手册第 43 页，一周后换个例子再做一次。',A,10.7,gray,False,17.4,2)
    p.finish(771)

def finish():
    p=Sheet('毕业推演','三馆的经验，下一次还能用吗？','第 75 集之后',accent=green)
    p.heading('关掉播放器，先画一条从排队到复测的时间线。在做出关键决定的位置，写明你用到的证据。')
    p.art('case10',R-126,139,126)
    p.label(M,165,'第一个决定',blue)
    p.para(M,188,'把“系统按时上线”和“读者少排队”分开说。验收记录能证明什么？还要拿哪两组数据比较？',A-147,11.5,ink,False,18,3)
    p.rules(243,290,23)
    p.label(M,328,'计划被打乱时',blue)
    p.para(M,353,'馆长希望按原日期开放，同时增加代领。你会请谁先做什么？用哪份记录跟踪决定、验证结果？',A,11.45,ink,False,18,2)
    p.rules(403,475,23)
    p.label(M,512,'项目移交以后',blue)
    p.para(M,538,'请为下一座城市选一项可以复用的做法，写出它依赖的条件。条件变了，你会重新核对哪一步？',A,11.45,ink,False,18,2)
    p.rules(589,640,23)
    p.rect(M,664,A,111,ice,9)
    p.text(M+14,689,'换个项目，再做一次决定',13,green,True)
    p.para(M+14,712,'周末书车值得再开一条线吗？扫码进入 24 站结业推演，先独立判断，再看反馈。对照学习手册第 44 页，把方法迁移到自己的项目中。',A-138,10.55,ink,False,16.6,3)
    p.text(M+14,761,'回看第 75 集',10.6,blue,True);p.request(M+10,746,85,24,'focus/film/75')
    p.text(M+115,761,'选修第 76 集 · 职业判断与英语',10.6,blue,True);p.request(M+112,746,164,24,'film/76')
    p.qr(R-91,676,75,'fieldwork')
    p.text(R-53.5,764,'书车结业推演',10,green,True,'center')
    p.finish(775)
def verify(file):
    import fitz
    from pypdf import PdfReader
    assert len(doc)==17 and len(contents)==17 and len(qr_targets)==2
    assert len(checks)==len(set(checks))==133
    assert {uri.split('#')[1]for _,_,uri in web}==allowed
    check(file,17)
    # 在内存副本里逐项勾选，重读表单树和页面，保留发布版本的空白状态。
    with fitz.open(file)as pdf:
        for i,page in enumerate(pdf,1):
            boxes=[]
            for w in page.widgets():
                boxes.append(w.rect)
                w.field_value=w.on_state();w.update()
            for a in page.get_links():
                r=a['from']
                assert page.rect.contains(r) and all(not r.intersects(t)for t in boxes),(i,r)
                boxes.append(r)
            # 不允许相邻列文字或段落相交。
            pts=[]
            for x,y,s,size,c,weight in printed[i]:
                extent=width(s,size,weight=='B')
                r=fitz.Rect(x+.4,y-size*.82,x+extent-.4,y+size*.14)
                assert page.rect.contains(r)and all(not r.intersects(t)for t,name in pts),(
                    i,s,[name for t,name in pts if r.intersects(t)])
                pts.append((r,s))
        sample=pdf.tobytes()
    rd=PdfReader(BytesIO(sample))
    fields=rd.get_fields()
    assert set(fields)==set(checks)and all(f.get('/V')=='/Yes' for f in fields.values())
    states={}
    for page in rd.pages:
        for a in page.get('/Annots',[]):
            obj=a.get_object()
            if obj.get('/Subtype')=='/Widget':
                assert obj.get('/AS')==obj.get('/V')=='/Yes'
                states[obj['/T']]=obj['/V']
    assert set(states)==set(checks)
def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--check',action='store_true',help='检查已发布版本')
    ap.add_argument('--draft',action='store_true',help='只生成本地校样')
    ap.add_argument('--slots',type=Path,help='已通过 timetable.cjs --print 生成的资料')
    args=ap.parse_args()
    if args.check and args.draft:ap.error('--check 与 --draft 不可同时使用')
    if args.slots and not args.draft:ap.error('仅校样可以使用缓存课表')
    current=(ROOT/'web/route/index-data.js').read_text(encoding='utf-8').split('=',1)[1]
    assert data==json.loads(current.strip().rstrip(';')),'请先执行 node tools/route/workbook.cjs 刷新素材'
    raw=json.loads(args.slots.read_bytes()if args.slots else subprocess.check_output(
        ['node',str(Path(__file__).with_name('timetable.cjs')),'--print']))
    setup(raw)
    cover();directory()
    for section in sections:stage(*section)
    recap();finish()
    if args.check:verify(dest);return
    out=assemble(title='小约的项目课 · 每次半小时',subject='信息系统项目管理师  ·  第 4 版  ·  133 次学习课表',
                 output=TMP/'timetable.pdf',allowed=allowed)
    verify(out)
    if not args.draft:dest.write_bytes(out.read_bytes())
if __name__=='__main__':main()
