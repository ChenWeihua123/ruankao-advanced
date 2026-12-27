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
out=Path('/workspace/scratch/pmpro/terms/output')
out.mkdir(exist_ok=True)
for key,name in [('CN','Regular'),('B','Bold')]:
 pdfmetrics.registerFont(TTFont(key,str(root/'english'/(name+'.ttf'))))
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
 if ord(ch) in fontmap['CN']:return 'CN'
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
  for ch in re.findall(r'[A-Za-z0-9]+(?:[._/\'-][A-Za-z0-9]+)*%?|.',ln):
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
 return json.loads((Path('deep/plain')/file).read_text().split('=',1)[1].strip().rstrip(';'))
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
 bookname='信息系统项目管理师　·　专业英语精读'
 backName='答题卡'
 backPath='!!record'
 overflows=[];checks=[];pages={};where={};layouts=[]
 recording=True;page=0;total=999
 fn();total=page
 print(name,'draft',total,len(where),len(overflows),overflows[:12],flush=True)
 if layouts:
  print('type',collections.Counter(l[2] for l in layouts),'max / min space',max(layouts,key=lambda x:x[3]),min(layouts,key=lambda x:x[3]),flush=True)
 if '--plan'in sys.argv:return
 recording=False;page=0
 dst=out/(name+'.pdf')
 c=Canvas(str(dst),pagesize=A4,pdfVersion=(1,5),pageCompression=1,lang='zh-CN',invariant=1)
 c.setTitle(bookname);c.setAuthor('知序 · 软考高级研习室');c.setSubject('高项考试复习与自测');c.setCreator('知序')
 fn();c.showPage();c.save()
 assert page==total
 (root/(name+'.json')).write_text(json.dumps(dict(where=where,pages=pages,checks=checks,layouts=layouts),ensure_ascii=False))
 print(name,page,len(checks),dst.stat().st_size,'missing',sorted(bad),'overflow',len(overflows),overflows[:18],flush=True)
 if bad or overflows:raise RuntimeError('Layout check failed')




name='信息系统项目管理师-专业英语精读'
base='major/deep/terms'
items=jsread('reading.js')
terms=[(o,j,w)for o in items for j,w in enumerate(o['words'])]
assert len(terms)==372
numword=lambda p,j:sum(len(i['words'])for i in items[:p['num']-1])+j
cardpage=lambda i:'w'+str(1+i//6)
chapter=lambda p:p['section']+'　'+p['name']
qrPath=lambda p:base+'/'+str(p['num'])
ques=lambda p:'q'+str(p['num'])
ans=lambda p:'a'+str(p['num'])
LET='ABCD'
def pgs(p):
 a=numword(p,0)
 return at(cardpage(a))+'–'+at(cardpage(a+len(p['words'])-1))if cardpage(a)!=cardpage(a+len(p['words'])-1) else at(cardpage(a))
def tab(y,rows):
 rect(left,y,width,23,mist,r=3)
 for x,v in rows:label(left+x,y+6,v,9.6,deep,'B')
def front():
 cover('专业英语精读','公交项目里的英文判断题、计算题与双语词卡',
 [('26','原创项目短文'),('78','四选一练习'),('372','双语词卡'),('8','易混缩写')],
 [('短文与选择题','每课一页。读题、选答案，写下支持判断的原文。','q1'),
 ('意译与逐题解析','用原句核对选择，再从三个项目线索复述结论。','a1'),
 ('词汇与例句','先用纸遮住释义，再翻译例句。每张卡都可以回到对应讲解。','w1'),
 ('同缩写辨义','比较 8 组容易误读的缩写，再到书末速查全部答案。','pairs')],base)
 newpage('toc','课程目录',running='学习导航',sub='题本、解析与词卡')
 cap('按章找一篇短文',63,'点击课名做题，点击页码在本册内跳转。词卡右上角标出的页码对应第 4 版教材中的相关主题。')
 tab(121,[(8,'章节'),(144,'阅读场景'),(284,'题本'),(331,'解析'),(377,'词卡页'),(463,'视频')])
 for i,p in enumerate(items):
  n=i+1;y=151+i*22.05
  label(left+8,y,n2(n),9.3,muted,'SB')
  label(left+30,y,p['name'],9.5,ink,'CN',limit=109)
  textlink(p['title'],qrPath(p)+'/test',left+144,y,9.55,w=134)
  for k,x in [(ques(p),294),(ans(p),341)]:
   textlink(at(k),'!!'+k,left+x,y+.4,9.9,'center',font='SB')
  textlink(pgs(p),'!!'+cardpage(numword(p,0)),left+390,y+.4,9.6,'center',font='SB')
  textlink(clock(json.loads(Path('terms/plan/g'+str(n)+'.json').read_text())['seconds']),qrPath(p)+'/vread',left+473,y+.4,9.6,'center',font='SB')
  rule(left,y+16.9,edge)
 label(left,737,'01–24 对应教材章节，25 为职业道德，26 为专业英语。全册均为原创训练，考试范围以 2023 版大纲为准。',9.45,slate,limit=width)
 for x,t,k in [(0,'答题卡','record'),(94,'阅读方法','how'),(219,'易混缩写','pairs'),(352,'答案速查','scores')]:
  textlink(t,'!!'+k,left+x,762,10,font='B')
 newpage('record','答题卡与订正记录',running='学习导航',sub='可复印')
 cap('先独立作答，再记录自己的改动',63,'选择区填 A、B、C 或 D。每篇留一条原文依据，订正时写下让你改变判断的词。')
 tab(119,[(9,'课次'),(64,'第 1 题'),(110,'第 2 题'),(156,'第 3 题'),(217,'限定词或关键数据'),(373,'错因与订正')])
 for i,p in enumerate(items):
  y=147+i*22.6
  textlink(p['id'],'!!'+ques(p),left+12,y+1,9.6,font='SB')
  for x in [76,122,168]:rect(left+x-6,y,12,12,None,line,1.5,.75)
  rule(left+213,y+13,left+348);rule(left+370,y+13,edge)
 label(left,748,'完成日期',10,slate);rule(left+51,759,left+169);label(left+211,748,'正确题数                 / 78',10,slate)
 textlink('核对答案    '+at('scores'),'!!scores',edge,748,10,'right',font='B')
 newpage('how','阅读方法与示例',running='学习导航',sub='大纲 26.1 与 26.2')
 cap('一个动词，四道检查',64,'先标出材料里发生过的事。看到将来、许可、条件或例外，再问哪些推论还缺证据。')
 rect(left,125,width,100,mist,r=5)
 sample='The change was submitted for approval on Monday. The board may review it on Friday. Only approved changes may be implemented.'
 para(sample,left+15,140,width-30,13.2,19,deep,'S')
 label(left+15,200,'变更已提交审批。委员会可以在周五审查。只有获批变更才能实施。',10.4,slate)
 for j,(a,b,c0) in enumerate([
 ('01   找主语','The change / The board','变更是提交的对象。委员会才是有权审查的角色。不要把申请人当成审批人。'),
 ('02   读动作','was submitted for approval','已经完成的是提交，for 引出提交的目的。没有看到批准记录，就不能断言请求已获批准。'),
 ('03   看语气','may review it on Friday','may 表示可能或许可，不能据此承诺周五一定完成审查。原文也没有说明批准日期。'),
 ('04   查条件','Only approved changes','批准是实施的必要条件。即使获批，也可能还在等待排期、资源或部署窗口。')]):
  y=248+j*86
  label(left,y,a,11,ink,'B');label(left+139,y,b,12,blue,'SB')
  para(c0,left,y+24,width,10.6,16,slate)
  rule(left,y+70,edge)
 label(left,600,'试着改变一处条件',13,ink,'B')
 para('把第二句改成 The board approved it on Friday. 回答下面两问。',left,629,width,10.7,16,slate)
 label(left,659,'现在能确定周五完成了什么？能否断言同一天已经实施？',10.8)
 pencil(left,699,width,2,27)
 label(left,752,'核对　能确定委员会在周五批准了请求。是否实施还需查阅执行记录。',9.65,muted,limit=width)

def reading(p):
 n=p['num'];key=ques(p)
 newpage(key,p['id']+'　'+p['en'],level=1,running='阅读练习',sub=chapter(p))
 label(left,69,p['id'],16,blue,'SB')
 label(left+47,68,p['en'],18.7,ink,'SB',limit=width-125)
 label(left,102,str(len(p['body'].split()))+' 词　　/　　3 道单选　　/　　写出原文依据',10.3,slate)
 matrix(plink(qrPath(p)+'/test'),edge-50,62,50)
 rect(left,134,width,137,pale,r=6)
 ya=para(p['body'],left+14,147,width-28,12,17.1,ink,'S')
 if ya>275:overflows.append([key,'body',ya])
 y=292
 for j,(q,opts,k,quote,t,exp) in enumerate(p['qs']):
  y0=y
  tag(n2(j+1),left,y-3,27)
  y=para(q,left+37,y,width-41,11.65,15.5,ink,'SB')+6.5
  for i,s in enumerate(opts):
   label(left+38,y,LET[i]+'.',11,muted,'SB')
   y=para(s,left+62,y,width-68,11.5,15.2,ink,'S')
  y+=9
  label(left+37,y,'选择',9.65,slate);rect(left+64,y-1,12,12,None,muted,1.5)
  label(left+102,y,'原文依据',9.65,slate);rule(left+151,y+11,edge);y+=31
  if y-y0<142:y=y0+142
 layouts.append([page,key,'阅读',round(750-y,1)])
 if y>761:overflows.append([key,'qas',y])
 textlink('答题卡    03','!!record',left,760,9.6)
 textlink('查看解析    '+at(ans(p)),'!!'+ans(p),edge,760,9.6,'right',font='B')
def resolve(p):
 n=p['num'];key=ans(p)
 newpage(key,'精读　'+n2(n)+'　'+p['title'],level=1,running='原文与依据',sub=chapter(p))
 label(left,66,'G'+n2(n),15,blue,'SB')
 label(left+49,63,p['title'],18,ink,'B',limit=width-123)
 textlink('回到题本    '+at(ques(p)),'!!'+ques(p),left,99,10)
 textlink('核对词卡    '+pgs(p),'!!'+cardpage(numword(p,0)),left+118,99,10)
 textlink('视频讲解' if p['voice'] else '静音图解',qrPath(p)+'/vtalk',edge-66,99,9.8,'right',font='B')
 matrix(plink(qrPath(p)+'/vtalk'),edge-50,62,50)
 label(left,139,'中文意译',11.6,deep,'B')
 y=para(p['zh'],left,163,width,10.6,17,ink)
 if y>224:overflows.append([key,'zh',y])
 y=max(216,y+12)
 for j,(q,opts,k,quote,t,exp)in enumerate(p['qs']):
  rule(left,y-6,edge)
  label(left,y+7,n2(j+1)+'    '+LET[k],12.2,deep,'SB')
  label(left+56,y+6,t,10.8,ink,'B',limit=width-142)
  textlink('定位原句',qrPath(p)+'/a'+str(j+1),edge,y+7,9.2,'right')
  label(left+56,y+26,opts[k],11.5,deep,'SB',limit=width-58)
  y=para('“'+quote+'”',left+56,y+44,width-56,11.2,15.5,blue,'S')
  y=para(exp,left+56,y+4,width-56,10.25,15.8,ink)+16
 layouts.append([page,key,'解析',round(568-y,1)])
 if y>574:overflows.append([key,'analysis',y])
 label(left,567,p['summary'],12,deep,'B')
 for j in range(3):
  x=left+173*j;xc=x+82.5
  rect(x,595,165,75,mist,r=5)
  label(xc,604,p['lens'][j*3],12,deep,'SB','center',147)
  label(xc,627,p['lens'][j*3+1],10.6,slate,'S','center',148)
  label(xc,647,p['lens'][j*3+2],9.6,ink,'CN','center',152)
 para(p['lens'][-1],left,684,width,10.7,16,deep,'B')
 miniCheck()
def vocab(i,chunk):
 first,last=chunk[0][0],chunk[-1][0]
 lo,hi=6*i+1,6*i+len(chunk)
 newpage('w'+str(i+1),f'词卡 {lo:03d}–{hi:03d}　'+first['name'],level=1,running='项目词卡',sub='例句与辨析')
 label(left,65,'词卡  '+f'{lo:03d}–{hi:03d}',15.7,ink,'B')
 label(edge,69,'先读例句，再对照中文。点词条看释义，点页码回看相关主题。',9.5,slate,'CN','right',width-174)
 for j,(p,index,w) in enumerate(chunk):
  y=102+112.4*j;idx,pg,abbr,ch,en,sent,cn,why=w
  rule(left,y-6,edge)
  tag(f'{lo+j:03d}',left,y+3,31)
  x=left+41;v=width-41
  dest=qrPath(p)+'/w'+str(index+1)
  title=abbr+'   /   '+ch
  textlink(title,dest,x,y+3.5,11,w=v-143,font='B')
  textlink(p['id']+'    ·    '+pg,'major/deep/'+str(p['num'])+'/p'+str(idx),edge,y+5.5,9.2,'right',w=135,color=blue)
  label(x,y+22,en,10.7,slate,'S',limit=v)
  label(x,y+39,sent,11.15,ink,'S',limit=v)
  y1=para(cn,x,y+57,v,9.85,14,slate)
  y1=para(why,x,y1+3,v,9.6,14.3,ink)
  if y1-y>107:overflows.append(['词卡',idx,abbr,y1-y])
def contrasts():
 arr=json.load(open('terms/duo.json'))
 for i,part in enumerate(chunks(arr,4)):
  newpage('pairs'+('2'if i else''),'同缩写辨义　'+str(i+1),running='跨章比较',sub='同缩写辨义')
  cap('一句话里，哪个词改变了含义？',63,'先遮住右栏翻译两句话，再回看章节与词义。点击右栏可以回到对应英文词卡。',f'{i+1} / 2')
  for j,(k,tip) in enumerate(part):
   a=[(p,n,w)for p,n,w in terms if w[2]==k]
   assert len(a)==2
   y=131+j*157
   tag(k,left,y,56,sz=11)
   label(left+71,y+5,tip,9.8,slate,limit=width-80)
   for t,(p,n,w)in enumerate(a):
    top=y+38+t*53
    label(left,top,n2(t+1),10.6,muted,'SB')
    y2=para(w[5],left+25,top,width-185,11.5,14.6,ink,'S')
    if y2>top+44:overflows.append([k,'pair',t,y2-top])
    textlink(w[3],qrPath(p)+'/w'+str(n+1),edge,top,10.1,'right',w=150,font='B')
    textlink(p['section']+'   ·   '+w[1],'!!'+cardpage(numword(p,n)),edge,top+19,9.6,'right',color=muted)
   rule(left,y+139,edge)
  textlink('在线练习同缩写辨义',base+'/pairs',left,759,10.4,font='B')
  textlink('全部词卡','!!w1',edge,759,10.4,'right',font='B')
def last():
 newpage('scores','答案速查',running='订正',sub='按课次查答案')
 cap('答完一篇再核对',64,'点击题本或解析页码可直接跳转。订正时写下原句和题干之间的对应关系。')
 for col in range(2):
  x=left+264*col
  for j,t in enumerate(['课次','题本','答案','解析']):
   xx=x+[4,50,104,177][j]
   label(xx,134,t,10,deep,'B')
  for j,p in enumerate(items[col*13:(col+1)*13]):
   y=165+j*28
   label(x+5,y,p['id'],10,slate,'SB')
   textlink(at(ques(p)),'!!'+ques(p),x+57,y,10,font='SB')
   label(x+104,y,'   '.join(LET[k[2]]for k in p['qs']),11.5,ink,'SB')
   textlink(at(ans(p)),'!!'+ans(p),x+185,y,10,font='SB')
   rule(x+4,y+19,x+232)
 label(left,560,'我还会误读哪些条件？',13,ink,'B')
 for i,t in enumerate(['原句','误读','更正','换例']):
  y=610+i*42
  label(left,y,t,10.3,slate)
  rule(left+44,y+13,edge)
def build():
 front()
 if not recording:c.addOutlineEntry('阅读练习 · 26 篇','q1',level=0,closed=True)
 for p in items:reading(p)
 if not recording:c.addOutlineEntry('原文与依据 · 78 道题','a1',level=0,closed=True)
 for p in items:resolve(p)
 if not recording:c.addOutlineEntry('项目词卡 · 372 张','w1',level=0,closed=True)
 for i,pack in enumerate(chunks(terms,6)):vocab(i,pack)
 contrasts();last()
if __name__=='__main__':compileBook(name,build)
