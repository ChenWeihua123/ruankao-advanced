"""Printable course companion, built from the same approved edit as the offline player."""
import os,sys,json,subprocess,re,math
from pathlib import Path
from functools import partial
from collections import Counter
os.chdir(Path(__file__).resolve().parents[1])
import cjk
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
def read_json(path):return json.loads(Path(path).read_text())
W,H=A4
L,R=39,W-39
TW=R-L
EDITS=Path('work/plans')
DIST=Path('delivery')
TMP=Path('work/pdf')
ART=TMP/'art'
TMP.mkdir(exist_ok=True,parents=True)
DIST.mkdir(exist_ok=True)
if not (ART/'24.jpg').exists():subprocess.run(['node','scripts/paper-art.cjs'],check=True)
atlas=read_json('work/atlas.json')
films=atlas['films']
topics=atlas['high']
proc=atlas['proc']
qs={n:[r for r in atlas['tasks']if r[3]=='review' and r[0]==n]for n in range(1,25)}
assert len(films)==25 and all(len(v)==3 for v in qs.values())
def f2(n):return f'{n:02d}'
def clock(ms,duration=False):
    s=(ms+500)//1000 if duration else ms//1000
    return f'{s//60:02d}:{s%60:02d}'
def cite(sec):
    n,j=atlas['ref'][sec]
    f=films[n]
    u=f['units'][j-1]
    assert u[0]==sec
    return n,f['cues'][j][0],u[4],u[5]
pick={n:[]for n in range(1,25)}
for line in Path('content/handbook.txt').read_text().splitlines():
    if not line or line.startswith('#'):continue
    sec,tag,hint=line.split('|')
    n,t,p1,p2=cite(sec);pick[n].append((sec,tag,hint,t,p1,p2))
assert all(len(p)==3 and sorted(x[3]for x in p)==[x[3]for x in p]for p in pick.values())
def episode(n):return read_json(EDITS/('Ch'+f2(n)+'.json'))['edition']
def a_page(n):return 27+(n-1)//4
def chapter(n):return n+2
def page_text(s,t):
    if not s:return ''
    return str(s)if s==t else f'{s} 至 {t}'
def id_key(i):return 'sheet'+f2(i)
INK='#182E49';NAVY='#153555';DARK='#172A40';MID='#425C70';SOFT='#567085'
BLUE='#135FA4';TEAL='#116F64';PINE='#227B6C';SALMON='#AE472F';AMBER='#F7B933';LAV='#525994'
PAPER='#FFFFFF';PALE='#EEF6FC';MINT='#ECF8F3';SKY='#DCF2FC';CREAM='#FFF5DB';PEACH='#FDEBE1'
HAIR='#C5D6DE';FINE='#DEEAEE';CLOUD='#F5F8FA'
THEMES=[(BLUE,PALE),(TEAL,MINT),(SALMON,PEACH),(LAV,'#F0F0FC')]
def theme(n):
    return THEMES[0 if n<=5 else 1 if n<=9 else 2 if n<=13 else 3 if n<=18 else 1 if n<=21 else 0]
def family(n):
    if n<=5:return '信息化与技术'
    if n<=7:return '项目基础与立项'
    if n<=17:return '十大知识领域'
    if n<=19:return '绩效与变更'
    if n<=21:return '高级管理与计算'
    return '组织与法规'
ops=[]
pageNo=0
outline=[]
bounds=[]
links=[]
def start(title):
    global pageNo
    pageNo+=1
    ops.append(('page',pageNo,title));outline.append(title)
def rect(x,y,w,h,c,r=0):
    ops.append(('rect',x,y,w,h,c,r))
def circle(x,y,r,c):ops.append(('dot',x,y,r,c))
def stroke(x,y,a,b,c=HAIR,w=.65):ops.append(('line',x,y,a,b,c,w))
def rule(y,x=L,w=TW,c=HAIR,sw=.65):stroke(x,y,x+w,y,c,sw)
def picture(file,x,y,w,h):
    assert (ART/file).exists(),file
    ops.append(('image',str(ART/file),x,y,w,h))
def handmark(x,y,w,c=BLUE):
    # Split-tip bookmark.
    ops.append(('mark',x,y,w,c))
def jump(i,x,y,w,h):
    ops.append(('link',id_key(i),x,y,w,h));links.append((pageNo,i,x,y,w,h))
def measure(s,b=False):return cjk.width(str(s),b)
def text(s,x,y,pt=11,c=INK,b=False,align='l',limit=None,small=None):
    # Vertical coordinate is the baseline, measured down from the top edge.
    s=str(s)
    if not s:return
    size=measure(s,b)
    fs=pt if not limit or pt*size<=limit else limit/size
    if fs<(small or max(8.35,.81*pt))-.01:raise ValueError((pageNo,s,round(fs,2),'too small',pt,limit))
    sw=size*fs
    if align=='r':x-=sw
    elif align=='c':x-=sw*.5
    assert x>=0 and x+sw<=W+.5 and y-fs>=0 and y+.18*fs<=H,(s,x,y,sw)
    bounds.append((pageNo,x,y-.83*fs,sw,.99*fs,s))
    cjk.mark(s,b);ops.append(('text',s,x,y,fs,c,b))
def center(s,x,y,fs=11,c=INK,b=False,limit=None):text(s,x,y,fs,c,b,'c',limit)
def right(s,x,y,fs=11,c=INK,b=False,limit=None):text(s,x,y,fs,c,b,'r',limit)
def lines(s,pt,w,b=False):
    chunks=re.findall(r"[a-zA-Z0-9]+(?:[.][0-9]+)*%?|.",str(s))
    a=[];curr=''
    for r in chunks:
        if measure(curr+r,b)*pt>w-.4:
            if r in '，。！？、»）”》】」·.％%':
                curr+=r
                continue
            if curr.endswith(tuple('（“《【「')):
                save=curr[-1:];curr=curr[:-1]
            else:save=''
            a.append(curr.rstrip());curr=save
        if curr or not r.isspace():curr+=r
    if curr:a.append(curr.rstrip())
    return a
def para(s,x,y,w,fs=11,c=MID,b=False,leading=17,rows=2):
    out=lines(s,fs,w-4,b)
    if len(out)==2 and measure(out[-1],b)*fs<w*.33:
        # Prefer a clause break, keeping a full thought on the second line.
        choices=[]
        for i in range(1,len(s)):
            if s[i-1] not in '。？！，”、':continue
            a0,a1=s[:i].strip(),s[i:].strip()
            left,right0=[measure(a,b)*fs for a in (a0,a1)]
            if max(left,right0)<w and min(left,right0)>.27*w and a1[0]not in '，。？！”':
                choices.append((abs(left-right0)+(0 if s[i-1]in '。？！' else 57),a0,a1))
        if choices:out=min(choices)[1:]
        else:
            balanced=lines(s,fs,max(.69*w,measure(s,b)*fs*.58),b)
            if len(balanced)==2:out=balanced
    if len(out)>rows:raise ValueError(('line count',pageNo,out,rows,w))
    for i,ln in enumerate(out):
        text(ln,x,y+i*leading,fs,c,b,limit=w)
    return len(out)
def pill(label,x,y,w,ink=BLUE,fill=PALE,h=21,fs=10):
    rect(x,y,w,h,fill,h/2)
    center(label,x+w/2,y+h/2+fs*.357,fs,ink,True,w-9)
def smalllink(label,page,x,y,w,ink=BLUE,fill=PALE):
    pill(label,x,y,w,ink,fill);jump(page,x,y,w,21)
def common(category,subtitle=None,col=BLUE):
    handmark(L,25,11,col)
    text('知序',L+19,38,12,NAVY,True)
    text('小签的项目课',L+56,37.5,10,SOFT)
    right(category,R,38,10.2,col,True)
    rule(49,c=FINE)
    rule(790,c=HAIR)
    text('信息系统项目管理师',L,811,9.2,MID,True)
    text('第 4 版配套',L+96,811,9.2,SOFT)
    if subtitle:text(subtitle,193,811,9.2,MID,limit=224)
    if pageNo!=2:
        right('返回目录',R-42,811,9.3,BLUE,True);jump(2,R-92,796,57,20)
    right(f2(pageNo),R,811,12,NAVY,True)
def title(t,fr):
    text(t,L,87,24,INK,True,limit=TW)
    text(fr,L,109,10.9,MID,limit=TW)
def rowhead(y,label,note='',hue=BLUE,sw=16):
    rect(L,y-13,5,16,hue,2)
    text(label,L+14,y,sw,NAVY,True)
    if note:right(note,R,y-1,10,MID)
def tick_box(x,y,s=10):
    rect(x,y,s,s,'#829AA6',1.7);rect(x+.8,y+.8,s-1.6,s-1.6,PAPER,1.4)
def cover():
    start('小签的项目课')
    rect(0,0,W,546,SKY)
    handmark(L,37,21,BLUE)
    text('知序',L+30,57,17,NAVY,True)
    stroke(L+81,41,L+81,59,'#7DA4BC',1)
    text('软考高级研习室',L+94,56,12.3,NAVY,True)
    right('信息系统项目管理师   /   第 4 版',R,56,12.3,BLUE,True)
    text('小签的项目课',L-3,142,50.5,NAVY,True)
    text('学习手册',L,187,24,NAVY,True)
    rect(L+119,175,42,5,AMBER,2.5)
    text('每章一页，跟着动画做判断',L+179,185.5,15,BLUE,True)
    picture('journey.png',0,204,W,W*730/1280)
    text('从一车草莓开始',L,610,21,NAVY,True)
    text('车门前的温度计显示 8℃。如果读数来自半小时前，你还会批准卸货吗？',L,642,13,INK,limit=TW)
    text('先写下你会追问的那句话，再去第 1 章看小签怎样做决定。',L,666,13,INK)
    rule(700)
    for x,no,unit in [(L,'24','章动画课'),(L+123,'72','道快测'),(L+249,'49','个管理过程'),(L+399,'13','组案例主题')]:
        text(no,x,741,24,BLUE,True)
        text(unit,x+37,739,11,NAVY,True)
    smalllink('打开目录   →',2,L,781,105,PAPER,BLUE)
    length=(sum(f['duration']for f in films[1:])+500)//1000
    right(f'配套视频 {length//3600} 小时 {length//60%60} 分 {length%60} 秒    /    含可点击的章节目录和答案索引',R,797,10,MID,False,TW-125)
def contents():
    start('课程目录与使用方法')
    common('使用方法    /    目录','视频时长四舍五入到秒，定位时间向下取整')
    title('今天先看哪一章？','点章名翻到学习页。选课页可搜教材页码或小节号，视频书签可直接跳到章节中的对应位置。')
    rect(L,124,TW,24,NAVY,4)
    cols=[L+11,L+45,L+194,L+311,L+405,R-11]
    for i,h in enumerate(['章','片名','故事','时长','教材页码','手册页']):
        (right if i==5 else text)(h,cols[i],140,9.6,PAPER,True)
    for n,f in enumerate(films[1:],1):
        y=149+(n-1)*21.72
        col,tone=theme(n)
        if n%2==0:rect(L,y,TW,21.72,CLOUD)
        if n in (6,8,18,20,22):rule(y)
        text(f2(n),cols[0],y+14.7,10.3,col,True)
        text(f['title'],cols[1],y+14.7,10.7,NAVY,True,limit=143)
        text(f['story'],cols[2],y+14.7,10.1,MID,limit=114)
        text(clock(f['duration'],True),cols[3],y+14.7,10.5,INK,True)
        start_p=f['units'][0][4];last_p=f['units'][-3][5]
        text(page_text(start_p,last_p),cols[4],y+14.7,10.1,MID)
        right(f2(chapter(n)),cols[5],y+14.7,10.6,BLUE,True)
        jump(chapter(n),L,y,TW,21.7)
    rowhead(698,'查答案与专题','下列数字为本手册页码',sw=14.5)
    taps=[('27  快测答案',27),('33  案例主题',33),('35  管理过程',35),('37  进度计算',37),
      ('38  成本计算',38),('39  赶工实验',39),('40  实验复盘',40)]
    for i,(label,num)in enumerate(taps):
        w=(TW-18)/4
        smalllink(label,num,L+(i%4)*(w+6),710+(i//4)*29,w)
    text('计时单位为分、秒',L+3*(w+6)+15,754,9.7,SOFT,True)
def chapter_page(n):
    ep=episode(n);f=films[n]
    assert pageNo+1==chapter(n)
    start(f"第 {n} 章  "+f['title'])
    hue,tint=theme(n)
    common(family(n)+'    /    '+f2(n),f'按本章视频计时    ·    全长 {clock(f["duration"],True)}',hue)
    pill('第 '+str(n)+' 章',L,68,66,PAPER,hue,25,11)
    text(f['title'],L+79,89,23.4,NAVY,True,limit=312)
    right('教材 '+page_text(f['units'][0][4],f['units'][-3][5])+' 页',R,87,10.65,MID)
    rect(L,108,TW,111,tint,11)
    text(f['story'],L+16,136,12,hue,True)
    text(f['hook'],L+16,168,16.3,NAVY,True,limit=302)
    text(f['answer']+'。',L+16,196,11.3,MID,limit=301)
    picture(f2(n)+'.jpg',R-182.4,112.7,177.6,99.9)
    rowhead(254,'三个回看点','左侧是片内时间，右侧是教材起始页',hue,15.6)
    for k,(sec,tag,hint,t,p1,p2)in enumerate(pick[n]):
        top=271+70*k
        pill(clock(t),L,top,62,hue,tint,22,10.6)
        center(sec,L+31,top+40,10.1,MID,True)
        text(tag,L+78,top+14,13.2,NAVY,True)
        right(f'{p1} 页',R,top+14,10.25,SOFT)
        para(hint,L+78,top+34,TW-78,11.1,MID,False,16.4,2)
        if k<2:rule(top+60,c=FINE)
    ex=f['units'][-3]
    assert ex[3]=='章末练习'
    rect(L,478,TW,56,tint,6)
    text(clock(f['cues'][-4][0]),L+13,499,11.2,hue,True)
    text('章末案例',L+72,499,11.2,NAVY,True)
    text(ex[1],L+138,499,11.3,NAVY,limit=266)
    right(ex[0]+'   /   '+str(ex[4])+' 页',R-13,499,10,hue,True)
    assert f['units'][-2][3]=='考点加练'
    text(clock(f['cues'][-3][0]),L+13,521,11.2,hue,True)
    text('考点加练',L+72,521,11.2,NAVY,True)
    text(f['units'][-2][1],L+138,521,11.3,NAVY,limit=336)
    rowhead(560,'合上笔记，试答三问','先写判断，再写一条能支持它的理由',hue,15.6)
    for i,r in enumerate(qs[n]):
        y=584+i*52
        text(str(i+1),L+2,y,11.8,hue,True)
        text(r[5],L+23,y,11.7,INK,limit=TW-23)
        rule(y+26,x=L+23,w=TW-23,c=HAIR,sw=.72)
    for i,w in enumerate(['能独立解释','需要重看']):
        tick_box(L+i*90,747,10.5)
        text(w,L+i*90+16,756.5,10.1,MID)
    text('快测始于  '+clock(qs[n][0][1]),L+217,757,10.65,SOFT,True)
    smalllink(f'核对答案    {a_page(n)} 页   →',a_page(n),R-141,741,141,PAPER,hue)
def key_page(first):
    last=first+3
    start(f'快测答案  /  第 {first} 至 {last} 章')
    common('三问快测    /    参考答案', '在选课页搜索题后编号，点章名可返回原题')
    title(f'快测答案    {f2(first)} 至 {f2(last)} 章','先说出理由，再核对结论。每题左边的时间对应视频里的提问，最右是建议回看的教材小节。')
    for i,n in enumerate(range(first,last+1)):
        top=129+164*i
        hue,tint=theme(n)
        rect(L,top,TW,27,tint,5)
        text(f2(n),L+11,top+18.5,11.9,hue,True)
        text(films[n]['title'],L+37,top+18.5,12.45,NAVY,True)
        right(f'原题   {f2(chapter(n))} 页',R-12,top+18,10.4,hue,True)
        jump(chapter(n),L,top,TW,27)
        for j,r in enumerate(qs[n]):
            y=top+44+j*42
            text(f2(j+1),L+5,y,10.35,hue,True)
            text(clock(r[1]),L+25,y,10.3,SOFT,True)
            text(r[4],L+73,y,11.25,MID,True,limit=92)
            text(r[8],L+183,y,11.35,NAVY,True,limit=266)
            right(r[2],R-6,y,10.05,hue,True)
            text(r[9],L+73,y+16,10.7,MID,limit=TW-78)
            if j<2:rule(y+23,x=L+72,w=TW-72,c=FINE,sw=.6)
def case_page(second=False):
    rows=topics[7:] if second else topics[:7]
    start('案例主题   '+('08 至 13' if second else '01 至 07'))
    common('案例复盘    /    '+('2' if second else '1')+'   共 2 页','来源于站内收录的公开考情和考生回忆，部分涉及旧版考纲')
    title('先找证据，再下判断' if second else '一道案例，可以问到哪几章？',
          '同一道题可能涉及多个主题。点击右边的时码，先翻到对应的学习页，再去视频里看推演。' if second else
          '这里按知识点归纳 58 条案例样本。数字是相关样本数，各组可能重叠，不能据此预测出题概率。')
    for i,(t,hint,trap,ids,select) in enumerate(rows):
        y=135+i*91.6
        n,s=select[0]
        ms,sub,k,code=atlas['steps'][n][s][:4]
        hue,tint=theme(n)
        center(f2(i+(8 if second else 1)),L+10,y+12,11.6,hue,True)
        text(t,L+30,y+12,13.4,NAVY,True)
        text(f'关联 {len(ids)} 条',L+193,y+11,10.3,MID)
        smalllink(f'第 {n} 章    {clock(ms)}   /   {code}',chapter(n),R-154,y-4,154,hue,tint)
        para(hint,L+30,y+34,TW-30,10.85,MID,False,15.8)
        text('易错',L+30,y+69,10.4,SALMON,True)
        text(trap,L+66,y+69,10.75,DARK,limit=TW-66)
        if i<len(rows)-1:rule(y+78,c=FINE)
    if second:
        rect(L,694,TW,69,CREAM,8)
        text('答题后再问自己',L+14,715,11.9,NAVY,True)
        text('哪句话指出问题？哪条材料是证据？建议谁做什么，拿什么记录验证效果？',L+14,737,11,MID)
        text('在选课页打开“历年考点”，还可以查看样本所属批次、科目和资料性质。',L+14,753,10.25,SOFT)
def process_page(second=False):
    start('管理过程   /   '+('第 13 至 17 章' if second else '第 8 至 12 章'))
    common('过程表    /    '+('2'if second else '1')+'   共 2 页','时间分别定位到输入、工具与技术、输出的开头')
    title('49 个过程，沿着成果往回找' if not second else '从资源安排到干系人参与',
        '每行列出一项代表性输出。遮住最后一栏，试着从过程的目的推断需要留下的成果。'if not second else
        '选择过程时先看题目要解决什么问题。完整清单见选课页“49 个过程”和目录中的第 08 张表。')
    rect(L,126,TW,25,NAVY,4)
    x=[L+6,L+48,L+164,L+207,L+257,L+307,L+354]
    for j,v in enumerate(['小节','过程','过程组','输入','工具','输出','输出示例']):
        text(v,x[j],143,9.6,PAPER,True)
    rows=proc[26:]if second else proc[:26]
    assert len(rows)==(23 if second else 26)
    pitch=24.05 if second else 22.6
    prev=0
    for i,(sec,task,group,items,*_) in enumerate(rows):
        n=int(sec.split('.')[0]);top=152+pitch*i
        hue,tint=theme(n)
        if i%2:rect(L,top,TW,pitch,CLOUD)
        if prev and prev!=n:rule(top)
        prev=n
        res=items[2].split('、')[0]
        special={'8.9':'项目最终报告','10.7':'项目进度计划','12.5':'核实的可交付成果','13.5':'资源日历'}
        if sec in special:res=special[sec]
        assert res in items[2]
        for j,s in enumerate([sec,task,group[:2],*[clock(cite(sec+f'.{k}')[1])for k in (1,2,3)],res]):
            hi= j==0 or j==1
            text(s,x[j],top+pitch*.68,10.35 if hi else 9.8,
                 [hue,NAVY,MID,SOFT,SOFT,SOFT,NAVY][j],hi,limit=(x+[R])[j+1]-x[j]-4)
        jump(chapter(n),L,top,TW,pitch)
    if second:
        rect(L,721,TW,45,MINT,5)
        text('启动 2    /    规划 24    /    执行 10    /    监控 12    /    收尾 1',L+13,740,11.1,TEAL,True)
        text('五个过程组可以在项目各阶段重复使用。第 18 章再从绩效域角度验证结果。',L+13,757,10.2,MID)
    else:
        text('第 12 章和第 19 章还包含专业英语补充。职业道德在第 24 章末段。',L,768,10.3,MID)
def topic_anchor(sec,tag,top):
    n,t,_,_=cite(sec)
    rowhead(top,tag,'',BLUE,15)
    smalllink(f'第 {n} 章    {clock(t)}   /   {sec}',chapter(n),R-152,top-15,152)
def note(top,head,tail,tint=MINT,hue=TEAL):
    rect(L,top,TW,61,tint,7)
    text(head,L+14,top+23,12.45,hue,True,limit=TW-26)
    text(tail,L+14,top+44,10.85,NAVY,limit=TW-26)
def planning_page():
    start('计算练习   /   工期、时差和沟通渠道')
    common('计算练习    /    进度与沟通','例题条件不同，先核对关系类型、时滞、起算口径与单位')
    title('汇合点为什么要等？','设活动均为完成到开始关系，零时滞。从时点 0 起算，不考虑节假日与资源限制。')
    topic_anchor('10.7.2','两条路合并之后，才能启动 D',143)
    # A(3),B(4) | C(5) -> D(2)
    def arrow(ax,ay,bx,by):
        stroke(ax,ay,bx,by,TEAL,1.8)
        a=math.atan2(by-ay,bx-ax)
        for a0 in (a+.46,a-.46):stroke(bx,by,bx-7*math.cos(a0),by-7*math.sin(a0),TEAL,1.8)
    y=196
    circle(73,y+32,8,TEAL)
    for name,xx,yy in [('A   3 天',166,y),('B   4 天',290,y),('C   5 天',230,y+67),('D   2 天',454,y+32)]:
        rect(xx-42,yy-20,84,40,PALE if name[0]!='C'else CREAM,9)
        center(name,xx,yy+4.5,13,NAVY,True)
    for a,b,c,d in [(82,y+32,122,y),(211,y,246,y),(83,y+34,184,y+67),(334,y,408,y+32),(275,y+67,408,y+34),(498,y+32,528,y+32)]:arrow(a,b,c,d)
    circle(539,y+32,7,TEAL)
    center('开始',73,y+59,10.5,MID)
    center('结束',539,y+59,10.5,MID)
    note(305,'正推取大，逆推取小','D 要等 B 和 C 都结束。D 最早开始为 max(3 + 4, 5) = 7，项目最早在时点 9 完成。')
    text('按时点 9 完工倒推，D 最迟在 7 开始，C 最迟在 2 开始。C 可以从 0 推迟到 2。',L,393,11.2,MID,limit=TW)
    text('总时差 = LS − ES = LF − EF。C 的总时差为 2。自由时差看紧后活动最早开始是否受影响。',L,414,11.2,MID,limit=TW)
    rule(437,c=FINE)
    topic_anchor('10.6.2','三点估算先选分布',471)
    text('乐观 2 天，最可能 5 天，悲观 14 天。三角分布的期望值为 (2 + 5 + 14) ÷ 3 = 7 天。',L,502,11.15,INK,limit=TW)
    text('贝塔分布常用 PERT 近似。期望值为 (2 + 4 × 5 + 14) ÷ 6 = 6 天，标准差约为 2 天。',L,524,11.15,INK,limit=TW)
    rule(550,c=FINE)
    topic_anchor('14.3.2','新来三人，增加几条渠道？',584)
    text('原有 6 人，已包括项目经理。新增 3 人后为 9 人，每两人之间计一条潜在沟通渠道。',L,614,11.15,INK,limit=TW)
    text('渠道数 = n × (n − 1) ÷ 2。原有 15 条，新总数 36 条，增加 21 条。',L,635,11.15,INK,limit=TW)
    note(672,'换个算法，再验一遍','3 位新人分别认识 6 位原成员，共 18 条。新人之间再加 3 条，合计 21 条。',CREAM,NAVY)
    smalllink('再算一道赶工题   →',39,R-143,751,143)
def eva_page():
    start('计算练习   /   挣值、折现与期望值')
    common('计算练习    /    成本与决策','PV 在本页挣值分析中表示计划价值，金额单位为万元')
    title('花得少，怎么还会超支？','同一检查日，预算 BAC 为 100，计划完成价值 PV 为 60，实际完成价值 EV 为 48，实际成本 AC 为 50。')
    topic_anchor('11.6.2','先看做成了多少工作',143)
    for i,(label,num,clr)in enumerate([('PV   计划价值',60,BLUE),('EV   挣值',48,TEAL),('AC   实际成本',50,SALMON)]):
        y=164+29*i
        text(label,L+2,y+13,11.15,INK,True)
        rect(L+116,y,347,18,CLOUD,4)
        rect(L+116,y,347*num/60,18,clr,4)
        right(num,R-11,y+13.4,11.8,clr,True)
    text('SV = EV − PV = −12，SPI = EV ÷ PV = 0.80。进度落后，差额 12 表示价值，不能直接换算成天数。',L,268,11.1,INK,limit=TW)
    text('CV = EV − AC = −2，CPI = EV ÷ AC = 0.96。比计划少花了 10，已完成的工作仍然超支 2。',L,291,11.1,INK,limit=TW)
    rect(L,313,TW,116,PALE,7)
    text('完工估算 EAC 先写假设',L+14,335,12.2,NAVY,True)
    for j,(title1,eqn)in enumerate([
        ('剩余工作按预算执行','AC + (BAC − EV) = 102'),
        ('已有成本效率延续','BAC ÷ CPI ≈ 104.17'),
        ('剩余工作同时受成本、进度效率影响','AC + (BAC − EV) ÷ (CPI × SPI) ≈ 117.71')]):
        y=357+20*j
        text(title1,L+14,y,10.85,MID)
        text(eqn,L+240,y,11,NAVY,True,limit=TW-252)
    text('完工尚需估算 ETC = EAC − AC。按第二种假设，还需约 54.17。',L+14,418,10.5,BLUE)
    topic_anchor('21.1.2','折现后，项目还值得做吗？',469)
    text('现在投入 100，未来两年年末各收回 60，折现率为 10%，无其他现金流。',L,497,11.2,INK,limit=TW)
    text('净现值 NPV = −100 + 60 ÷ 1.1 + 60 ÷ 1.1² ≈ 4.13。净现值为正，满足该折现率下的财务要求。',L,519,11.2,INK,limit=TW)
    rule(546,c=FINE)
    topic_anchor('15.6.2','损失和机会怎样一起算？',579)
    text('只有两种互斥结果。概率 30% 时损失 10，概率 70% 时获益 6。收益记正，损失记负。',L,609,11.2,INK,limit=TW)
    text('期望货币价值 EMV = 0.3 × (−10) + 0.7 × 6 = 1.2。单次可能发生的结果仍是 −10 或 6。',L,631,11.2,INK,limit=TW)
    note(666,'做完三项检查','数值是否取自同一时点？金额和利率单位是否一致？预测假设与题目条件是否相符？',CREAM,NAVY)
    smalllink('回看项目立项管理    →',chapter(7),R-150,748,150)
def crash_page():
    start('动手实验   /   第二次按下加号')
    common('宣传片配套    /    赶工实验','数据取自站内赶工实验，对应第 4 版教材第 332 至 333 页')
    title('两次各省一天，项目就会早两天吗？','打开《找回那一分》，看到 02:02 时暂停。以下六条线路并行，所有线路完成才算项目结束。')
    snap=read_json('content/website.json')
    rows=snap['table']
    note(126,'目标  /  全部工作在 42 天内完成，追加直接费用尽量少','假定压缩时间按整天计算，每项活动的日增费固定。所有比较都从正常计划出发。',CREAM,NAVY)
    rowhead(217,'先圈出每条线上共有的活动','天数与增费都按单项活动计',sw=14)
    for col in range(2):
        x=L+col*265
        rect(x,234,251,25,NAVY,4)
        xs=[x+22,x+77,x+137,x+205]
        for a,xx in zip(['活动','正常天数','最多压缩','元 / 天'],xs):
            center(a,xx,250.5,9.7,PAPER,True)
        for j,r in enumerate(rows[col*7:(col+1)*7]):
            top=260+j*21
            if not j%2:rect(x,top,251,21,PALE)
            for k,(a,xx)in enumerate(zip(['id','normal','limit','rate'],xs)):
                center(r[a],xx,top+14.1,10.6,BLUE if k==0 else NAVY,k==0)
    rowhead(435,'重算线路长度','同一活动压缩后，所有包含它的线路同时改变',sw=14)
    rect(L,451,TW,27,TEAL,5)
    xs=[L+14,L+173,L+259,L+345,L+430]
    for j,v in enumerate(['线路','正常','只压 M 1 天','只压 M 2 天','只压 J 2 天']):
        text(v,xs[j],469,10.4,PAPER,True)
    for j,route in enumerate(snap['routes']):
        top=478+25.2*j
        if not j%2:rect(L,top,TW,25.2,MINT)
        text('  '.join(route),xs[0],top+17,11.3,NAVY,True)
        text(str(snap['pages'][0]['times'][j]),xs[1]+5,top+17,11,TEAL,True)
        for k in (2,3,4):rule(top+18,x=xs[k]+2,w=51,c=HAIR)
    for i,q in enumerate(['第一次压缩 M 后有几条关键路径？第二次压缩 M 时，还要等哪一条？','只看 42 天目标，哪种方案花费更少？请把追加直接费用也写下来。']):
        y=656+i*51
        text(str(i+1),L+2,y,11.7,TEAL,True)
        text(q,L+21,y,11.3,INK)
        rule(y+25,x=L+21,w=TW-21)
    smalllink('回到进度管理',chapter(10),L,749,123)
    smalllink('翻页看答案   →',40,R-141,749,141,PAPER,TEAL)
def crash_key():
    start('动手实验   /   赶工复盘与验证')
    common('宣传片配套    /    复盘','同一活动在不同线路上出现时，费用只计一次')
    title('省下的是哪一天？','把每次调整后的最大值圈起来。即使一条路又快了一天，另一条也可能接过决定工期的任务。')
    snap=read_json('content/website.json')
    route=snap['routes']
    data=snap['pages']
    choices=[0,1,2,3,4]
    xs=[L+10,L+129,L+169,L+209,L+249,L+289,L+329,L+378,L+446]
    rect(L,132,TW,29,NAVY,6)
    for i,h in enumerate(['调整方案','线 1','线 2','线 3','线 4','线 5','线 6','天数','增费 / 元']):
        text(h,xs[i],151,10.1,PAPER,True)
    for i,name in enumerate(['正常计划','M 压 1 天','M 压 2 天','M、J 各压 1 天','J 压 2 天']):
        top=162+36*i
        d=data[choices[i]]
        if i%2==0:rect(L,top,TW,36,CLOUD)
        text(name,xs[0],top+22,11.25,NAVY,True)
        for j,v in enumerate(d['times']):
            x=xs[j+1]+9
            if v==d['duration']:circle(x,top+17.8,12.6,AMBER)
            center(v,x,top+21.8,11.2,INK,v==d['duration'])
        text(d['duration'],xs[-2]+3,top+22,11.65,BLUE,True)
        text(d['more'],xs[-1]+8,top+22,11.65,TEAL,True)
    rowhead(377,'两条路都要等','线路编号按上页的行序排列',sw=14)
    text('M 只出现在第 1、3 条线路中。压缩 1 天后，第 1、2 条同时为 43 天。',L,403,11.3,MID)
    text('继续压 M，第 1 条缩到 42 天，第 2 条仍要 43 天。多花 150 元，项目工期没有继续缩短。',L,425,11.3,MID,limit=TW)
    text('回到原计划，把共同活动 J 压缩 2 天。前四条线路一起缩短，最长变成 42 天，只需追加 200 元。',L,447,11.3,MID,limit=TW)
    note(472,'怎样证明 200 元已经最省？','原来最长的线路至少要省 2 天，线上每省 1 天至少花 100 元。J 能压 2 天，且方案可行。')
    rowhead(576,'加一道挑战题','将目标改为 38 天',TEAL,14)
    text('先把 J 压 2 天，N 压 3 天。此时最长线路还需要 39 天，下一步可以选 G 或 M，各压 1 天。',L,605,11.2,MID,limit=TW)
    text('两条方案的追加费用都是 2 × 100 + 3 × 120 + 1 × 150 = 710 元。再验一次六条线路的最大值。',L,627,11.2,MID,limit=TW)
    rect(L,663,TW,102,PALE,9)
    picture('coin.png',L+1,668,86,86)
    text('下次遇到赶工题',L+95,689,14.8,NAVY,True)
    text('找齐关键路径，核对压缩上限，比较日增费。每压一次，重算全网。',L+95,714,11.05,MID,limit=TW-107)
    smalllink('再做一遍    →',39,L+95,728,115,PAPER,BLUE)
    smalllink('查看第 10 章',chapter(10),L+224,728,115,BLUE,PAPER)
def make():
    cover();contents()
    for n in range(1,25):chapter_page(n)
    for n in range(1,25,4):key_page(n)
    for second in (False,True):case_page(second)
    for second in (False,True):process_page(second)
    planning_page();eva_page();crash_page();crash_key()
    assert pageNo==40
    for _,i,*_ in links:assert 1<=i<=pageNo
    # Catch any text over text. Thin rules and backgrounds are separate elements.
    for j,(i,x,y,w,h,t)in enumerate(bounds):
        for k,X,Y,W1,H1,t2 in reversed(bounds[:j]):
            if k!=i:break
            if min(x+w,X+W1)-max(x,X)>1 and min(y+h,Y+H1)-max(y,Y)>1:
                raise ValueError(('text overlaps',i,t,t2))
    print('pages',pageNo,'elements',len(ops),'text',len(bounds),'links',len(links),flush=True)
    (TMP/'layout.json').write_text(json.dumps([outline,bounds,links],ensure_ascii=False))
def save():
    file=TMP/'reader.pdf'
    cjk.build(False);cjk.build(True)
    d=canvas.Canvas(str(file),pagesize=A4,pageCompression=1,initialFontName=cjk.name(False))
    d.setTitle('小签的项目课 · 信息系统项目管理师学习手册')
    d.setAuthor('知序 · 软考高级研习室')
    d.setSubject('第 4 版配套 / 24 章视频回看、72 道快测、案例、计算与赶工实验')
    d.setCreator('知序 · 小签的项目课')
    d.setPageMode('UseOutlines') if hasattr(d,'setPageMode') else None
    for key,*v in ops:
        if key=='page':
            i,title1=v
            if i!=1:d.showPage()
            d.bookmarkPage(id_key(i),fit='Fit')
            d.addOutlineEntry(title1,id_key(i),level=0,closed=False)
        elif key=='rect':
            x,y,w,h,c,r=v
            d.setFillColor(HexColor(c))
            if r:d.roundRect(x,H-y-h,w,h,r,fill=1,stroke=0)
            else:d.rect(x,H-y-h,w,h,fill=1,stroke=0)
        elif key=='dot':
            x,y,r,c=v
            d.setFillColor(HexColor(c));d.circle(x,H-y,r,stroke=0,fill=1)
        elif key=='line':
            x,y,a,b,c,w=v
            d.setStrokeColor(HexColor(c));d.setLineWidth(w)
            d.line(x,H-y,a,H-b)
        elif key=='text':
            s,x,y,fs,c,b=v
            d.setFillColor(HexColor(c));d.setFont(cjk.name(b),fs)
            d.drawString(x,H-y,s)
        elif key=='mark':
            x,y,w,c=v
            f=d.beginPath()
            for i,(u,t)in enumerate([(0,0),(1,0),(1,1.38),(.5,1.07),(0,1.38)]):
                (f.moveTo if i==0 else f.lineTo)(x+w*u,H-y-w*t)
            f.close()
            d.setFillColor(HexColor(c));d.drawPath(f,fill=1,stroke=0)
        elif key=='image':
            f,x,y,w,h=v
            d.drawImage(f,x,H-y-h,w,h,mask='auto')
        elif key=='link':
            section,x,y,w,h=v
            d.linkRect('',section,(x,H-y-h,x+w,H-y),relative=0,thickness=0)
        else:raise ValueError(key)
    d.showPage();d.save()
    file.replace(DIST/'学习手册.pdf')
    print('Ready',DIST/'学习手册.pdf')
if __name__=='__main__':
    make()
    if '--test' not in sys.argv:save()
