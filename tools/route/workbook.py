"""《小约的项目课》学习手册。用同一份课表和练习生成可打印、可勾选、能跳到视频的 A4 PDF。"""
import sys, os, re, json, math, tempfile, argparse, io
from collections import Counter, defaultdict
from pathlib import Path
import fitz
from fontTools.ttLib import TTFont
from fontTools import subset
from reportlab.graphics.barcode.qrencoder import QRCode,QRErrorCorrectLevel

ROOT=Path(__file__).resolve().parents[2]
LOCAL=ROOT/'tools'/'local'/'route'
TMP=LOCAL/'tmp'/'pdfs'
DEST=ROOT/'web'/'route'/'workbook.pdf'
FONTS=ROOT/'tools'/'animation'/'fonts'
payload=json.loads((TMP/'course.json').read_text(encoding='utf-8'))
data=payload['index']
films,stages,units,tasks=data['films'],data['stages'],data['units'],payload['tasks']
base=payload['base']
W,H=595.276,841.89
M=40
R=W-M
A=R-M
ink='#182F4D'
blue='#105CAF'
sky='#E7F4FC'
mist='#F3F8FC'
green='#087264'
ice='#E3F7F1'
gray='#4D647B'
rule='#C8D9E2'
white='#FFFFFF'
gold='#F8CE51'
sun='#FFF3D3'
ochre='#84430B'
numchars='0123456789'
doc=fitz.open()
contents=[]
pages=[]
qr_targets={}
checks=[]
printed=defaultdict(list)
web=[]
internal=[]
seen=[]
fonts={k:fitz.Font(fontfile=str(FONTS/('SC-'+('Bold' if k=='B'else 'Regular')+'.otf')))for k in 'RB'}
def width(s,size,b=False):
    return fonts['B' if b else 'R'].text_length(str(s),fontsize=size)
def color(x):
    return tuple(bytes.fromhex(x[1:])[i]/255 for i in range(3))if x else None
def mmss(n):
    return str(int(n//60)).zfill(2)+':'+str(int(n%60)).zfill(2)
def trim(s):
    return str(s).replace('\u00a0',' ').replace('\u2011','-').replace('–','-')
def bold(s):return 'B' if s else 'R'
def rows(s,size,w,b=False):
    out=[]
    for paragraph in trim(s).split('\n'):
        line=''
        for tok in re.findall(r'[a-zA-Z0-9]+(?:[.:\-][0-9]+)*(?:[%²³])?|.',paragraph):
            if width(line+tok,size,b)<=w+.04:line+=tok;continue
            if not line:raise ValueError('单词过长 '+tok)
            if tok in '，。、？；：！）》】」』”’）%.,?!' or line[-1] in '《（【「『“‘(':
                x=re.search(r'[0-9a-zA-Z]+[.:%²³0-9]*$',line)
                keep=x.start() if x else len(line)-1
                out.append(line[:keep].rstrip());line=line[keep:]+tok
            else:
                out.append(line.rstrip());line=tok.lstrip()
        out.append(line.rstrip())
    return [line for line in out if line]

class Sheet:
    def __init__(self,section='',title='',side='',level=1,accent=blue,bookmark=True):
        self.page=doc.new_page(width=W,height=H)
        self.n=len(doc)
        self.accent=accent
        pages.append(self)
        if not section:return
        if bookmark:contents.append([level,title,self.n])
        self.rect(M,26,5.5,12,accent,2.6)
        self.text(M+13,36.5,'小约的项目课',10.3,ink,True)
        self.text(M+89,36.5,'/  '+section,10,accent,True)
        self.text(R,36.5,side,10,gray,False,'right')
        self.line(M,48,R,48)
        self.text(M,87,title,23.4,ink,True,maxw=A)
        self.line(M,795,R,795)
        self.text(M,815,'知序     信息系统项目管理师    /    第 4 版学习路线',9,gray)
        self.text(R-39,815,'回到目录',9,blue,True,'right')
        self.go(R-101,798,70,23,2)
        self.text(R,815,'%02d'%self.n,10.5,ink,True,'right')
    def rect(self,x,y,w,h,c,r=0,stroke=None,thick=.65):
        if w<=0 or h<=0:raise ValueError((self.n,x,y,w,h))
        r=min(r,min(w,h)*.49)
        self.page.draw_rect(fitz.Rect(x,y,x+w,y+h),color=color(stroke),width=thick,fill=color(c),
            radius=(r/w,r/h)if r>0 else None)
    def line(self,x,y,x2,y2,c=rule,w=.64):
        self.page.draw_line((x,y),(x2,y2),color=color(c),width=w)
    def dot(self,x,y,r,c):self.page.draw_circle((x,y),r,color=None,fill=color(c))
    def text(self,x,y,s,size=11,c=ink,b=False,align='left',maxw=None):
        s=trim(s)
        extent=width(s,size,b)
        if maxw is not None and extent>maxw+.4:raise ValueError((self.n,s,extent,maxw))
        if align=='right':x-=extent
        if align=='center':x-=extent/2
        if x<1 or x+extent>W-.5 or y>H-3 or y-size<0:raise ValueError((self.n,'出界',s,x+extent,y))
        printed[self.n].append((x,y,s,size,c,bold(b)))
        return x+extent
    def para(self,x,y,s,w=A,size=11,c=ink,b=False,lead=17.8,limit=0):
        ls=rows(s,size,w,b)
        if limit and len(ls)>limit:raise ValueError((self.n,'行数超限',len(ls),s))
        for line in ls:
            self.text(x,y,line,size,c,b,maxw=w+.5);y+=lead
        return y
    def label(self,x,y,t,accent=None):
        self.rect(x,y-10,4.2,11,accent or self.accent,2)
        self.text(x+10.5,y,t,12,accent or self.accent,True)
    def tag(self,x,y,t,col=blue,bg=sky,w=0,size=10):
        tw=w or width(t,size,True)+20
        self.rect(x,y,tw,23,bg,8)
        self.text(x+tw/2,y+15.65,t,size,col,True,'center',tw-6)
        return tw
    def art(self,name,x,y,w,h=None):
        if not h:h=w*9/16
        self.page.insert_image(fitz.Rect(x,y,x+w,y+h),filename=str(TMP/(name+'.png')))
    def checkbox(self,x,y,key,label):
        if key in checks:raise ValueError(key)
        w=fitz.Widget()
        w.rect=fitz.Rect(x,y,x+12,y+12)
        w.field_type=fitz.PDF_WIDGET_TYPE_CHECKBOX;w.field_name=key
        w.field_label=label;w.field_value=False
        w.border_color=color('#7697AE');w.fill_color=color(white)
        w.text_color=color(blue);w.text_fontsize=10;w.border_width=.9
        self.page.add_widget(w);checks.append(key)
    def request(self,x,y,w,h,addr):
        web.append((self.n,(x,y,x+w,y+h),base+'#'+addr))
    def go(self,x,y,w,h,page):
        internal.append((self.n,(x,y,x+w,y+h),page))
    def qr(self,x,y,w,target):
        addr=base+'#'+target
        code=QRCode(None,QRErrorCorrectLevel.M);code.addData(addr);code.make()
        n=code.getModuleCount();scale=w/(n+8)
        self.rect(x,y,w,w,white)
        # 相邻的黑模块连成一条实心矢量，四边各留四个模块的静区。
        shape=self.page.new_shape()
        for r in range(n):
            i=0
            while i<n:
                if not code.isDark(r,i):i+=1;continue
                j=i+1
                while j<n and code.isDark(r,j):j+=1
                shape.draw_rect(fitz.Rect(x+(4+i)*scale,y+(4+r)*scale,x+(4+j)*scale+.01,y+(5+r)*scale+.01));i=j
        shape.finish(fill=color(ink),color=None);shape.commit()
        qr_targets[self.n]=(addr,[x,y,w]);self.request(x,y,w,w,target)
    def rules(self,start,ymax,dy=23.8,x=M,w=A):
        y=start
        while y<=ymax+.01:
            self.line(x,y,x+w,y,rule,.6);y+=dy
        return y
    def number(self,n,x,y,c=None):
        self.dot(x,y-4.3,9.2,c or self.accent)
        self.text(x,y-.6,str(n),9.7,white,True,'center')
    def back(self,k,x,y,right=True):
        u=units[k]
        w='第 '+u['film']+' 集   '+mmss(u['at'])
        self.text(x,y,w,9.8,blue,True,'right' if right else 'left')
        self.request(x-(91 if right else 0),y-14,93,18,'unit/'+k)
    def heading(self,text,y=112):
        self.para(M,y,text,A,11.25,gray,False,18.4,2)
    def finish(self,y):
        if y>786.5:raise ValueError((self.n,'下边距不足',y))
        seen.append((self.n,round(y,1)))

def cover():
    p=Sheet()
    p.rect(0,0,W,280,'#DDF1FA')
    p.art('banner',0,232,W)
    p.rect(0,565,W,277,white)
    p.text(M,47,'知序    /    信息系统项目管理师',12,blue,True)
    p.text(R,47,'第 4 版  ·  学习手册',12,blue,True,'right')
    p.text(M-2,122,'小约的项目课',44,ink,True)
    p.text(M,171,'三家图书馆，十二周，一张预约单',20,ink,True)
    p.text(M,205,'从二十分钟到五分钟，读者少等的时间从哪里来？',13.3,gray)
    p.rect(M,580,A,64,mist,13)
    for j,(n,s,t)in enumerate([('10','个阶段','沿项目推进'),('75','集主线','另有 1 集选修'),('24','章教材','可按章节复习'),('10','份实作','含参考解法')]):
        x=M+(j+.5)*A/4
        if j:p.line(M+j*A/4,594,M+j*A/4,630)
        p.text(x,607,n+' '+s,14.8,ink,True,'center');p.text(x,627,t,10.1,gray,False,'center')
    p.text(M,685,'先做一次决定，再听讲解',16,ink,True)
    p.para(M,713,'在清单上勾掉学过的集数。每个阶段写一份短记录，完成后翻到手册后半部分核对。点击蓝色片名，或扫描页面里的课堂码，就能回到视频。',A-81,11.45,gray,False,19,3)
    p.qr(R-73,665,76,'film/01/0')
    p.text(R-35,754,'从第 01 集开始',9.6,blue,True,'center')
    p.line(M,775,R,775)
    p.text(M,803,'姓名',10.5,gray,True);p.line(74,806,258,806)
    p.text(306,803,'开始日期',10.5,gray,True);p.line(369,806,R,806)
    contents.append([1,'小约的项目课',1])
    p.finish(775)
def directory():
    p=Sheet('路线与目录','从结果倒推每一步','点蓝色文字跳转')
    p.heading('先沿路线学习，再按章回看。勾选会留在你保存的 PDF 副本里，课堂里的进度单独记录。')
    p.rect(M,135,A,79,sky,9)
    p.text(M+15,159,'第 01 集先想想',12,blue,True)
    p.text(M+15,182,'系统按期上线了，读者还是要排队。',12,ink,True)
    p.text(M+15,201,'作为项目经理，你需要收集哪些证据，才能说这件事做成了？',10.9,ink)
    p.art('mark',R-135,135,139,78)
    p.label(M,244,'按阶段学习')
    p.text(R,244,'页码均为本手册页码',9.5,gray,False,'right')
    xcols=[M+5,M+42,M+205,M+294,M+370,M+455]
    for x,s in zip(xcols,['阶段','项目主线','集号','清单','实作','参考解法']):p.text(x,271,s,10,gray,True)
    for i,s in enumerate(stages[:10]):
        f=[f for f in films if f['stage']==i+1];y=297+i*26.6
        p.line(M,y-17,R,y-17)
        p.text(xcols[0],y,'%02d'%(i+1),10.8,green,True)
        p.text(xcols[1],y,s['name'],11.1,ink,True)
        p.text(xcols[2],y,f[0]['id']+' - '+f[-1]['id'],10.6,gray)
        for x,n in zip(xcols[3:],[3+i*2,4+i*2,25+i]):
            p.text(x,y,'第 '+str(n)+' 页',10.5,blue,True)
            p.go(x-4,y-15,63,21,n)
    p.label(M,581,'推演与速查')
    for i,(name,num)in enumerate([('毕业推演',23),('英文验收邮件',24),('两则推演解法',35),('49 个过程',36),('八个绩效域',38),('按 24 章找视频',39),('工期与投资',41),('挣值与预测',42),('回看记录',43),('带回自己的项目',44)]):
        x=M+i%2*267;y=610+i//2*23.8
        p.text(x,y,name,10.8,ink,True);p.text(x+223,y,'第 '+str(num)+' 页',10.4,blue,True,'right')
        p.go(x-1,y-14,232,19,num)
    p.rect(M,731,A,46,mist,8)
    p.para(M+12,750,'视频来自私人课堂，访问需有对应权限。离线观看时，请按集号、片内分秒和字幕查找。题目采用各页给定的数据，计算过程保留精度，最后再按题意取舍。',A-24,10.1,gray,False,15.5,2)
    p.finish(777)

prompts=[
 ('交付和收益分开看','假设系统已上线，但高峰平均仍等 8 分钟。分别写一句能由交付记录和等候样本支持的结论。'),
 ('今天是否值得投入','写出谁有权决定、需要比较的两个方案，以及一项可能推翻立项建议的证据。'),
 ('把一句抱怨变成可核验的承诺','一位读者说“消息可靠些就好了”。写一个可以观测的条件，再说明谁决定它算不算通过。'),
 ('先算总量，再查资源约束','两条路径同时开工时，哪件事会让较短的那条反而拖住整个项目？写下应先检查的两项记录。'),
 ('决定事前要花多少钱','写出一件可能发生的事和一件已经发生的事。各自要留下什么记录？谁来处理？'),
 ('顺着一笔预约走完系统','从读者按下按钮到柜员取出书，画出信息经过的三个位置。每个位置各标一种出错后果。'),
 ('让下一次检查少发现一个问题','给一次高峰错发通知安排三项行动。分别写出临时止损、消除原因和确认改进有效的做法。'),
 ('保留原来的比较依据','出现偏差后，哪些行动属于按计划纠偏？什么时候必须提交变更？各举一个三馆的例子。'),
 ('除了平均数，还需要什么','用两个绩效域复核同一个结果。分别写出一条能支持结论的证据，再写一条可能推翻它的证据。'),
 ('让第二家馆用得上经验','如果只给新馆交付一个文档包，会遗漏哪些判断？列出两个成立条件和一种验证办法。')
]
def checklist(i):
    n=i+1;s=stages[i];t=tasks[i]
    films_here=[f for f in films if f['stage']==n];first=films_here[0]['id'];last=films_here[-1]['id']
    mins=round(sum(f['duration']for f in films_here)/60)
    p=Sheet('阶段 %02d    /    观看清单'%n,s['name'],f'第 {first} - {last} 集    /    约 {mins} 分钟')
    p.heading(s['goal'])
    p.art('case'+str(n),M,134,123)
    p.text(M+138,156,s['prompt']+'？',13.1,ink,True,maxw=293)
    p.para(M+138,178,'先回答片头问题。看完后，试着用自己的话解释片尾关系图，能讲清楚了再勾选。',277,10.4,gray,False,16.1,2)
    p.qr(R-72,132,71,'stage/'+str(n))
    y=231
    p.text(M,y,'已学',9.4,gray,True);p.text(M+36,y,'集号与片名',9.6,gray,True)
    p.text(M+227,y,'先想一想',9.6,gray,True);p.text(R,y,'时长',9.6,gray,True,'right')
    rh=min(44,336/len(films_here))
    for j,f in enumerate(films_here):
        y0=241+j*rh;y=y0+rh*.5+3.95
        p.line(M,y0,R,y0)
        p.checkbox(M+4,y-10,'film'+f['id'],f['id']+' '+f['title'])
        p.text(M+36,y,f['id'],10.15,ink,True)
        p.text(M+57,y,f['title'],11.1,blue,True,maxw=164)
        p.request(M+28,y0+2,194,rh-4,'film/'+f['id']+'/0')
        p.text(M+227,y,f['question'],10.45,ink,maxw=A-269)
        p.text(R,y,mmss(f['duration']),10.1,gray,False,'right')
    bottom=241+len(films_here)*rh
    p.line(M,bottom,R,bottom)
    y=bottom+32
    h,question=prompts[i];p.label(M,y,h)
    y=p.para(M,y+23,question,A,11.25,ink,False,17.6,2)
    p.rules(y+17,696,23)
    p.rect(M,720,A,54,ice,9)
    p.text(M+14,742,'接着做  ·  '+t['sheet'],12,green,True)
    p.text(M+14,761,t['title'],10.4,ink)
    p.text(R-13,752,'翻到第 '+str(p.n+1)+' 页',11,green,True,'right')
    p.go(M,720,A,54,p.n+1)
    p.finish(774)
def table(p,items,y,widths=None,rh=22.5,size=10.7):
    w=widths or [A/len(items[0])]*len(items[0])
    assert abs(sum(w)-A)<.1
    for i,row in enumerate(items):
        x=M
        if i==0 or i%2==0:p.rect(M,y,A,rh,sky if not i else mist)
        for col,(s,cell)in enumerate(zip(row,w)):
            if col:p.line(x,y+2,x,y+rh-2,'#D6E4EC',.6)
            p.text(x+10,y+rh/2+size*.35,s,size,blue if not i else ink,not i,maxw=cell-17)
            x+=cell
        y+=rh
    p.line(M,y,R,y)
    return y
def boxq(p,idx,q,y):
    text,ans,opt,why,k=q
    p.number(idx+1,M+9,y)
    if isinstance(opt,list):
        y=p.para(M+28,y,text,A-31,11.2,ink,True,17,1)-.5
        labels=['A','B','C']
        for j,w in enumerate(opt):
            p.text(M+30,y,labels[j],10.35,green,True)
            p.text(M+49,y,w,10.4,ink,maxw=A-52)
            y+=15.8
        y+=3
    else:
        y=p.para(M+28,y,text,A-135,11.05,ink,True,16.1,2)
        p.line(R-92,y-13,R-31,y-13,gray,.68)
        p.text(R-26,y-16,opt,10.1,gray,maxw=26)
        y+=10.4
    return y
def prompt(i):
    t=tasks[i];n=i+1
    p=Sheet('阶段 %02d    /    写下决定'%n,t['title'],'独立练习    /    参考解法见第 '+str(25+i)+' 页',2,green)
    y=p.para(M,112,t['intro'],A,11.2,gray,False,18,2)+4
    y=table(p,t['rows'],y,rh=21.65)
    p.label(M,y+24,'先判断，再计算')
    p.text(R,y+24,'计算填数值，选择题圈出字母',9.7,gray,False,'right')
    y+=48
    for j,q in enumerate(t['checks']):y=boxq(p,j,q,y)
    y+=6
    p.label(M,y,'我的'+t['sheet'])
    y=p.para(M,y+22,t['brief'],A,11.2,ink,False,17.25,2)
    left=663-y
    assert left>75,(p.n,'手写空间不足',left)
    step=left/max(3,int(left/24))
    p.rules(y+step,664,step)
    p.rect(M,686,A,88,ice,10)
    p.text(M+14,708,'换个条件',11.5,green,True)
    p.text(M+14,731,t['transfer'],10.65,ink,maxw=A-29)
    p.line(M+14,760,R-14,760,'#9ECBC6')
    p.go(R-142,23,146,19,25+i)
    p.finish(774)
def solution(i):
    n=i+1;t=tasks[i]
    p=Sheet('参考解法    /    阶段 %02d'%n,t['sheet'],'原题见第 '+str(4+2*i)+' 页    /    点击时间回看',1 if i==0 else 2,green)
    p.go(R-160,23,165,20,4+2*i)
    p.heading(t['title']+'。请先核对所用数据，再看结论和理由。' if t['title'][-1]not in '？！。' else t['title']+'请先核对所用数据，再看结论和理由。')
    y=150
    for j,q in enumerate(t['checks']):
        h,ans,opt,why,k=q
        answer='ABC'[ans]+'　'+str(opt[ans]) if isinstance(opt,list) else str(ans)+(' '+opt if opt else '')
        p.number(j+1,M+9,y)
        p.text(M+28,y,answer,11.7,ink,True,maxw=A-130)
        p.back(k,R,y)
        y=p.para(M+28,y+20,why,A-31,10.8,gray,False,16.9,3)+13
    y=max(335,y+2)
    lines=rows(t['model'],11.3,A-31)
    height=52+len(lines)*18.7
    p.rect(M,y,A,height,mist,11)
    p.text(M+15,y+24,'一种可交付的写法',12.2,blue,True)
    y=p.para(M+15,y+47,t['model'],A-31,11.3,ink,False,18.7,4)+19
    p.label(M,y,'我的文稿写清楚了吗')
    for j,v in enumerate(t['rubric']):
        y+=22;key='review%02d-%d'%(n,j+1)
        p.checkbox(M+3,y-10,key,t['sheet']+' · '+v)
        p.text(M+26,y,v,10.9,ink)
    y+=30;p.label(M,y,'条件变了，答案怎样变')
    y=p.para(M,y+23,t['note'],A,10.95,ink,False,17.1,3)
    p.finish(y+5)
    if y<711:
        p.text(M,y+18,'我会改写的一句话',10.1,gray,True)
        p.rules(y+44,776,23)
def note_question(p,n,label,sub,y,until):
    p.number(n,M+10,y)
    p.text(M+29,y,label,12.2,ink,True,maxw=A-30)
    y=p.para(M+29,y+21,sub,A-30,11,gray,False,17.7,3)
    p.rules(y+16,until,23,x=M+29,w=A-29)
def final_test():
    p=Sheet('综合练习    /    第 75 集','交接前，你能签字吗','先独立作答    /    第 35 页核对')
    p.heading('请使用第 75 集的三馆项目记录。预算单位为万元，答完再打开视频，检查自己的判断。')
    p.go(R-168,23,171,20,35)
    p.rect(M,137,A,83,sky,9)
    p.text(M+13,161,'交接会议记录',11.7,blue,True)
    p.para(M+13,183,'第 6 周，计划完成 30，实做工作按预算计价为 24，实花 27。第 12 周，有人建议用管理储备加一个推荐功能。当天高峰抽到 100 位读者，合计等候 460 分钟。',A-30,10.9,ink,False,17.4,2)
    note_question(p,1,'当周项目是快还是慢，贵还是省？','列出 PV、EV、AC，算出两项偏差和两个绩效指数。进度偏差能否直接换算成延误天数？',252,384)
    note_question(p,2,'项目预算 66 万，成本基准 60 万，推荐功能能否直接开工？','根据已批准的范围、权限和预算边界，说出你的处理顺序。至少写一条对读者有影响的风险。',414,546)
    note_question(p,3,'三家馆的承诺兑现了吗？','算平均等候时间。写明这个数字能支持的结论，再写两项必须复核的条件，最后列出交接对象和复测时间。',575,706)
    p.checkbox(M+4,744,'final-case','我已独立写出三项判断')
    p.text(M+24,754,'我已独立写出三项判断',11,ink,True)
    p.text(R,754,'看第 75 集  ·  毕业推演',11.5,blue,True,'right')
    p.request(R-160,733,160,35,'film/75/0')
    p.finish(766)
    p=Sheet('选修    /    第 76 集','验收邮件里的三个动作','职业判断与专业英语')
    p.heading('供货商要求先签收，之后再补缺陷记录。读邮件，找出责任人、动作和时间限制。')
    p.rect(M,137,A,114,mist,10)
    for i,t in enumerate(('The vendor shall fix the defect before retesting.','Do not accept the delivery yet.','We may review the evidence after the test.')):
        p.text(M+16,166+i*31,t,13,ink,True)
    note_question(p,1,'谁必须先做什么？','圈出 shall 和 before，按先后顺序写下三个动作。谁有权接受交付成果？',284,381)
    note_question(p,2,'暂不接受和永久拒绝有什么区别？','结合 yet 和 may，写出当前结论和改变该结论还需要的证据。',411,511)
    note_question(p,3,'如果缺陷还会暴露读者的个人信息，怎样处理？','写出立即措施、报告范围、记录方式和回避条件。用一至两句英文向供货商说明下一步。',542,697)
    p.checkbox(M+4,744,'film76','我已完成第 76 集')
    p.text(M+24,754,'我已核对英文回信和职业判断',11,ink,True)
    p.text(R,754,'看第 76 集  ·  英文验收邮件',11.5,blue,True,'right')
    p.request(R-177,733,177,35,'film/76/0')
    p.finish(766)

def closing_notes():
    p=Sheet('综合练习    /    参考解法','三家馆，能交接了吗','核对第 23、24 页',accent=green)
    p.heading('先核对判断，再检查自己的理由。如果给定条件改变，哪一项结论必须跟着变？')
    p.label(M,151,'第 75 集    /    从进度走到收益')
    p.text(R,151,'重做毕业推演',10.6,blue,True,'right')
    p.go(R-90,135,93,20,23)
    y=184
    for i,(head,body)in enumerate([
        ('先找出两个偏差','PV 为 30，EV 为 24，AC 为 27，单位都是万元。SV = 24 − 30 = −6，CV = 24 − 27 = −3。SPI 为 0.80，CPI 约为 0.89，说明完成的工作少于计划，且成本超支。不能直接把 6 万元换成天数，需要查关键路径、剩余工期和时差。'),
        ('新增推荐功能先走变更程序','管理储备为 66 − 60 = 6 万元，在成本基准之外，不能拿来直接支付未批准的新范围。先登记请求，评估工期、成本、收益和借阅记录的使用风险，交有权人审议。批准后更新相应基准和计划，通知相关方，再安排实施。'),
        ('分开判断交付和收益','样本平均为 460 ÷ 100 = 4.6 分钟，符合 5 分钟目标。还需查看三馆各自的高峰样本、排队起止点、未完成的取书和长尾等待。由授权代表按验收标准确认交付，向运维移交值班、故障与回退资料。约定下月由业务负责人按同一口径复测。')
    ]):
        p.number(i+1,M+10,y);p.text(M+29,y,head,11.9,ink,True)
        y=p.para(M+29,y+20,body,A-29,10.9,ink,False,17.8,4)+17
    p.line(M,y-8,R,y-8)
    p.label(M,y+18,'第 76 集    /    先修复，再复测')
    p.text(R,y+18,'重读验收邮件',10.6,blue,True,'right');p.go(R-93,y+3,96,20,24)
    y=p.para(M,y+45,'shall 指供货商必须修复。before 指修复在复测之前。yet 表示目前暂不接受，may 仅说明复测后可以审查证据。保留缺陷单、复测结果和审批记录。是否验收由合同约定的授权人决定。',A,11,ink,False,17.8,3)+8
    y=p.para(M,y,'若涉及个人信息，立即限制暴露路径，按制度报告并妥善保全证据。只向必要人员提供脱敏信息。存在利益冲突时主动披露并回避相关判断。',A,11,ink,False,17.8,3)+5
    p.rect(M,y,A,66,ice,9)
    p.text(M+14,y+25,'Please fix the defect before retesting and send us the test results.',11.9,green,True)
    p.text(M+14,y+46,'We will review the evidence before making an acceptance decision.',11.9,green,True)
    p.finish(y+66)

def processes(i):
    start,end=[(0,26),(26,49)][i]
    p=Sheet('复习索引    /    第 8 至 17 章',['过程 01 至 26','过程 27 至 49'][i],['整合、范围、进度、成本、质量','资源、沟通、风险、采购、干系人'][i])
    p.heading('从一项决策出发，问它需要什么、用什么方法、留下什么。蓝字依次标出集号和片内分秒。')
    xs=[M+7,M+36,M+82,M+194,M+257,M+348,M+438]
    p.rect(M,135,A,27,ink,5)
    for x,s in zip(xs,['编号','小节','过程名称','过程组','输入','工具与技术','输出']):p.text(x,153,s,10,white,True)
    last=0
    for j,q in enumerate(payload['processes'][start:end]):
        y=179+21.6*j
        if j%2==0:p.rect(M,y-14.9,A,21.6,mist)
        if j and last!=q['chapter']:p.line(M,y-15,R,y-15,'#8DAABF',.95)
        last=q['chapter']
        for k,val in enumerate([q['id'],q['section'],q['title'],q['group']]):
            p.text(xs[k],y,val,10.2,green if k==0 else (gray if k!=2 else ink),k in [0,2],maxw=xs[k+1]-xs[k]-3)
        for k,(f,t)in enumerate(q['times']):
            x=xs[k+4]
            p.text(x,y,f+'  /  '+mmss(t),10.4,blue,True,maxw=75)
            p.request(x-4,y-14,75,19,'film/'+f+'/'+str(t))
    p.line(M,y+7,R,y+7)
    if not i:
        p.text(M,y+34,'如何使用',11.2,green,True)
        p.para(M+64,y+34,'例如看“制定项目章程”时，先找到商业文件，再想谁提供专业判断，最后找出能授权项目经理的文件。三处时间都可以直接点开。',A-68,10.5,ink,False,16.4,2)
        p.finish(y+54)
    else:
        p.label(M,y+44,'找一对容易混淆的过程，写下各自的用途')
        p.rules(y+74,774,23)
        p.finish(774)
def performance():
    p=Sheet('复习索引    /    第 18 章','八个绩效域怎样放在一起看','从目标检查证据')
    p.heading('遇到同一个取书故障，不同绩效域会问不同的问题。以下是三馆案例的观察示例，点时间可回看该域的预期目标和检查方法。')
    rows=[
      ('柜员和读者是否认可新流程？','访谈两类使用者，核对试用记录和异议处理结果。'),
      ('异常订单到谁手里，谁能作决定？','让值班团队走一遍异常处理，观察是否有人接手。'),
      ('哪些规则先明确，哪些交互先试用？','对照合规要求、迭代节奏和反馈记录，说明如何选择。'),
      ('读卡器晚到一周，三馆安排如何变化？','用更新后的依赖关系和人员日历解释交付日期。'),
      ('重复扫码为什么一直没人处理？','查问题日志、交接记录和等待时间，找出阻塞点。'),
      ('系统能出单，读者能顺利拿到书吗？','核对验收标准，再跟一笔订单走到实际取书。'),
      ('显示四分钟，为什么还有人等了半小时？','复核取样口径、分馆数据、高分位数和未成功订单。'),
      ('网络中断时，现场准备怎么取书？','检查预警条件、备用方案、责任人和演练结果。')]
    assert len(rows)==len(payload['domains'])==8
    for j,((title,idea),d)in enumerate(zip(rows,payload['domains'])):
        y=160+j*72
        p.rect(M,y,A,63,sky if j%2==0 else mist,8)
        p.text(M+11,y+22,d['section']+'   '+d['title'],11.7,blue,True)
        p.text(R-122,y+22,str(d['total'])+' 项目标',10.1,gray,False,'right')
        p.back(d['code'],R-13,y+22)
        p.text(M+11,y+44,title,10.4,ink,True,maxw=227)
        p.text(M+245,y+44,idea,10.1,ink,maxw=A-252)
    p.text(M,766,'综合检查    /    “平均达标”能否证明交付、干系人和度量三个方面都没问题？',10.8,green,True)
    p.finish(771)

def locate(i):
    p=Sheet('复习索引    /    第 4 版',['从第 1 至 12 章找视频','从第 13 至 24 章找视频'][i],'章号对应教材，集号对应学习路线')
    p.heading('学习路线按决策顺序安排，同一章会在不同情境里出现。蓝色集号直达该集涉及本章的首个片段。学习项数包含章末练习。')
    p.rect(M,154,A,28,ink,6)
    for x,t in [(10,'章'),(52,'教材主题'),(205,'学习项'),(274,'视频集号')]:p.text(M+x,173,t,10.8,white,True)
    for j,d in enumerate(data['toc'][i*12:i*12+12]):
        sub=[(k,units[k])for k in d['units']]
        found=sorted(set(u['film'] for _,u in sub))
        y=210+j*43
        if j%2==0:p.rect(M,y-26,A,43,mist)
        p.text(M+10,y,str(d['n']).zfill(2),11.5,green,True)
        p.text(M+52,y,d['name'],11.5,ink,True,maxw=147)
        p.text(M+218,y,len(sub),11,gray,True,'center')
        assert len(found)<=7
        for n,f in enumerate(found):
            x=M+280+n*33
            k=min(((k,u) for k,u in sub if u['film']==f),key=lambda row:row[1]['at'])[0]
            p.text(x,y,f,11.45,blue,True,'center')
            p.request(x-15,y-21,30,33,'unit/'+k)
    p.line(M,y+17,R,y+17)
    p.label(M,735,'在课堂中继续查找')
    if i==0:
        p.text(M,761,'按页码查，或在搜索框输入小节号、术语和字幕原话。',10.8,ink)
        p.text(R-4,761,'打开教材目录',11,blue,True,'right')
        p.request(R-101,739,101,34,'book')
    else:
        for j,(t,target)in enumerate([('49 个过程','processes'),('八个绩效域','domains'),('图表索引','atlas'),('三馆实作','practice')]):
            p.text(M+2+j*132,761,t,11,blue,True)
            p.request(M+j*132,743,96,27,target)
    p.finish(769)
def boxes(p,rows):
    for j,(name,code,cause,ans)in enumerate(rows):
        y=147+j*205
        p.rect(M,y,A,186,mist,9)
        p.text(M+15,y+27,name,12.6,ink,True)
        p.back(code,R-13,y+27)
        pos=p.para(M+15,y+52,cause,A-30,11,ink,False,18,3)
        p.rules(max(pos+6,y+97),y+97,23,M+16,A-32)
        p.line(M+15,y+113,R-15,y+113)
        p.para(M+15,y+132,ans,A-30,10.9,green,False,17.6,3)
    p.finish(y+186)
def formulas():
    p=Sheet('专项训练    /    计算','工期与投资，先看条件','每题先遮住下方解法')
    p.heading('每组数据均为独立练习。写出公式后再代数，标清单位。压缩工期前，先检查有几条关键路径。')
    boxes(p,[
      ('两条路汇合后才能测试','10.7.2','需求分析耗时 2 天，之后并行做配置 4 天和联调 6 天，二者结束后测试 3 天。假设没有资源约束，最早几天做完？把配置缩短 1 天有用吗？','最早工期为 2 + max(4, 6) + 3 = 11 天。联调所在路径控制完工日。配置有 2 天总时差，只缩短配置不会提前完工。若联调缩短 2 天，两条路径都变成关键路径。'),
      ('每晚能做多少事','13.4.1','每位熟练查验员每小时能查 75 册，可用窗口为 3 小时，目标是 1,080 册。假设一人一机且能并行，最少需要几人？只有 4 台机器时还差多少册？','每人每晚能查 225 册。1,080 ÷ 225 = 4.8，人数向上取整为 5。只有 4 台时能查 900 册，还差 180 册。再加人也无法突破设备瓶颈，应协调设备、时间或批次。'),
      ('两笔回款，能收回投资吗','21.1.2','现在投入 10 万元，之后两年每年末各净流入 6 万元，无残值，年折现率 10%。先估计净现值的正负，再给出建议。能否把两笔钱都只折现一年？','NPV = −10 + 6 ÷ 1.1 + 6 ÷ (1.1 × 1.1) ≈ 0.41 万元。净现值为正。第二笔晚一年到，应多折现一期。财务上通过本项判断，还需复核可实施性、风险和资金约束。')
    ])
    p=Sheet('专项训练    /    计算','挣值与预测，条件变了怎么办','每题先遮住下方解法')
    p.heading('单位均为万元。假设完工预算 BAC 为 60，当前 PV 为 30，EV 为 24，AC 为 27。以下三种判断使用同一组数据。')
    boxes(p,[
      ('先写出三个数代表什么','11.6.1','PV、EV、AC 中，哪个代表已完成工作按预算计量的价值？以同一个数为起点，分别求出进度偏差与成本偏差。','EV 是已完成工作的预算价值。SV = EV − PV = −6，CV = EV − AC = −3。计划做了多少与实际花了多少不能直接比较，要用已完成的工作把两者联系起来。'),
      ('返工原因已消除，剩下按预算完成','11.6.3','假设超支全部来自一次性返工，后续可以按预算效率完成。还要花多少？预计完工成本 EAC 和完工偏差 VAC 分别是多少？','剩余工作预算为 60 − 24 = 36，按假设 ETC 为 36。EAC = 27 + 36 = 63。VAC = 60 − 63 = −3，预计超支 3。发生过的返工成本仍需计入。'),
      ('若低效率继续维持','11.6.2','现在换个假设，当前成本效率会持续到完工。重新算 EAC。若仍想守住原来的 60 万元，剩余工作的目标效率要达到多少？','CPI = 24 ÷ 27。EAC = BAC ÷ CPI = 67.5。以 BAC 为目标，TCPI = (60 − 24) ÷ (60 − 27) ≈ 1.09。目标高于当前约 0.89 的效率，需要拿出可信的改进方案。')
    ])
def revisit():
    p=Sheet('我的学习记录','把错题改成下一次的判断','可复印使用',accent=green)
    p.heading('先听清题目中的限制，再记录自己漏掉的条件。回看时，从空白处重写答案，用另一组数字或场景再试一次。')
    for j,(code,tag,ans)in enumerate([
        ('13.4.1','查验人数','先检查工位能否并行，再核对人、机和时间。第 41 页可验算。'),
        ('23.1.2','岗位职责','分清增加工作种类和扩大决策权限。再补上交接与升级规则。')]):
        y=152+55*j
        p.rect(M,y,A,45,ice,7)
        p.text(M+13,y+19,tag,11.2,green,True)
        p.text(M+85,y+19,'限时练习时可暂停作答',10.3,gray)
        p.back(code,R-14,y+19)
        p.text(M+13,y+35,ans,10.5,ink)
    p.label(M,286,'三次回看')
    for n in range(3):
        y=324+153*n
        p.number(n+1,M+11,y)
        p.text(M+34,y,'日期',10.6,ink,True);p.line(M+62,y+3,M+160,y+3)
        p.text(M+175,y,'集号与分秒',10.6,ink,True);p.line(M+239,y+3,M+334,y+3)
        p.text(M+349,y,'再次验证日期',10.6,ink,True);p.line(M+422,y+3,R,y+3)
        for j,s in enumerate(['我漏掉的条件','用一句话纠正','换个情境再判断']):
            p.text(M+6,y+37+32*j,s,10.7,gray)
            p.line(M+97,y+41+32*j,R,y+41+32*j)
    p.text(M,770,'在网页里还可以收藏时间点，写下理由，将笔记与三馆实作一起导出。',10.6,green,True)
    p.finish(776)
    p=Sheet('项目迁移','回到你自己的一个项目','可复印使用',accent=green)
    p.heading('换掉图书馆，保留推理方法。可以选一次报销流程改造、一套门诊预约系统或你熟悉的项目。请使用虚构或脱敏数据。')
    for j,(title,detail)in enumerate([
        ('谁会受益','写清服务对象、目前处境和目标。怎样计时或计数，才有办法复测？'),
        ('为什么选择这个方案','给出备选做法、资源上限和关键假设。什么新证据会让你改主意？'),
        ('准备交付什么','列出一项可验收的成果、验收标准、批准人，以及一项暂时不做的需求。'),
        ('出现偏差后怎么办','写一个风险触发条件、一个已发生的问题。两者由谁处理，何时需要变更？'),
        ('谁接手，什么时候复核','交接哪些资料？业务收益由谁在何时复测？如果没有改善，下一步找谁？')]):
        y=173+114*j
        p.number(j+1,M+11,y);p.text(M+30,y,title,12.2,ink,True)
        p.text(M+30,y+19,detail,10.8,gray,maxw=A-32)
        p.rules(y+48,y+76,26,x=M+30,w=A-30)
    p.rect(M,731,A,47,sky,8)
    p.text(M+13,751,'最后，合上手册。',11.3,blue,True)
    p.text(M+13,767,'把这个项目讲给一位不熟悉它的人听，让对方复述目标、决定和检验方法。',10.5,ink)
    p.finish(779)

def build():
    cover();directory()
    for i in range(10):checklist(i);prompt(i)
    final_test()
    for i in range(10):solution(i)
    closing_notes();processes(0);processes(1);performance();locate(0);locate(1);formulas();revisit()
    assert len(doc)==len(contents)==len(seen)==44
    assert len(checks)==107

def assemble(title='小约的项目课 · 学习手册',subject='信息系统项目管理师  ·  第 4 版  ·  十个阶段与三馆实作',
             output=None,allowed=None):
    doc.set_metadata(dict(title=title,author='知序',subject=subject,keywords='信息系统项目管理师, 信息系统项目管理, 三馆实作, 小约'))
    doc.set_toc(contents)
    fontdata={}
    for alias in 'RB':
        text=''.join(s for page in printed.values()for x,y,s,size,c,b in page if b==alias)
        font=TTFont(FONTS/('SC-'+('Bold'if alias=='B'else 'Regular')+'.otf'),recalcTimestamp=False)
        missing=set(text)-set(map(chr,font.getBestCmap()))
        if missing:raise ValueError((alias,missing))
        options=subset.Options(retain_gids=True,hinting=False,layout_features=[])
        sub=subset.Subsetter(options);sub.populate(text=text);sub.subset(font)
        buf=io.BytesIO();font.save(buf);font.close();fontdata[alias]=buf.getvalue()
    for n,page in enumerate(doc,1):
        for alias in 'RB':page.insert_font(fontname='SC'+alias,fontbuffer=fontdata[alias])
        sh=page.new_shape()
        for x,y,s,size,c,b in printed[n]:
            sh.insert_text(fitz.Point(x,y),s,fontsize=size,fontname='SC'+b,color=color(c))
        sh.commit()
    length={f['id']:f['duration']for f in films}
    for n,r,uri in web:
        assert uri.startswith(base+'#')
        dest=uri.split('#')[1].split('/')
        if allowed is not None:assert uri.split('#')[1] in allowed,uri
        elif dest[0]=='unit':assert dest[1] in units
        elif dest[0]=='film':assert 0<=float(dest[2])<length[dest[1]]
        elif dest[0]=='stage':assert 1<=int(dest[1])<=10
        else:assert dest[0] in {'processes','domains','atlas','book','practice'}
        doc[n-1].insert_link(dict(kind=fitz.LINK_URI,uri=uri,**{'from':fitz.Rect(r)}))
    for n,r,target in internal:
        assert 1<=target<=len(doc)
        doc[n-1].insert_link(dict(kind=fitz.LINK_GOTO,page=target-1,to=fitz.Point(0,0),**{'from':fitz.Rect(r)}))
    if output is None:output=TMP/'workbook.pdf'
    doc.save(output,garbage=4,deflate=True,deflate_images=True,deflate_fonts=True,no_new_id=True,use_objstms=1)
    return output

def check(path,page_count=44):
    from pypdf import PdfReader
    import zxingcpp
    import numpy as np
    with fitz.open(path)as proof:
        assert len(proof)==page_count and proof.get_toc()==contents
        links=Counter();jump=Counter()
        for i,p in enumerate(proof,1):
            for a in p.get_links():
                if a['kind']==fitz.LINK_URI:links[i,a['uri']]+=1
                elif a['kind']==fitz.LINK_GOTO:jump[i,a['page']+1]+=1
                else:raise ValueError(a)
            txt=p.get_text()
            if '\ufffd' in txt or '小约的项目课' not in txt:raise ValueError((i,txt[:100]))
            for x,y,s,size,c,b in printed[i]:
                if re.sub(r'\s','',s)not in re.sub(r'\s','',txt):
                    target=p.get_text(clip=fitz.Rect(x-1,y-size*1.4,x+width(s,size,b=='B')+2,y+size*.42))
                    if re.sub(r'\s','',s)not in re.sub(r'\s','',target):
                        raise ValueError((i,s,target[:120]))
            if i in qr_targets:
                url,(x,y,w)=qr_targets[i]
                pix=p.get_pixmap(matrix=fitz.Matrix(4,4),colorspace=fitz.csGRAY,clip=fitz.Rect(x,y,x+w,y+w))
                qr=zxingcpp.read_barcode(np.frombuffer(pix.samples,dtype=np.uint8).reshape(pix.height,pix.width))
                assert qr and qr.text==url,(i,url,qr)
        assert links==Counter((n,t)for n,r,t in web)
        assert jump==Counter((n,t)for n,r,t in internal)
    reader=PdfReader(path)
    fields=reader.get_fields()
    assert set(fields)==set(checks)
    for p in reader.pages:
        for ref in p.get('/Annots',[]):
            field=ref.get_object()
            if field['/Subtype']=='/Widget':
                assert field['/FT']=='/Btn'
                assert set(field['/AP']['/N'])=={'/Yes','/Off'}
                assert field.get('/AS','/Off')==field.get('/V','/Off')=='/Off'
    with fitz.open(path) as pdf:
        p=pdf[2]
        button=next(p.widgets())
        button.field_value=button.on_state()
        button.update()
        with fitz.open(stream=pdf.tobytes(),filetype='pdf')as tmp:
            page=tmp[2]
            assert next(page.widgets()).field_value=='Yes'
    print('核对通过，%d 页、%d 个可勾选项、%d 个课堂链接、%d 个页内跳转、%d 个二维码，%d 字节。'%(len(doc),len(checks),len(web),len(internal),len(qr_targets),path.stat().st_size))
def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--check',action='store_true',help='检查当前发布的手册，不写入')
    args=ap.parse_args()
    build()
    if args.check:check(DEST);return
    saved=assemble()
    check(saved)
    DEST.write_bytes(saved.read_bytes())
if __name__=='__main__':main()
