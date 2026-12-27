from pathlib import Path
import math,re,sys,json,io,os,collections,unicodedata
from functools import lru_cache
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor,Color
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.graphics import renderPDF
from PIL import Image
from fontTools.ttLib import TTFont as FT
W,H=A4
left=42
width=W-left*2
edge=left+width
site='https://zhixu-ruankao-studio.lattercroft2.chatgpt.site/#'
root=Path('/workspace/scratch/pmpro/tmp/pdfs')
work=Path('/workspace/ruankao-advanced')
out=Path('/workspace/output/pdf')
out.mkdir(exist_ok=True)
for key,name in [('CN','Regular'),('B','Bold')]:
 pdfmetrics.registerFont(TTFont(key,str(root/(name+'.ttf'))))
for key,name in [('S','LiberationSans-Regular'),('SB','LiberationSans-Bold')]:
 pdfmetrics.registerFont(TTFont(key,'/usr/share/fonts/truetype/liberation/'+name+'.ttf'))
fontmap={k:set(pdfmetrics.getFont(k).face.charToGlyph.keys()) for k in ('CN','B','S','SB')}
for key in ('D',):
 pdfmetrics.registerFont(TTFont(key,'/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'))
 fontmap[key]=set(pdfmetrics.getFont(key).face.charToGlyph.keys())
ink='#1a2539';slate='#455771';muted='#586b87';blue='#345eaa';deep='#203e76';line='#d5deea';mist='#f1f5fb';pale='#f7f9fc';vivid='#507cca';white='#ffffff'
bdy=10.5
finalY=777
bad=set()
@lru_cache(None)
def col(s):return HexColor(s)
@lru_cache(60000)
def units(s,font='CN'):return pdfmetrics.stringWidth(s,font,1)
def cw(s,sz,font='CN'):return units(s,font)*sz
@lru_cache(100000)
def sw(ch,font):
 if ord(ch) in fontmap[font]:return font
 if ord(ch) in fontmap['D']:return 'D'
 bad.add(ch)
 return font
def runs(s,font):
 prev=font;buf=''
 for ch in s:
  f=sw(ch,font)
  if f!=prev:
   if buf:yield prev,buf
   buf='';prev=f
  buf+=ch
 if buf:yield prev,buf
def measure(s,size,font='CN'):
 return sum(cw(p,size,f) for f,p in runs(s,font))
close='，。！？、：；）】”’％%》〉,.:!?)]℃²³…」”』'
opening='【（“‘《〈([「『'
def lines(s,w,sz,f='CN'):
 res=[]
 for ln in str(s).split('\n'):
  a='';u=0
  for ch in re.findall(r'[A-Za-z0-9]+(?:[._/-][A-Za-z0-9]+)*%?|.',ln):
   L=measure(ch,sz,f)
   if u+L>w+0.03 and a.strip():
    back=''
    if ch in close or a[-1] in opening:
     back=a[-1];a=a[:-1]
     while a and (a[-1] in opening or back[0] in close or (a[-1].isascii() and a[-1].isalnum() and back[0].isascii() and back[0].isalnum())):back=a[-1]+back;a=a[:-1]
    if not a.strip():a=back;back=''
    res.append(a.rstrip());a=back.lstrip();u=measure(a,sz,f)
   if a or ch.strip():a+=ch;u+=L
  if a.strip():res.append(a.strip())
 return res
def n2(n):return f'{n:02}'
def chunks(ls,n):return [ls[i:i+n] for i in range(0,len(ls),n)]
def newgroup(tkey,desc,words=None):
 global group,key
 group=desc;key=tkey
 if recording:
  toc[tkey]={'page':page+1,'title':desc,'desc':words or ''}
def href(target,x,top,w,h):
 if recording:return
 dest=target if target.startswith('http') else site+k+('/'+target if target else '')
 c.linkURL(dest,(x,H-top-h,x+w,H-top),relative=0,thickness=0)
def jump(target,x,y,w,h):
 if not recording:c.linkRect('',target,(x,H-y-h,x+w,H-y),relative=0,thickness=0)
def label(x,top,s,sz=10.5,color=ink,font='CN',align='left',limit=None,shrink=True):
 s=str(s)
 length=measure(s,sz,font)
 if limit and length>limit+.1:
  if not shrink:overflows.append((page,round(length-limit),s))
  sz=limit/length*sz;length=limit
  if sz<7.3:overflows.append((page,'tiny '+str(sz)[:5],s[:28]))
 if align=='right':x-=length
 elif align=='center':x-=length/2
 if x<-0.1 or x+length>W+.1:overflows.append((page,'horiz.',s[:30]))
 if recording:return length
 c.setFillColor(col(color))
 for f,txt in runs(s,font):
  c.setFont(f,sz)
  c.drawString(x,H-top-.867*sz,txt)
  x+=cw(txt,sz,f)
 return length
def para(s,x,y,w,sz=bdy,lead=18,colr=ink,font='CN'):
 for text in lines(s,w,sz,font):
  label(x,y,text,sz,colr,font,limit=w+.05,shrink=False);y+=lead
 return y
def rule(x,y,x2,y2=None,color=line,lw=.56):
 if recording:return
 c.setStrokeColor(col(color));c.setLineWidth(lw);c.line(x,H-y,x2,H-(y if y2 is None else y2))
def rect(x,y,w,h,bg=pale,border=None,r=0,lw=.6):
 if recording:return
 if bg:c.setFillColor(col(bg))
 if border:c.setStrokeColor(col(border));c.setLineWidth(lw)
 if r:c.roundRect(x,H-y-h,w,h,r,stroke=int(bool(border)),fill=int(bool(bg)))
 else:c.rect(x,H-y-h,w,h,stroke=int(bool(border)),fill=int(bool(bg)))
def art(src,x,y,w,h=None):
 path=root/(src+'.png')
 with Image.open(path) as im:iw,ih=im.size
 if h is not None and w*ih/iw>h:
  a=h*iw/ih;x+=(w-a)/2;w=a
 h=w*ih/iw
 if not recording:c.drawImage(str(path),x,H-y-h,width=w,height=h,mask='auto')
 return h
def qr(src,x,y,sz=57):
 if recording:return
 q=QrCodeWidget(src,barFillColor=col(deep),barLevel='M',barBorder=2);a,b,X,Y=q.getBounds()
 dr=Drawing(sz,sz,transform=[sz/(X-a),0,0,sz/(Y-b),0,0]);dr.add(q);renderPDF.draw(dr,c,x,H-y-sz)


import functools,numpy as np
sys.path.insert(0,str(root/'lib'))
import zxingcpp as zx
fname='信息系统项目管理师-全书精讲'
web=Path('/workspace/sites/ke-du/dist')
def jsread(file):
 return json.loads((web/'data'/file).read_text().split('=',1)[1].strip().rstrip(';'))
data=jsread('major.js')
linked=json.loads(Path('linked.json').read_text())
us=data['units'];classes={int(k):v for k,v in data['titles'].items()}
chap={k:[u for u in us if u['chapter']==k] for k in classes}
exam={u['scope']:u for u in data['exam']}
sections=data['sections'];seclist=list(sections)
catalog={k:next(u for u in us if u['section']==k)for k in sections}
scopeNums=collections.Counter(t['chapter'] for t in exam.values())
def ke(s):return str(s).replace('.','-')
def codeid(u):return 'u'+ke(u['code'])
def classid(n):return 'ch'+str(n)
def plink(k):return site+'pm/'+k
def watch(u):return 'major/watch/'+ke(u['code'])
def quick(u):return 'major/read/'+ke(u['code'])
def textbook(u):
 if 'page'not in u:return '大纲补充'
 a,b=u['page'],u['end']
 return '教材第 '+str(a)+(f'-{b}' if b!=a else '')+' 页'
def clock(t):return n2(int(t//60))+':'+n2(int(t%60))
def textlink(t,href0,x,y,size=10,align='left',w=None,color=blue,font='CN'):
 l=label(x,y,t,size,color,font,align,limit=w)
 xx=x if align=='left' else x-l if align=='right' else x-l/2
 if href0.startswith('!!'):jump(href0[2:],xx-2,y-2,l+4,size+6)
 else:href(href0,xx-2,y-2,l+4,size+6)
def matrix(src,x,y,size=67):
 if recording:return
 bar=zx.create_barcode(src,zx.BarcodeFormat.QRCode,ec_level='M')
 img=Image.fromarray(np.array(zx.write_barcode_to_image(bar,scale=4,add_quiet_zones=True))).convert('1')
 c.drawImage(ImageReader(img),x,H-y-size,width=size,height=size)
 href(src,x,y,size,size)
 checks.append([page,src,x,y,size])
def linear(shade,widths,x,y,h,r=3):
 prev=x
 for i,val in enumerate(widths):
  rect(prev,y,val-3,h,shade[i%len(shade)],r=r);prev+=val
def seal(x,y,sz=18):
 if recording:return
 art('brand',x,y,sz)
def tag(t,x,y,w,shade=mist,tx=deep,sz=9):
 rect(x,y,w,sz+11,shade,r=4)
 label(x+w*.5,y+5,t,sz,tx,'B','center',limit=w-8)
def bookmark(bid,title='',level=0):
 if recording:
  assert bid not in where,bid
  where[bid]=page
 else:
  assert where[bid]==page,(page,bid)
  c.bookmarkPage(bid)
  if title:c.addOutlineEntry(title,bid,level=level,closed=True)
def at(bid):
 return str(where.get(bid,999))
def newpage(bid,title='',level=0,running='',sub=''):
 global page
 if page and not recording:c.showPage()
 page+=1
 bookmark(bid,title,level)
 if recording:pages[page]=[bid,title,running,sub]
 if page==1:return
 seal(left,23,17)
 label(left+23,24,'知序',10.8,ink,'B')
 rule(left+55,25,left+55,38)
 label(left+65,26,bookname,8.7,slate,'CN',limit=190)
 label(edge,26,running+('   /   '+sub if sub else ''),9,slate,'CN','right',229)
 rule(left,48,edge)
 rule(left,790,edge)
 textlink('返回目录','!!toc',left,802,9)
 rule(left+53,802,left+53,813)
 textlink(backName,backPath,left+66,802,9)
 label(left+147,802,volume,8.8,muted,'CN',limit=235)
 label(edge,801.2,f'{page:03d}   /   {total:03d}',10,deep,'SB','right')
def cap(t,y=68,desc='',nano=''):
 label(left,y,t,19,ink,'B',limit=width-100)
 if nano:label(edge,y+6,nano,9.7,blue,'B','right',94)
 if desc:label(left,y+34,desc,10,slate,'CN',limit=width)
def pencil(x,y,length,steps=2,interval=24):
 for v in range(steps):rule(x,y+interval*v,x+length,color=line)
def miniCheck(y=759):
 for j,desc in enumerate(['能独立复述','举例仍有困难','需要再看']):
  ix=left+94*j
  rect(ix,y+1,9,9,None,muted,r=1.5,lw=.65)
  label(ix+15,y,desc,9.2,slate)
 label(edge-121,y,'下次回看',9.2,slate)
 rule(edge-76,y+10,edge)
def cover(name,sub,highlights,items,route):
 newpage('cover',name)
 seal(left,47,27)
 label(left+37,50,'知序',16,ink,'B');rule(left+84,53,left+84,68)
 label(left+97,54,'软考高级研习室',11,slate)
 label(edge,55,'2023 版大纲     /     第 4 版教程',10,slate,'CN','right')
 rule(left,91,edge)
 label(left,134,'信息系统项目管理师',31,ink,'B')
 label(left,182,name,29,deep,'B')
 label(left,240,sub,12,slate,limit=width)
 # Stacked, ruled pages and a moving bookmark.
 if not recording:
  x=edge-135;y=120
  for i in range(2,-1,-1):
   rect(x+13*i,y+12*i,100,118,[white,mist,pale][i],line,r=6,lw=.8)
  rect(x+12,y+14,23,5,blue,r=2)
  for i,n in enumerate((75,58,71,62,53,75,61,47)):
   rect(x+12,y+31+i*9,n,2.7,('#d8e1ef' if i not in [2,5] else '#97b4df'),r=1)
  p=c.beginPath()
  for i,(a,b)in enumerate([(70,0),(84,0),(84,24),(77,19),(70,24)]):
   (p.lineTo if i else p.moveTo)(x+a,H-y-b)
  p.close();c.setFillColor(col(deep));c.drawPath(p,stroke=0,fill=1)
 rect(left,292,width,90,pale,r=8)
 step=width/len(highlights)
 for j,(a,b) in enumerate(highlights):
  x=left+step*(j+.5)
  if j:rule(x-step/2,312,x-step/2,362)
  label(x,309,a,22,deep,'SB','center')
  label(x,347,b,10.3,slate,'B','center')
 for j,(a,b,link) in enumerate(items):
  y=418+j*72
  tag(f'{j+1:02d}',left,y,33)
  textlink(a,'!!'+link,left+51,y+.5,13,color=ink,font='B')
  label(left+51,y+28,b,10.6,slate,limit=width-70)
  textlink('P. '+at(link),'!!'+link,edge,y+2,11,'right',font='SB')
  if j<len(items)-1:rule(left+51,y+53,edge)
 rule(left,733,edge)
 matrix(plink(route),left-2,753,58)
 textlink('进入私有学习站',route,left+67,759,10.5,font='B')
 label(left+67,781,'二维码和蓝色站内链接需登录站点所有者账号。纸质讲义可独立使用。',9.5,slate)
 label(edge,795,f'{total} 页',10,muted,'CN','right')
def titleOf(n):
 return (f'第 {n} 章' if n<=24 else f'第 {n} 项')+'　'+classes[n]
def compileBook(name,fn):
 global page,pages,where,recording,checks,overflows,c,k,volume,total,backName,backPath,bookname,layouts
 k='pm';volume='第 4 版教材    /    2023 版考试大纲'
 bookname='信息系统项目管理师　·　图表精讲'
 backName='复习记录'
 backPath='!!log'
 overflows=[];checks=[];pages={};where={};layouts=[]
 recording=True;page=0;total=999
 fn();total=page
 print(name,'draft',total,len(where),len(overflows),overflows[:12],flush=True)
 if layouts:
  print('type',collections.Counter(l[2] for l in layouts),'max / min space',max(layouts,key=lambda x:x[3]),min(layouts,key=lambda x:x[3]),flush=True)
 if '--plan'in sys.argv:return
 recording=False;page=0
 dst=out/(name+'.pdf')
 c=Canvas(str(dst),pagesize=A4,pageCompression=1,lang='zh-CN',invariant=1)
 c.setTitle(bookname);c.setAuthor('知序 · 软考高级研习室');c.setSubject('高项考试复习与自测');c.setCreator('知序')
 fn();c.showPage();c.save()
 assert page==total
 (root/(name+'.json')).write_text(json.dumps(dict(where=where,pages=pages,checks=checks,layouts=layouts),ensure_ascii=False))
 print(name,page,len(checks),dst.stat().st_size,'missing',sorted(bad),'overflow',len(overflows),overflows[:18],flush=True)
 if bad or overflows:raise RuntimeError('Layout check failed')


name='信息系统项目管理师-图表精讲'
base='major/atlas'
bundle=jsread('atlas.js');films=bundle['films']
theory={o['code']:o for o in us}
topics={};programs={};sheets={}
def clink(t,uid,x,y,sz=10,align='left',w=None,color=blue,font='CN'):
 textlink(t,'!!'+uid,x,y,sz,align,w,color,font)
def clean(s):return s.replace('【','').replace('】','')


charts=Path('charts')
shapes=json.loads((charts/'shapes.json').read_text())
links=json.loads((charts/'links.json').read_text())
prc=links['prc'];tar=links['tar']
model=shapes['data'];fg=shapes['shapes'];clr=shapes['col']
groups=['启动','规划','执行','监控','收尾'];areas=['整合','范围','进度','成本','质量','资源','沟通','风险','采购','干系人']
pids=list(prc.keys());gids=list(tar.keys())
rules=['术语与生存周期','软件质量','物联网','云计算','信息技术服务']
readers={'流':'先后与去向','支':'组成与联系','环':'关系与反馈','比':'对照与判断','阶':'顺序与层次'}
def bookid(x):return ('图 ' if x.startswith('f')else'表 ')+x[1:]
def mark(x):return 'A'+x
def asspan(a,b):
 return str(a)+('-'+str(b) if b>a else '')
def section(o):
 return titleOf(o['n'])
def cross(x):
 if x in prc:return 'proc'
 if x in tar:return 'goals'
 if x in ['t6-7'] or x in {v[2] for v in prc.values()}:return 'proc'
 if x.startswith('t24-'):return 'std'+x[-1]
 if x in ('f10-25','t10-2','t10-3'):return 'crash'
 if x.startswith('t21-') and 10<=int(x[4:])<=15:return 'haul'
 if x.startswith('t21-') and 19<=int(x[4:])<=25:return 'profit'
 return ''
def pg(v):return 'P. '+at(v)
def spread(first,last):
 a,b=at(first),at(last);return a+('-'+b if b!=a else '')
def stamp(t):return clock(int(t/12))
def dest(o):return o['video']
def qheight(o):
 return 26+18.6*len(lines(o['q'],width,11.4,'B'))+(17*len(lines(o['hint'],width,10.4))+4 if o['hint'] else 0)
for n,ff,v,ls in films:
 programs[n]=g=[]
 for i,row in enumerate(ls):
  x,code,title,mode,nodes,why,q,ans,risk,p,end,t,at0,d,subs=row
  assert x in fg and code in theory and theory[code]['chapter']==n and x not in topics
  o=dict(x=x,n=n,i=i+1,k=len(topics)+1,code=code,title=title,mode=mode,read=readers[mode],name=bookid(x),nodes=nodes,note=why,q=q,hint=bundle['given'].get(x,''),a=clean(ans),key=re.search('【(.*?)】',ans).group(1),trap=risk,p=p,end=end,pages=asspan(p,end),t=t,voice=d,unit=theory[code],ans=mark(x),path=base+'/'+x,video=base+'/watch/'+x,book='major/page/'+str(p),stamp=stamp(t[0]),relation=cross(x))
  o['qh']=qheight(o)
  topics[x]=o;g.append(o)
 # choose groups that leave similar space to answer all questions in the same chapter
 @lru_cache(None)
 def divide(i):
  if i>=len(g):return 0,()
  vals=[]
  for take in range(1,min(4,len(g)-i)+1):
   leaves=g[i:i+take]
   open0=(628-sum(o['qh']for o in leaves))/take
   if open0<58:continue
   pen,tail=divide(i+take)
   vals.append((pen+7600+min(100,abs(open0-88))**2+(1 if take>1 else 13000),(take,)+tail))
  assert vals
  return min(vals)
 size=divide(0)[1];i=0
 for j,num in enumerate(size):
  key=f'Q{n}-{j+1}';ss=g[i:i+num];i+=num
  for o in ss:o.update(sheet=key,group=j+1,groups=len(size))
  sheets[key]=ss
assert len(topics)==len(fg)==339 and len(pids)==49 and sum(map(len,tar.values()))==39 and len(bundle['standards'])==71
def drawchart(x,xx,yy,w):
 scale=w/1152;X=lambda v:xx+v*scale;Y=lambda v:yy+v*scale
 if not recording:
  c.saveState();c.setLineJoin(1);c.setLineCap(1)
 for op in fg[x]:
  kind=op[0]
  if kind=='t':
   _,a,b,s,z,shade,align,weight,lim=op
   f='B' if weight==700 else 'CN'
   m=min(z*scale,lim*scale/max(.001,measure(s,1,f)))
   label(X(a),Y(b)-m*.5,s,m,clr[shade],f,{'middle':'center','start':'left','end':'right'}[align])
   if m<7.6:overflows.append((page,x,'tiny chart',s,m))
  elif not recording:
   if kind=='r':
    _,a,b,w,h,bg,r,rad,lw=op
    rect(X(a),Y(b),w*scale,h*scale,clr.get(bg),clr.get(r),rad*scale,lw*scale)
   elif kind=='c':
    _,a,b,r,bg,br,lw=op
    if bg:c.setFillColor(col(clr[bg]))
    if br:c.setStrokeColor(col(clr[br]));c.setLineWidth(lw*scale)
    c.circle(X(a),H-Y(b),r*scale,stroke=int(bool(br)),fill=int(bool(bg)))
   elif kind=='l':
    _,points,col0,b,dash,closed=op
    c.setStrokeColor(col(clr[col0]));c.setLineWidth(b*scale)
    if dash:c.setDash([dash*scale]*2)
    path=c.beginPath()
    for j,(u,v)in enumerate(points):(path.lineTo if j else path.moveTo)(X(u),H-Y(v))
    if closed:path.close()
    c.drawPath(path,stroke=1,fill=0)
    if dash:c.setDash()
   else:raise KeyError(kind)
 if not recording:c.restoreState()
def front():
 cover('图表精讲','看懂图表中的关系，写出判断依据，再用一组数据检查答案。',
       [('24','教材章节'),('217','幅图解读'),('122','张表解读'),('339','道应用题')],
       [('按章查找','把教材页码和图表编号对应到分章练习、单页解析和视频。','toc'),
        ('分章练习','先写结论，再写条件或计算步骤。作答后按右上角索引翻到解析。',next(iter(sheets))),
        ('逐图逐表讲解','每页一题。看重绘图解、读图要领与易错点，检查解题思路。',mark('f1-1')),
        ('随手查','49 个过程、39 项绩效目标、赶工、调运、决策与 71 条标准索引。','proc')],base)
 newpage('toc','按章查找',0,'目录','24 章')
 cap('按章查找',66,'教材列按图表出现的印刷页标示。蓝色页码可跳转，视频时间对应本章图表课。','图 217   ·   表 122')
 rect(left,124,width,25,mist,r=3)
 for x,t,a in [(left+8,'章名','left'),(left+208,'教材页','center'),(left+265,'数量','center'),(left+324,'练习页','center'),(left+395,'讲解页','center'),(edge-10,'视频','right')]:
  label(x,131,t,9.5,deep,'B',a)
 for j,(n,ff,_,_) in enumerate(films):
  g=programs[n];a,z=g[0],g[-1];y=158+j*23.7
  label(left+8,y,n2(n),10.2,muted,'SB')
  clink(classes[n],a['ans'],left+32,y-1.5,10.4,w=145,color=ink,font='B')
  label(left+208,y,asspan(a['p'],max(t['end']for t in g)),10.2,slate,'S','center')
  label(left+265,y,len(g),10.2,slate,'S','center')
  for x,mode in [(left+324,'sheet'),(left+395,'ans')]:
   clink(spread(a[mode],z[mode]),a[mode],x,y,10.4,'center',64,font='SB')
  textlink(clock(round(ff/12)),a['video'],edge-10,y,10.5,'right',font='SB')
  if j<23:rule(left,y+16.1,edge)
 rule(left,727,edge)
 for x,t,a in [(0,'使用与复习','log'),(104,'过程矩阵','proc'),(196,'绩效目标','goals'),(288,'计算推演','crash'),(383,'标准索引','std1')]:
  clink(t+'   '+at(a),a,left+x,747,10.3,font='B')
 newpage('log','使用与复习',0,'使用与复习')
 cap('把一个图表讲清楚',65,'举个例子，遇到“进度提前”时，应该先问它和什么比、以哪天为截点、能否提前完工。')
 for j,(tx,body) in enumerate([
  ('先找变量','圈出横纵轴、单位、行名和列名。把图号与表号区分开，同一章里可能同时有图 10-1 和表 10-1。'),
  ('再说关系','看到箭头，先判断它表示先后、输入输出还是反馈。看到比例，先写分母。给自己换一个小例子，试着说清关系。'),
  ('独立作答','练习按章排在讲解之前。判断题写依据和行动，计算题写公式、代入、单位与结论。第 24 章允许翻标准索引。'),
  ('对照讲解','重绘图侧重关键关系，省略了部分细节。逐条核对读法、参考解法和易错点。相邻节共享的图表按主讲小节定位。'),
  ('看配套课','每图依次看图、读法、作答、核对、易错点。329 处有普通话合成提示和中文字幕，另 10 处为静音图示。时长含自主读题。')]):
  y=133+j*65
  tag(n2(j+1),left,y,30);label(left+40,y+4,tx,11.2,deep,'B')
  assert para(body,left+105,y+1,width-105,10.7,17.5,slate)<=y+56
 rect(left,461,width,87,pale,r=5)
 label(left+13,473,'版本说明',10.5,ink,'B')
 para('范围依据《信息系统项目管理师教程》第 4 版（清华大学出版社）第 1 至 730 页中有编号的图与表，续表合并。讲解、练习和答案由知序编写。遇到印刷或舍入差异时保留教材定位并给出复算思路，非官方勘误。',left+13,494,width-26,10.1,15.6,slate)
 label(left,571,'错题回看',13,ink,'B')
 label(edge,575,'在第 3、7、14 天遮住答案重做。',10,muted,'CN','right')
 rect(left,600,width,23,mist,r=3)
 for x,tx in [(9,'图号或表号'),(101,'漏掉的条件、判断或单位'),(356,'首次'),(399,'3 天'),(440,'7 天'),(476,'14 天')]:
  label(left+x,606,tx,9,deep,'B')
 for j in range(5):
  y=632+29*j
  for k0 in (359,402,443,482):rect(left+k0,y,9,9,None,muted,r=1.6)
  rule(left,y+17,edge)
def qpage(key,g):
 a=g[0];z=g[-1];n=a['n']
 newpage(key,section(a)+' · 练习' if a['i']==1 else '',0,'分章练习',f'{a["group"]} / {a["groups"]}')
 label(left,65,section(a),17.5,ink,'B',limit=width-115)
 label(edge,71,'本页 '+str(len(g))+' 题',10.5,deep,'B','right')
 rule(left,105,edge)
 gap=(628-sum(o['qh'] for o in g))/len(g)
 y=118
 for j,o in enumerate(g):
  fy=y
  if j:rule(left,y-10,edge)
  tag(o['name'],left,y,65)
  label(left+79,y+5,'教材第 '+o['pages']+' 页    /    '+o['code'],9.5,slate)
  textlink('在线作答',o['path'],edge-151,y+4,10.1,font='B')
  clink('解析   '+pg(o['ans']),o['ans'],edge-1,y+4,10.4,'right',w=92,font='B')
  y+=26
  if o['hint']:y=para(o['hint'],left,y,width,10.4,17,slate)+4
  y=para(o['q'],left,y,width,11.4,18.6,ink,'B')
  assert abs(y-fy-o['qh'])<.1
  if len(g)==1 and gap>200:
   label(left,y+17,'先写你的判断和依据',10.8,slate,'B')
   pencil(left,y+65,width,5,26)
   label(left,y+213,'试着用自己的方式重画图表，再复述一次',10.7,slate,'B')
   rect(left,y+240,width,gap-269,None,line,5)
  else:
   steps=max(2,int((gap-12)/22))
   pencil(left,y+17,width,steps,min(26,(gap-39)/max(1,steps-1)))
  if recording:layouts.append([page,o['x'],'q',round(gap,1)])
  y+=gap
 assert abs(y-746)<.1
 label(left,757,'作答日期',9.5,muted)
 rule(left+49,768,left+135)
 label(left+178,757,'订正题号',9.5,muted);rule(left+228,768,left+370)
 clink('本章讲解   '+pg(programs[n][0]['ans']),programs[n][0]['ans'],edge,757,9.8,'right')


def answer(o):
 x=o['x'];a=o['ans'];n=o['n'];u=o['unit'];inpath=o['relation']
 if o['i']==1:
  newpage('A'+str(n),section(o)+' · 图表精讲',0,'逐图逐表讲解',section(o))
  bookmark(a,o['name']+'　'+o['title'],1)
 else:newpage(a,o['name']+'　'+o['title'],1,'逐图逐表讲解',section(o))
 tag(o['name'],left,67,67,sz=10.1)
 label(left+80,65,o['title'],17.5,ink,'B',limit=width-175)
 clink('重做   '+pg(o['sheet']),o['sheet'],edge,70,10.2,'right',90,font='B')
 textlink('教材第 '+o['pages']+' 页',o['book'],left,102,10.2,font='B')
 textlink(o['code']+'   '+u['caption'],quick(u),left+110,102,10.1,w=287)
 label(edge,102,o['read'],10.2,muted,'CN','right')
 rule(left,124,edge)
 drawchart(x,left,131,width)
 rule(left,298,edge)
 # Align the legend and question text in the same readable column. Give extra lines to numeric cases.
 for d in range(13):
  z=11.5-d*.14;step=z*1.61;z2=z-.6
  def h(t,size=z,f='CN',wd=width-76):return len(lines(t,wd,size,f))*step if t else 0
  hn=h(o['note']);hh=h(o['hint'],z2);hq=h(o['q'],z,'B');ha=h(o['a']);he=h(o['trap'],z2,'CN',width-95)
  residual=346-(hn+hh+hq+ha+he+24+(4 if hh else 0))
  gap=residual/3
  if gap>=15:break
 assert z>=9.8 and gap>=11,(x,z,gap)
 if recording:layouts.append([page,x,'a',round(z,1)])
 y=315;xx=left+76
 def markrow(t,yy):label(left,yy+1,t,10.5,deep,'B')
 def next0(yy):
  if gap>14:rule(left,yy+gap*.33,edge)
  return yy+gap
 markrow('读法',y)
 y=next0(para(o['note'],xx,y,width-76,z,step))
 markrow('应用题',y)
 if hh:y=para(o['hint'],xx,y,width-76,z2,step,slate)+4
 y=next0(para(o['q'],xx,y,width-76,z,step,ink,'B'))
 markrow('参考解法',y)
 y=para(o['a'],xx,y,width-76,z,step)+gap
 rect(left,y,width,he+24,mist,r=5)
 label(left+12,y+11,'易错点',10.5,deep,'B')
 y=para(o['trap'],xx,y+11,width-95,z2,step,deep)+13
 assert abs(y-661)<.1,(x,y)
 label(left,680,'答案要点',10.5,slate,'B')
 label(xx,680,o['key'],11.3,ink,'B',limit=220)
 if inpath:
  where0={'proc':'过程矩阵','goals':'绩效目标','crash':'赶工推演','haul':'调运推演','profit':'决策推演'}.get(inpath,'标准索引')
  clink(where0+'   '+pg(inpath),inpath,edge,681,10.3,'right',135,font='B')
 else:label(edge,681,'遮住解法，重新写出判断依据。',9.5,muted,'CN','right')
 rule(left,711,edge)
 matrix(plink(dest(o)),edge-54,723,54)
 textlink('图表课   '+o['stamp'],dest(o),left,730,10.2,font='B')
 textlink('在线作答',o['path'],left+121,730,10.2,font='B')
 textlink('教材精讲视频',watch(u),left+202,730,10.2,font='B')
 if x in prc:
  t=prc[x][0];textlink('案例联训   '+t,'major/evidence/'+t,left+315,730,10.2,font='B')
 elif x in tar:
  g=tar[x];textlink('案例联训   '+g[0][0]+'-'+g[-1][0],'major/evidence/'+g[0][0],left+315,730,10.2,font='B')
 if not o['voice']:note='这一题采用静音图解，扫码直接观看。本页蓝字可跳转至教材对照和对应课程。'
 else:note='扫码直达本图表的合成语音提示与动画。上方蓝色节号可打开对应小节讲义。'
 label(left,756,note,9.1,muted,'CN',limit=width-69)
def table0(headers,values,ratios,top=122,high=31,sz=10.4,accent=(),bold=(),lefts=(),func=None):
 coords=[left+width*sum(ratios[:j])/sum(ratios) for j in range(len(headers)+1)]
 for j,row in enumerate([headers]+values):
  y=top+j*high
  if j==0:rect(left,y,width,high,mist,r=3)
  elif j in accent:rect(left,y,width,high,pale)
  assert len(row)==len(headers)
  for k,t0 in enumerate(row):
   tx=str(t0)
   shade=deep if j==0 or j in accent or k in bold else ink
   f='B' if j==0 or j in accent or k in bold else 'CN'
   z=sz-.25 if j==0 else sz
   a,b=coords[k:k+2];x=a+6 if k in lefts else (a+b)/2;al='left'if k in lefts else'center'
   val=func(j,k,tx) if func and j else None
   if val:textlink(tx,val,x,y+(high-z)*.47,z,al,b-a-10,blue,f)
   else:label(x,y+(high-z)*.47,tx,z,shade,f,al,b-a-10)
   if k>0 and j>0:rule(a,y,a,y+high,line,.45)
  if j:rule(left,y+high,edge)
 return y+high
def miniLinks(ls,y,jumpTxt='回到图解'):
 label(left,y+1,jumpTxt,10,slate,'B')
 gap=(width-86)/len(ls)
 for j,x in enumerate(ls):
  o=topics[x]
  clink(o['name']+'    '+pg(o['ans']),o['ans'],left+84+j*gap,y+1,10,w=gap-5)
def proc():
 newpage('proc','49 个过程速查',0,'随手查','过程组与知识领域')
 cap('49 个过程放在哪一格',65,'先沿列判断管理意图，再回到知识领域。蓝字指向本册相应数据流图。P 编号对应案例联训。','表 6-7')
 table0(['领域',*groups,'合计'],[[areas[j],*['  '.join(n2(m)for m in cell)or'·'for cell in row],sum(map(len,row))]for j,row in enumerate(model['matrix'])]+[['合计',2,24,10,12,1,49]],[.9,.67,1.75,.91,.85,.65,.6],124,20.9,9.5,[11],[0])
 label(left,394,'按编号找过程',12,ink,'B')
 clink('矩阵读法    '+pg(mark('t6-7')),mark('t6-7'),edge,397,10,'right')
 for j,x in enumerate(pids):
  a,b,t,_=prc[x]
  k=0 if j<17 else 1 if j<33 else 2
  xx=left+174*k;yy=429+(j-[0,17,33][k])*19.5
  textlink(a,'major/evidence/'+a,xx,yy+1,9.1,font='SB',color=muted)
  clink(b,mark(x),xx+27,yy,9.8,w=103,font='B')
  clink(at(mark(x)),mark(x),xx+156,yy+1,9.6,'right',font='S')
 label(edge,767,'点编号进入案例，点名称进入讲解。',9.6,muted,'CN','right')
def goals():
 newpage('goals','39 项绩效目标速查',0,'随手查','八大绩效域')
 cap('八个绩效域怎样验证效果',65,'逐行遮住右侧问题，试着从项目中举出一项可核查的证据。点击 G 编号进入独立情境。','39 项目标')
 examples=[
  ['夜班代表能报障并收到处置结果吗','各部门能独立复述同一目标吗','支持者实际节省了多少操作时间','变更以后，反对者担心的风险有无变大'],
  ['出现集成缺陷，谁主动协同修复','交付节奏和质量能同时维持吗','一线成员能主持意见分歧的处理吗'],
  ['固定接口和探索性页面怎样分别开发','每轮发布后，用户能否更早使用','阶段评审是否赶得上发布和验收节奏'],
  ['到货、安装与培训的日程能否衔接','预算是否覆盖风险应对所需资源','新确认的接口怎样进入估算和排程','哪些远期细节值得现在就展开','使用方能从计划判断何时参与吗','需求变化后怎样评估并更新版本'],
  ['工时下降的同时，返工率如何变化','小改动是否仍需走完整审批路径','一线收到消息后是否按时采取行动','设备闲置或超负荷的天数有多少','签约后的验收记录能否支持付款','哪些系统仍在使用变更前的版本','复盘后同类工单的平均用时是否降低'],
  ['交付物和战略指标之间有何因果联系','上线后三个月，平均等待时间怎样变化','节约的工时是否在承诺日期前实现','团队对同一验收用例能否给出相同判据','不满的用户集中在哪些岗位'],
  ['报告是否同时标出偏差和统计范围','同一份报告能支持哪项资源取舍','预警到达时还剩多少处置时间','提前发现的延误减少了多少损失'],
  ['试点依赖的外部政策何时可能变化','新风险出现时谁确认负责人和期限','停电会同时拖慢哪些相互依赖的工作','接口提前开放能否带来可量化收益','关键供方停运时能否在限时内恢复','提前到货是否真的换来提前交付','使用应急储备后剩余风险敞口有多大']
 ]
 table0(['目标与情境编号','可以继续追问'],[],[1,1],122,23,9.9,lefts=[0,1])
 y=152
 for j,x in enumerate(gids):
  g=tar[x]
  assert len(g)==len(examples[j])
  label(left,y,g[0][1],10.5,deep,'B',limit=193)
  clink(bookid(x)+'   '+pg(mark(x)),mark(x),edge,y+1,9.3,'right')
  y+=17.9
  for (z,d,t),q in zip(g,examples[j]):
   textlink(z,'major/evidence/'+z,left+1,y+1,9.2,font='SB')
   label(left+30,y,t,9.35,ink,limit=210)
   label(left+width*.5+5,y,q+'？',9.35,slate,limit=246)
   y+=12
  if j<7:rule(left,y+.4,edge);y+=2.9
 assert y<784,y


def push(y,h,s):
 label(left,y,h,11.3,deep,'B')
 nd=para(s,left+100,y,width-100,10.8,17.4)
 return nd+14
def crash():
 newpage('crash','赶工的路径与费用',0,'计算推演','进度管理')
 cap('缩短 6 天，怎样证明是最低价',65,'第 332 至 333 页。假设整天压缩、单位赶工成本不变，活动总费用只计算题设直接费用。','图 10-25')
 y=table0(['路径','原工期','J 减 2 天','N 再减 3 天','G 再减 1 天','若改压 M'],[
  ['ABCDGJMN',44,42,39,38,38],['ABCDGJLN',43,41,38,37,38],['ABCEJMN',42,40,37,37,36],['ABCEJLN',41,39,36,36,36],['ABCFHIK',37,37,37,37,37],['ABCDIK',29,29,29,29,29]
 ],[1.4,.8,1.1,1.1,1.1,1.1],124,24,10.1,[1],[0],[0])
 label(left,y+12,'最后两列从同一 39 天方案分别出发。两条虚活动工期为零，仍需保留相应通路。',9.8,slate)
 label(left,y+43,'只看原最长路径上可以压缩的天数和价格',12.2,ink,'B')
 rows=[['活动','每天增加 / 元','最多压缩 / 天','如何选择'],['J',100,2,'最先用完 2 天'],['N',120,3,'第二步用完 3 天'],['G、M',150,'各 2','选择其中一项再压 1 天'],['B',200,1,'留作比较'],['A、C',300,'1、3','留作比较'],['D',350,2,'留作比较']]
 y=table0(rows[0],rows[1:],[.8,1,1,1.7],y+70,23.8,10.1,[1,2,3],[0])
 y=push(y+21,'先算下界','项目要在第 38 天完成，原长 44 天的路径至少要缩 6 天。只算这条路径，最便宜的六个可压日需 2×100＋3×120＋1×150＝710 元。')
 y=push(y,'再验可行','G 或 M 两个方案都只花 710 元。上表的最后两列分别满足所有路径不超过 38 天，因此都达到下界。单压 L 无法缩短 ABCDGJMN。')
 y=push(y,'再设一问','若用 M 后还要压一天，ABCDGJMN 和 ABCDGJLN 都长 38 天。只再压 M 一天行吗？后一条路径不含 M，所以还要换方案。')
 assert y<754,y
 miniLinks(['f10-25','t10-2','t10-3'],755)
def haul():
 newpage('haul','调运问题的两轮调整',0,'计算推演','运筹方法')
 cap('把调运费从 79 降到 68',65,'第 619 至 621 页。表内每格依次为单位运价与运量。每轮核对行列合计，再算运费。','表 21-10 至 15')
 def names(pair):
  i,j=pair;return 'A'+str(i+1)+'B'+str(j+1)
 for ix,t in enumerate(model['tables']):
  label(left,130+ix*193,['初始方案','第一轮后','第二轮后'][ix],11.8,ink,'B')
  label(edge,130+ix*193,'总费用  '+str(t['total']),11.4,deep,'B','right')
  ls=[['A'+str(i+1),*[str(cost)+' / '+str(q)for cost,q in zip(model['costs'][i],row)],t['counts'][i],t['fee'][i],t['u'][i]]for i,row in enumerate(t['g'])]
  table0(['产地','B1','B2','B3','B4','供给','费用','行位势'],ls,[1,1,1,1,1,.9,.9,1],151+ix*193,22,10.3,[],[0,6])
  y=248+ix*193
  label(left,y,'列位势    '+'、'.join(map(str,t['v']))+'                实收    '+'、'.join(map(str,t['cols'])),10.2,slate)
  if ix<2:
   path=model['loops'][ix];i,j=path[0]
   d=t['delta'][i][j];a=t['theta']
   yy=para('  '.join(('＋'if k%2==0 else'－')+names(z)for k,z in enumerate(path))+'。减号格最少有 '+str(a)+' 个单位，调整 '+str(a)+' 个。',left,y+18,width,10.25,15.5)
   para(names(path[0])+' 的检验数为 '+str(t['u'][i])+'＋'+str(t['v'][j])+'－'+str(model['costs'][i][j])+'＝'+str(d)+'，本轮省 '+str(a)+'×'+str(d)+'＝'+str(d*a)+'。',left,yy,width,10.25,15.5)
  else:
   para('按 u＋v－c 计算空格检验数，均不大于 0。再以供给乘行位势、需求乘列位势分别合计，得到 53＋15＝68，正好等于本方案费用。',left,y+18,width,10.25,15.5)
 rule(left,697,edge)
 miniLinks(['t21-10','t21-11','t21-12'],711)
 miniLinks(['t21-13','t21-14','t21-15'],745)
def profit():
 newpage('profit','进货问题的七种决策准则',0,'计算推演','运筹方法')
 cap('同一张利润表，为什么会有不同答案',65,'每卖出一件赚 5 元，每件滞销品损失 5 元。只卖现货，利润按元计。第 635 至 638 页。','表 21-19 至 25')
 profit=model['profit'];regret=model['regret'];best=model['best']
 y=table0(['进货量','需求 10','需求 20','需求 30','需求 40','期望利润','标准差'],
  [[str(10*(j+1))+' 件',*r,round(best[0]['worth'][j]),round(best[0]['sd'][j],2)]for j,r in enumerate(profit)],
  [1,1,1,1,1,1,1],126,25,10.2,[3],[0])
 label(left,y+13,'状态概率依次为 0.1、0.3、0.5、0.1。若只知道四种可能且假设等可能，改用各 0.25。',9.7,slate)
 label(left,y+44,'在同一列里比较，得到后悔矩阵',12,ink,'B')
 y=table0(['进货量','需求 10','需求 20','需求 30','需求 40','最大悔值','期望悔值'],
  [[str(10*(j+1))+' 件',*r,max(r),round(best[-1]['stats'][j])]for j,r in enumerate(regret)],
  [1,1,1,1,1,1,1],y+71,23,10.2,[3],[0])
 label(left,y+12,'例如需求 10 件时，卖方最多赚 50 元。若进了 40 件，实际亏 100 元，悔值就是 150 元。',9.8,slate)
 methods=['乐观','悲观','等可能','最小最大悔值','期望值','风险调整','最小期望悔值']
 op=['比各行最大值','比各行最小值','比利润均值','比每行最坏悔值','按概率加权','期望减去标准差','比加权平均悔值']
 def nfmt(x):return str(round(x,2))if abs(x-round(x))>.0001 else str(round(x))
 rows=[['表 21-'+str(j+19),methods[j],op[j],' / '.join(nfmt(x)for x in b['stats']),'、'.join(map(str,b['win']))]for j,b in enumerate(best)]
 y=table0(['表号','准则','如何比较','按 10 至 40 件逐行评分','进货量'],rows,[.8,1.1,1.4,1.82,.77],y+45,23.8,9.9,[],[4],[],lambda j,k,t:'!!'+mark(f't21-{j+18}') if k==0 else '')
 y=para('第四、第七种准则选择最小值，其他选择最大值。风险调整按 K＝1 计算。先知销量再采购的期望利润是 130 元，减去最高期望利润 100 元，完全信息价值为 30 元。',left,y+21,width,10.7,17.2)
 assert y<778,y
def standards():
 for num in range(1,5):
  ls=[t for t in bundle['standards'] if t[0]==num or t[0]==0 and num==1]
  k='std'+str(num);x='t24-'+str(num)
  t='术语、生存周期与软件质量'if num==1 else rules[num]
  newpage(k,t+' · 标准索引',0,'随手查','第 24 章')
  cap(t,65,'按教材所列编号标记，主题采用短名。引用时请另行核验标准年份、适用范围和有效状态。',str(len(ls))+' 条')
  if num==1:label(left,118,'前 4 条来自第 719、720 页正文。其余从表 24-1 及其续表整理。',9.8,slate)
  else:label(left,118,'用场景找标准，再用编号找分部。点击页码打开学习站的教材页码对照。',9.8,slate)
  start=146;high=min(38.5,561/(1+len(ls)))
  rect(left,start,width,high-1,mist,r=4)
  xs=[left+5,left+92,left+271,edge-16];ws=[83,170,202,32]
  for j,name in enumerate(['编号','主题','用于解决什么问题','页码']):
   label(xs[j],start+(high-10)/2,name,9.7,deep,'B','center' if j==3 else'left')
  y=start+high
  for g,p,id0,nm,purpose in ls:
   label(xs[0],y+(high-9.7)*.48,id0,9.55,deep,'SB',limit=ws[0])
   for j,s in [(1,nm),(2,purpose)]:
    z=9.25 if len(ls)>18 else 10
    r=lines(s,ws[j],z)
    assert len(r)<=2
    para(s,xs[j],y+(high-z-(len(r)-1)*z*1.2)*.45,ws[j],z,z*1.2,ink if j==1 else slate)
   textlink(str(p),'major/page/'+str(p),xs[3],y+(high-10)*.51,9.9,'center',font='SB')
   y+=high;rule(left,y,edge)
  if y<650:
   y=push(y+30,'试着区分','合同准备约定服务响应时间，先找服务级别协议的指南。检查驻场运维人员能否满足岗位要求，再找相应的从业人员能力评价指南。')
   y=push(y+3,'换个条件','把工作内容从运行维护换成设计开发，或从云计算换成信息安全，服务对象与岗位不同，适用的能力评价指南也会改变。')
  textlink('在线检索与练习',base+'/standards',left,737,10.6,font='B')
  clink(bookid(x)+'   '+pg(mark(x)),mark(x),left+134,737,10.1,font='B')
  for j in range(4):clink('索引 '+str(j+1),'std'+str(j+1),left+279+j*63,737,10.1,font='B' if num==j+1 else'CN')
  label(left,761,'共 71 条。学习时遮住编号或用途列，试着补写被遮住的内容。',9.5,slate)
def make():
 front()
 for k,g in sheets.items():qpage(k,g)
 for o in topics.values():answer(o)
 proc();goals();crash();haul();profit();standards()
if __name__=='__main__':compileBook(name,make)
