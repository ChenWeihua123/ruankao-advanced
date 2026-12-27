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
 bookname='信息系统项目管理师　·　绩效推演'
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
 c=Canvas(str(dst),pagesize=A4,pdfVersion=(1,5),pageCompression=1,lang='zh-CN',invariant=1)
 c.setTitle(bookname);c.setAuthor('知序 · 软考高级研习室');c.setSubject('高项考试复习与自测');c.setCreator('知序')
 fn();c.showPage();c.save()
 assert page==total
 (root/(name+'.json')).write_text(json.dumps(dict(where=where,pages=pages,checks=checks,layouts=layouts),ensure_ascii=False))
 print(name,page,len(checks),dst.stat().st_size,'missing',sorted(bad),'overflow',len(overflows),overflows[:18],flush=True)
 if bad or overflows:raise RuntimeError('Layout check failed')



name='信息系统项目管理师-绩效推演'
base='major/board'
lessons=json.loads(Path('board/forprint.json').read_text())
clips=json.loads(Path('board/qa.json').read_text())
byId={g['id']:(p,g)for p in lessons for g in p['goals']}
def q(g):return 'q'+g['id']
def ans(g):return 'a'+g['id']
def loc(g):return g['id']+'　'+g['title']
def vpath(p,s='intro'):return base+'/watch/'+p['id']+'/'+s
def path(g):return base+'/'+g['id']
def cta(s,target,x,y,sz=10,align='left',w=None,fg=blue,font='CN'):
 textlink(s,'!!'+target,x,y,sz,align,w,fg,font)
def ref(p,g):return '表 '+p['table']+'　/　教材第 '+str(g['page'])+' 页'
def secs(p):return int(clips[p['num']-1]['total']/12+.5)
def two(p,t):return (p['section']+'　'+p['name'],t)
def questionshead(p,g,mode='随堂练习'):
 m=g['id']
 label(left,63,m+'    /    '+mode,10.7,blue,'B',limit=280)
 label(edge,64,ref(p,g),9.2,muted,'CN','right')
 cap(g['title'],86,'',g['concept'])
def blk(title,value,x,y,w,sz=10.5,maxy=755,lh=17.2):
 label(x,y,title,sz,deep,'B',limit=w)
 u=para(value,x,y+21,w,sz,lh,ink)
 if u>maxy+.5:overflows.append((page,'block '+title,u,maxy))
 return u
def footerlink(g,show=False):
 rule(left,747,edge)
 a=ans(g)if not show else q(g)
 cta(('核对答案'if not show else '回看题目')+'   P. '+at(a),a,left,762,10,font='B')
 textlink('在线变式',path(g),left+131,762,9.6)
 textlink('案例联训','major/evidence/'+g['id'],left+225,762,9.6)
 textlink('教材定位','major/page/'+str(g['page']),left+313,762,9.6)
 cta('跨域练习   '+g['aux'],('a' if show else 'q')+g['aux'],edge,762,9.8,'right',font='B')
def front():
 cover('绩效推演','海岛联票项目练习册　/　从现场数据到管理判断',
  [('8','绩效域'),('39','预期目标'),('117','计算情境'),('234','数值答案')],
  [('八大绩效域与学习顺序','从教材第 18 章的检查方法出发，识别要证明的目标。','toc'),
   ('闭卷练习','一道视频原题，两题变式。先计算、选处置，再写行动。','qG01'),
   ('演算与案例讲评','读懂图上的单位、交集和界限，逐项排除误判。','aG01'),
   ('从案例走向论文','复述八个绩效域，把证据与行动换成自己的项目经验。','write')],base)
 newpage('toc','八大绩效域与学习顺序',0,'海岛联票','导学')
 cap('八大绩效域',65,'第 4 版教程第 18 章   /   第 520–553 页。先看导学，再用题页训练，最后核对解析。')
 rule(left,126,edge)
 for x,txt in [(0,'章节与主题'),(265,'总表'),(333,'导学'),(384,'题页'),(438,'解析')]:label(left+x,138,txt,9.5,muted)
 for j,p in enumerate(lessons):
  y=163+j*52
  rule(left,y-4,edge)
  cta(p['section']+'    '+p['name'],p['id'],left,y+4,11.7,'left',255,ink,'B')
  label(left,y+24,p['title']+'   /   '+str(len(p['goals']))+' 题   /   视频 '+clock(secs(p)),9.4,slate)
  textlink(p['table'],'major/atlas/t'+p['table'],left+265,y+11,10)
  for x,k0 in [(334,p['id']),(386,q(p['goals'][0])),(441,ans(p['goals'][0]))]:cta(at(k0),k0,left+x,y+11,11,font='SB')
  textlink('视频',vpath(p),edge,y+11,9.8,'right')
 rule(left,575,edge)
 for j,(t0,tar) in enumerate([('记录与计分','log'),('现场复盘','write'),('写作框架','bridge'),('复习索引','index')]):
  a=left+j*131
  cta(t0+'    P. '+at(tar),tar,a,597,10.4,font='B')
 rect(left,634,width,129,pale,r=8)
 label(left+16,649,'题设、来源与边界',11.1,deep,'B')
 para('海岛联票是原创教学情境，每道题独立计算。39 项目标按教材检查表拆分、归纳。题号、人物、费用、比例、预警线和评分方法均用于练习。各例的映射用于串联复习，一个目标可能涉及多个管理过程。',left+16,674,width-32,10.4,17.5)
 para('正式答题按题干和适用规范。论文采用本人真实实践，未验证的数据保留为预测。',left+16,735,width-32,10.1,16,slate)
 newpage('log','复习记录与计分',0,'海岛联票','自评')
 cap('复习记录',67,'每组原题 3 项，两组变式各 2 项。每项 1 分，合计 273 分。写作题另按证据、结论、行动自评。')
 for j,x0 in enumerate([0,62,131,188,245,298,369,444]):
  label(left+x0,138,['课次','题号','原题','变式一','变式二','合计','待订正','复查日'][j],9.4,slate,'B')
 for j,p in enumerate(lessons):
  gs=p['goals'];num=len(gs);y=163+j*48;rule(left,y-5,edge)
  cta(p['id'],p['id'],left,y+8,11,font='SB')
  label(left+62,y+8,gs[0]['id']+'–'+gs[-1]['id'][1:],10.3,ink)
  for x,a in zip([131,188,245,298],[num*3,2*num,2*num,7*num]):
   label(left+x+41,y+9,'/ '+str(a),9.5,muted,'S','right')
  for x,n1 in [(368,53),(443,60)]:rule(left+x,y+24,left+x+n1)
 rule(left,541,edge)
 label(left,563,'数值口径',12,deep,'B')
 para('计算中保留原值，最终数值四舍五入到小数点后两位，多余的 0 可省去。百分数按百分值填写，写 85 表示 85%。百分点表示两个百分率直接相减的结果。题中 max 表示取最大值。',left,590,width,10.5,18.5)
 label(left,665,'复查时只看错因',12,deep,'B')
 para('先遮住答案，再检查自己是读错了人群和期间、写错了算式、混淆了单位和符号，还是作出了证据支持不了的判断。错题一周后换一组数字再做。得分用于自测。',left,692,width,10.5,18.5)
def guide(p):
 newpage(p['id'],p['section']+' '+p['name'],0,'绩效推演','导学')
 cap(p['name'],68,p['lead'],p['section'])
 for j,(key,nm)in enumerate([('entry','先记原理'),('remember','到场怎么查'),('connect','联系其他域')]):
  y=138+j*66
  label(left,y,nm,10.6,blue,'B')
  a=para(p[key],left+95,y-.5,width-95,10.5,17.1)
  if a>y+53:overflows.append((page,'guide',a-y))
  rule(left,y+51,edge)
 label(left,344,'本课预期目标',11.7,ink,'B');label(edge,344,'题页     /     解析',9.2,muted,'CN','right')
 for i,g in enumerate(p['goals']):
  y=374+i*35.5
  if i%2==0:rect(left,y-5,width,28,pale,r=4)
  cta(g['id'],q(g),left+8,y+2,10.4,font='SB')
  cta(g['name'],q(g),left+50,y+1,10.3,w=354,fg=ink)
  cta(at(q(g)),q(g),edge-55,y+2,10,font='SB')
  cta(at(ans(g)),ans(g),edge-10,y+2,10,'right',font='SB')
 y=382+len(p['goals'])*35.5
 if y<570:
  label(left,y+9,'写给自己',10.5,blue,'B')
  label(left,y+30,p['frame'],10.3,ink,limit=width)
  pencil(left,y+72,width,int((644-(y+72))/24)+1,24)
 rect(left,648,width,108,pale,r=8)
 matrix(plink(vpath(p)),left+10,660,82)
 textlink('进入本课   /   '+clock(secs(p)),vpath(p),left+110,663,11, font='B')
 label(left+110,690,'普通话合成讲解与同步字幕。计时包含静音读题、作答和讲评。',9.8,slate)
 textlink('教材分节','major/read/'+ke(p['section'])+'-1',left+110,718)
 textlink('目标原表导读','major/atlas/t'+p['table'],left+203,718)
 cta('回顾问题','write',left+312,718)

def question(p,g):
 newpage(q(g),loc(g),0,*two(p,'题目'))
 questionshead(p,g,'闭卷练习')
 cc=g['calc'];a=para(cc['desc'],left,130,width,11.25,19)
 if a>193:overflows.append((page,'question',a))
 rect(left,198,width,40,mist,r=6)
 label(left+14,212,'题中约定',10.1,deep,'B')
 label(left+81,212,g['limit'],10.3,ink,limit=width-95)
 y=para(g['ask'],left,255,width,10.6,17.6)
 if y>297:overflows.append((page,'ask',y))
 for j,v in enumerate(cc['labels']):
  x=left+265*j;label(x,303,v,10.3,deep,'B',limit=108)
  label(x+240,303,cc['tags'][j],9.6,slate,'CN','right')
  rule(x+105,316,x+235-measure(cc['tags'][j],9.6))
 label(left,347,'怎样处置更有依据？',11.2,ink,'B')
 label(edge-47,348,'选择',9.8,muted)
 rule(edge-22,360,edge)
 for j,k1 in enumerate(g['letters']):
  y=378+j*33
  tag('ABC'[j],left,y-3,23,sz=9.3)
  label(left+36,y+1,g['options'][k1][0],10.4,ink,limit=width-39,shrink=False)
 rule(left,475,edge)
 label(left,493,'再做两遍',11.5,ink,'B')
 label(left+76,495,'只替换下列两个参数，其他条件保持不变。仍答上面的两空。',9.6,slate)
 for j,v in enumerate(g['extra']):
  y=525+j*36
  label(left,y+3,'变式'+['一','二'][j],10.2,deep,'B')
  label(left+56,y+3,alts(g,v),10.1,ink,limit=width-239)
  for h in range(2):
   w0=edge-176+91*h;label(w0,y+4,'①②'[h],10.3,muted)
   rule(w0+15,y+17,w0+78)
 rule(left,607,edge)
 label(left,621,'写出原题中的一项事实、能够支持的判断和下一次复查行动。',10.5,ink,'B')
 pencil(left,664,width,3,30)
 footerlink(g)
def alts(g,c):
 return '   /   '.join(m[0]+' '+('第 '+str(num)+' 天'if m[1]=='第几天'else str(num)+m[1])for m,num in zip(g['inputs'],c['ab']))
def cleanNum(v):return ('%.2f'%v).rstrip('0').rstrip('.')
def graph(g,x,y,w,h):
 m=g['plot'];rect(x,y,w,h,pale,r=7)
 label(x+12,y+10,m['title'],9.7,deep,'B',limit=w-24)
 rule(x+12,y+31,x+w-12)
 if m.get('spot'):
  rows=m['rows'];a=y+h-22;base=x+12
  level=lambda r:a-(h-90)*r/m['max']
  for i,b in enumerate(rows):
   wd=(w-24)/10;u=base+wd*i
   rect(u+3,level(b),wd-6,a-level(b),blue if b>5 else '#a5bce2',r=1)
   label(u+wd/2,level(b)-14,str(b),8.4,slate,'SB','center')
  rule(base,level(5),base+w-24,None,blue,.6)
  label(x+12,a+5,'单位为分钟，横线表示 5 分钟。',8.4,muted)
 else:
  neg=any(row[1]<0 for row in m['rows'])
  rows=m['rows'];top=y+41;w0=w-24
  max0=m['max'];base=x+12+(w0*.5 if neg else 0)
  dx=w0/(max0*(2 if neg else 1))
  for i,row in enumerate(rows):
   a=top+i*((h-49)/len(rows));nm,v=row[:2];leftv=row[2]if len(row)>2 else 0
   label(x+12,a,nm,8.6,slate,'CN',limit=w-89)
   label(x+w-12,a,cleanNum(v)+('万元'if m['unit']=='万'else m['unit']),8.8,ink,'B','right',64)
   yy=a+14;rect(x+12,yy,w0,4.5,'#dbe4f2',r=1)
   if v:rect(base+dx*(leftv+min(v,0)),yy,abs(v)*dx,4.5,blue if i==len(rows)-1 else '#7a9cca',r=1)
   if neg or m.get('mark'):
    mx=base+dx*m.get('mark',0)
    rule(mx,yy-1,mx,yy+5.5,deep,.98)
def keypage(p,g):
 newpage(ans(g),loc(g)+'　解析',0,*two(p,'解析'))
 cc=g['calc'];i=g['index']
 questionshead(p,g,'演算与处置')
 label(left,123,'检查目标',10.2,blue,'B')
 label(left+75,123,g['name'],10.5,ink,'B',limit=width-75)
 graph(g,left,151,199,168)
 x=left+219;w=width-219
 for j,t in enumerate(cc['steps']):
  label(x,157+24*j,t,10.1,ink,limit=w)
 rule(x,229,edge)
 label(x,242,'   /   '.join(cc['answers']),12.3,deep,'B',limit=w)
 label(x,268,cc['status'],10.2,ink,'B',limit=w)
 y=para(cc['take'],x,289,w,9.5,14.6,slate)
 if y>323:overflows.append((page,'comment',y))
 for j,k0 in enumerate(g['letters']):
  y=338+32*j
  tag('ABC'[j]+('  选'if j==i else'  误'),left,y,44,mist if j==i else pale,deep if j==i else slate,9.1)
  label(left+56,y+4,g['options'][k0][1],10.2,ink,limit=width-56,shrink=False)
 rule(left,440,edge)
 for j,v in enumerate(g['extra']):
  y=455+j*28
  label(left,y,'变式'+['一','二'][j],10.1,deep,'B')
  label(left+53,y,'    /    '.join(v['answers']),10.2,ink,'B',limit=176)
  label(left+247,y,v['status'],10.2,slate,limit=250)
 rule(left,507,edge)
 h=blk('盯住证据',g['test'],left,523,width,10.3,598)
 h=blk('行动与复查',g['action'],left,599,width,10.3,665)
 rect(left,663,width,76,pale,r=6)
 matrix(plink(vpath(p,g['id'])),left+5,665,70)
 textlink('本题视频',vpath(p,g['id']),left+89,677,10,font='B')
 textlink('管理过程    '+g['p']+'   '+g['processName'],'major/process/'+g['p'],left+198,677,10,w=width-204,font='B')
 y=para(g['fallacy'],left+89,699,width-103,9.4,14.7,slate)
 if y>734:overflows.append((page,'fallacy',y))
 footerlink(g,True)
def transfer(p):
 newpage('w'+p['id'],p['name']+'　写作',0,*two(p,'复述与写作'))
 cap(p['title'],67,p['prompt'],p['id'])
 label(left,132,'参考思路',10.4,blue,'B')
 y=para(p['answer'],left+75,132,width-75,10.3,17.1)
 if y>182:overflows.append((page,'prompt',y))
 rule(left,182,edge)
 gs=p['goals'];height=min(129,551/len(gs))
 for j,g in enumerate(gs):
  y=198+j*height
  cta(g['id'],ans(g),left,y+1,10.7,font='SB')
  x=left+45;w=width-45
  label(x,y,g['prompt'],10.8,ink,'B',limit=w)
  a=para(g['review'],x,y+20,w,10,15.8,slate)
  if a>y+height-10:overflows.append((page,'writing',a-y))
  if height>=118:pencil(x,y+height-43,w,2,26)
  else:rule(x,y+height-16,edge)
 miniCheck(761)

def wrapup():
 newpage('write','从案例走向论文',0,'八大绩效域','现场复盘')
 cap('只用自己能核实的项目经历',68,'先回答左边的筛选问题，再翻到对应练习。找不到真实数据时写验证方法，不把练习数字代入论文。')
 for j,p in enumerate(lessons):
  y=137+j*66
  rule(left,y-8,edge)
  cta(p['name'],'w'+p['id'],left,y,10.8,fg=ink,font='B')
  label(left,y+24,p['frame'],9.85,slate,limit=width-65)
  cta('P. '+at('w'+p['id']),'w'+p['id'],edge,y+12,10.6,'right',font='SB')
 rect(left,675,width,82,pale,r=7)
 label(left+15,688,'一个段落只论证一件事',10.7,deep,'B')
 para('交代当时的约束，写明你据何作出了什么选择、结果如何验证。若目标没完全达到，说明尚存的差距和下一步行动。',left+15,709,width-31,10.3,16.2,slate)
 for p in lessons:transfer(p)
 newpage('bridge','写作框架',0,'海岛联票','可复印')
 cap('把一次判断写成一段经历',68,'按当期题目要求取舍。这是个人素材表，行数与字数仅供自练。')
 for j,(a,b) in enumerate([('背景与角色','写明项目价值、约束、涉及的人和自己能作决定的范围。'),('触发与证据','摘出一条真实记录，注明时点、分母、核对方法和不足。'),('备选与取舍','列出两个做法，解释为什么当前约束下你选择其中一个。'),('行动与协作','写你做了什么，谁批准、谁执行，为什么要这样配合。'),('验证与局限','用同一口径观察改变。说明哪些结论暂时不能支持。'),('改进与迁移','留下一个教训、一条后续动作和能够检验它的信号。')]):
  y=140+j*104
  label(left,y,a,10.7,deep,'B')
  label(left+101,y+.5,b,10.1,slate)
  pencil(left,y+41,width,3,23)
 miniCheck()
 for i,gs in enumerate(chunks(list(byId.values()),20)):
  newpage('index'if not i else'index2','复习索引 '+str(i+1),0,'海岛联票','复习索引')
  cap('从检查目标找到管理动作',68,'蓝色链接对应题页、过程拆解和跨域练习。涉及的管理过程是本例的切入点。',str(i+1)+' / 2')
  for x,t0 in [(0,'题号'),(51,'核查要点'),(222,'相关过程'),(412,'跨域'),(474,'解析')]:
   label(left+x,132,t0,9.1,muted,'B')
  for j,(p,g) in enumerate(gs):
   y=161+j*29.5
   rule(left,y-8,edge)
   cta(g['id'],q(g),left,y,10.1,font='SB')
   label(left+51,y,g['concept'],10.2,ink,limit=158)
   textlink(g['p']+'  '+g['processName'],'major/process/'+g['p'],left+222,y,9.6,w=176)
   cta(g['aux'],q({'id':g['aux']}),left+412,y,10,font='SB')
   cta(at(ans(g)),ans(g),left+477,y,10,font='SB')
  cta('继续查看 G21–G39'if not i else'回到 G01–G20','index2'if not i else'index',edge,761,10,'right')
def make():
 front()
 for p in lessons:guide(p)
 for p,g in byId.values():question(p,g)
 for p,g in byId.values():keypage(p,g)
 wrapup()
if __name__=='__main__':compileBook(name,make)
