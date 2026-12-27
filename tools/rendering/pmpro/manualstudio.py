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
out=Path('/workspace/scratch/pmpro/writing/output')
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
 bookname='信息系统项目管理师　·　从案例到论文'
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




name='信息系统项目管理师-从案例到论文'
base='major/studio'
X=json.loads(Path('writing/books.json').read_text())
refs=json.loads(Path('writing/refs.json').read_text())
projects=X['projects']
N=list(map(int,X['cases'].keys()))
M=list(map(int,X['essays'].keys()))
essays={int(a):b for a,b in X['essays'].items()}
cases={int(a):b for a,b in X['cases'].items()}
asks={int(a):b for a,b in X['asks'].items()}
tree=X['tree']
briefs={a['chapter']:a for a in data['essays']}
uBy={u['code']:u for u in us}
assert set(briefs)==set(M)and all(briefs[n]['project']==cases[n]['project']for n in M)
def section(n):return '大纲 '+str(n)+'　'+classes[n]
def essay(n):return f'e{n}'
def reader(n):return f'r{n}'
def qid(n):return f'q{n}'
def aid(n):return f'a{n}'
def path(n):return f'{base}/case/{n}'
def read(n,part=None):return f'{base}/read/{n}'+('/'+str(part)if part else '')
def proj(n):return projects[cases[n]['project']]
def score(s):return len(re.sub(r'\s','',''.join(''.join(p[3]) for p in s['sections'])))
def finish(n,d,y,top=773):
 if y>top:overflows.append((page,n,d,round(y-top,2)))
 if recording:layouts.append([n,page,d,round(top-y,2)])
def front():
 cover('从案例到论文','在同一份材料里练判断、计算和项目叙述。',[('20','组材料题'),('100','项客观检查'),('16','篇批注示范'),('96','道段落练笔')],[
 ('先做案例','四条记录，四个判断。算一个数，再用三句话提出行动建议。',qid(3)),
 ('核对依据','逐项说明证据，分开核对判断、计算和简答，再回到教材。',aid(3)),
 ('拆解论文','从题意与项目记录读起。每篇六节，每节都有批注和练笔。',essay(5)),
 ('用自己的项目重写','核实事实、权限和数据来源，写一遍，再换一个方向复用材料。','mine')
 ],base)
 newpage('toc','按大纲找题',running='方向索引')
 cap('先做一组，再写一段',65,'页码可直接跳转。大纲 3 至 20 及 24、25 练案例，5 至 20 同时练论文。','2023 版')
 rect(left,124,width,26,mist,r=4)
 cols=[(8,'大纲方向'),(166,'模拟项目'),(306,'题纸'),(361,'讲评'),(417,'拆题'),(476,'正文')]
 for x,s in cols:label(left+x,132,s,9.4,deep,'B','center'if x>=300 else 'left')
 for j,n in enumerate(N):
  y=161+j*24
  if j%2:rect(left,y-5,width,22,pale,r=3)
  textlink(n2(n)+'　'+classes[n],'!!'+qid(n),left+8,y,10,w=147,color=ink)
  textlink(proj(n)[0],'!!src'+str(cases[n]['project']),left+166,y,9.7,w=118)
  for (x,s),z in zip(cols[2:],[qid(n),aid(n),essay(n),reader(n)]):
   if x<400 or n in M:textlink(at(z),'!!'+z,left+x,y,10.3,'center',font='SB')
   else:label(left+x,y,'—',9.5,muted,'CN','center')
 rule(left,642,edge)
 for j,(bid,t,d)in enumerate([('sources','真实资料与虚构情节','7 个公开来源，只引用可核实的业务背景。'),('wbs','五层分解与矩阵','按范围管理样题练追踪。'),('network','双路径与仪器日历','算出每个交接时点。'),('mine','项目事实与改稿','用自己的证据重新作答。'),('log','三科复查表','按方向记录下一次练习。')]):
  y=658+j*23;textlink(t,'!!'+bid,left+8,y,10,font='B')
  label(left+166,y,d,9.7,slate)
  textlink(at(bid),'!!'+bid,left+476,y,10,'center',font='SB')
 for colNo,g in enumerate([[0,1,2,3],[4,5,6]]):
  newpage('sources'+('2'if colNo else ''),'公开背景与模拟项目 '+str(colNo+1),running='来源与使用边界',sub=str(colNo+1)+' / 2')
  cap('事实可以查，经历要亲历',65,'点击蓝色来源查公开材料。每项下方的学习项目、金额、人员、对话与成效均为虚构。')
  y=130
  for z in g:
   a,b=projects[z],refs[z];bookmark('src'+str(z));rule(left,y,edge)
   label(left,y+12,b[0],13,ink,'B',limit=230)
   textlink(b[2],b[3],edge,y+14,9.6,'right',w=246)
   v=para(b[4],left,y+38,width,10.4,16.4,slate)+6
   rect(left,v,width,62,mist,r=5)
   label(left+11,v+8,'模拟　'+a[0],10.4,deep,'B')
   label(edge-10,v+9,'　·　'.join(a[2:4]),9.5,slate,'CN','right',251)
   para(a[5],left+11,v+28,width-100,9.4,14)
   textlink('去练习',base+'/projects/'+str(z),edge-12,v+31,9.6,'right')
   y=v+76
  if colNo:
   y+=3
   label(left,y,'同一组材料的三次使用',12.5,ink,'B');y+=26
   for i,s in enumerate(['案例只看题面。支持要能指明依据，反驳要指出冲突，证据不足时写清还缺什么。','论文先审题。示范用后续处置补足教学情节，不得倒推案例当时已知的事实。','改稿只写本人可验证的工作。隐去身份、客户、密钥和受限数据，遵循实际试题要求。','本册按公开大纲编写原创练习，判断与分项核对只用于学习，不代表官方题型或评分。']):
    label(left,y,str(i+1),10.3,blue,'SB')
    y=para(s,left+21,y,width-24,10.2,16,slate)+6
  finish(colNo,'来源',y,785)
def titlecase(n,ans):
 t=cases[n];u=uBy[t['k']]
 newpage(aid(n) if ans else qid(n),('讲评　'if ans else '答题　')+section(n),running=section(n),sub='讲评'if ans else '材料题')
 label(left,67,t['title'],17,ink,'B',limit=width-90)
 if not ans:
  matrix(plink(path(n)),edge-62,57,62)
  label(left,96,'模拟　'+proj(n)[0]+'　 /　'+t['lead'],10,slate,limit=width-72)
 else:
  textlink('回题纸　'+at(qid(n)),'!!'+qid(n),edge,72,10,'right')
  label(left,97,proj(n)[0]+'　·　先核对材料时点，再查正文中的后续处理。',10,slate)
 rule(left,125,edge)
def question(n):
 a=cases[n];titlecase(n,False)
 y=142
 for j,p in enumerate(a['records']):
  tag(n2(j+1),left,y-2,29,sz=9)
  y=para(p,left+42,y,width-42,10.4,16.8)+11
 y=max(y,324)
 rect(left,y,width,27,mist,r=5)
 label(left+10,y+7,'逐项判断　圈出一项',10.1,deep,'B')
 for j,s in enumerate(['支持','反驳','不足']):label(edge-106+j*42,y+8,s,9.2,deep,'B','center')
 y+=34
 for j,(v,s,t)in enumerate(a['q']):
  label(left+6,y+1,chr(65+j),10.6,blue,'SB')
  z=para(s,left+28,y,width-163,10.2,15)
  for i in range(3):rect(edge-111+i*42,y+2,10,10,None,muted,r=1)
  y=max(y+21,z+4)
  rule(left,y,edge);y+=7
 y+=3
 r,v,u,p=a['calc']
 label(left,y,'算一算',10.6,deep,'B')
 y=para(r,left+55,y,width-55,10.3,16)
 label(left,y+11,'列式',9.8,slate)
 rule(left+32,y+24,edge-112)
 rule(edge-102,y+24,edge-44)
 label(edge-38,y+11,u,9.6,slate,limit=38)
 y+=43
 label(left,y,'写一段',10.6,deep,'B')
 y=para(a['task'],left+55,y,width-55,10.3,16)
 finish(n,'案例',y,665)
 pencil(left,y+22,width,1+int((731-y-22)/24),24)
 textlink('对照讲评　'+at(aid(n)),'!!'+aid(n),left,755,10,font='B')
 label(edge,755,'以本页记录为准。没有提供的事实，不能用自己的猜测补足。',9.4,muted,'CN','right')
def answer(n):
 a=cases[n];titlecase(n,True)
 y=140
 for j,(v,s,t)in enumerate(a['q']):
  tag(chr(65+j)+'　'+{'正':'支持','误':'反驳','缺':'不足'}[v],left,y-2,60,sz=10)
  y=para(s,left+74,y,width-74,10.25,16,ink,'B')+5
  y=para(t,left+74,y,width-74,10.25,16.4,slate)+9
  rule(left,y,edge);y+=13
 y=max(y,415)
 r,v,u,p=a['calc']
 label(left,y,'计算　'+str(v)+' '+u,11,deep,'B')
 y=para(p,left,y+24,width,10.4,17)+11
 label(left,y,'简答核对　每一点都要在自己写下的答案里找得到',10.6,deep,'B')
 y+=25
 for j,s in enumerate(a['keys']):
  rect(left,y+1,9,9,None,muted,r=1.3)
  label(left+20,y,s,10.1,slate)
  y+=19
 y+=4
 L=lines(a['sample'],width-28,10.5);h=18*len(L)+20
 rect(left,y,width,h,pale,r=6)
 y=para(a['sample'],left+14,y+11,width-28,10.5,18)+18
 finish(n,'讲评',y,733)
 u=uBy[a['k']]
 rule(left,731,edge)
 textlink('读讲义　'+u['code']+' '+u['title'],quick(u),left,751,9.7,w=200)
 textlink('听配套微课',watch(u),left+222,751,9.7)
 if n in M:textlink('接着读论文　'+at(essay(n)),'!!'+essay(n),edge,751,10,'right',font='B')
 else:textlink('同方向案例训练','major/cases/'+str(n),edge,751,10,'right',font='B')

def outline(n):
 a=essays[n];b=briefs[n];pr=proj(n)
 newpage(essay(n),section(n)+'　'+b['title'],running=section(n),sub='拆题')
 label(left,66,b['title'],17,ink,'B',limit=width-70)
 label(left,99,a['title']+'　·　模拟项目　'+pr[0],10.3,slate)
 matrix(plink(read(n)),edge-65,55,65)
 rule(left,125,edge)
 y=140
 label(left,y,'审题',11,deep,'B')
 y=para(b['focus'],left+53,y,width-53,10.7,17)+10
 for j,p in enumerate(b['seq']):
  tag(n2(j+1),left,y-2,32)
  y=para(p,left+53,y,width-53,10.1,16.4,slate)+10
 y+=6
 label(left,y,'项目记录',11,deep,'B')
 label(edge,y+1,pr[4]+'　·　'+pr[3],9.5,slate,'CN','right')
 y+=25
 grid=a['grid'];xs=len(grid[0]);ws=([138,86,110,width-334]if n==10 else [137,122,124,width-383]if n==9 else [112,99,99,102,width-412]if xs==5 else [126,128,124,width-378])
 for j,row in enumerate(grid):
  if j%2==0:rect(left,y,width,23,mist if not j else pale,r=3)
  for kcol,s in enumerate(row):
   x=left+sum(ws[:kcol])
   label(x+7,y+6,s,9.5,deep if not j else ink,'B'if not j else'CN',limit=ws[kcol]-14)
  y+=23
 y+=17
 label(left,y,'先试写',10.8,deep,'B')
 y=para(a['hook'],left+62,y,width-62,10.6,17)+12
 label(left,y,'常见空话',10.3,slate,'B')
 y=para(a['weak'],left+62,y,width-62,10.2,16,slate)+9
 label(left,y,'改写思路',10.3,deep,'B')
 y=para(a['fix'],left+62,y,width-62,10.4,16.6)+8
 label(left,y,'回查材料',10.3,slate,'B')
 y=para(b['artifacts'],left+62,y,width-62,10.2,16,slate)+7
 finish(n,'拆题',y,680)
 if y<625:pencil(left,y+18,width,1+int((667-y-18)/21),21)
 rule(left,689,edge)
 label(left,705,'教学虚构　'+str(score(a))+' 字符的正文示例，批注、图表及空白不计入。按实际试题要求作答。',9.5,muted)
 textlink('案例　'+at(qid(n)),'!!'+qid(n),left,750,10.2)
 textlink('批注正文　'+at(reader(n)),'!!'+reader(n),left+102,750,10.2,font='B')
 if n in (9,10):
  h='wbs'if n==9 else'network'
  textlink(('五层分解　'if n==9 else'网络推演　')+at(h),'!!'+h,left+230,750,10.2)
 textlink('写自己的项目','compose/'+b['id'],edge,750,10,'right')
def readpage(n,j):
 a=essays[n];b=briefs[n];idx=2*j;key=reader(n)+(('-'+str(j+1))if j else'')
 part=a['sections'][idx:idx+2];pro=proj(n)[0]
 newpage(key,str(j+1)+'　'+part[0][1]+'　/　'+part[1][1],1,running=section(n),sub='教学虚构　'+str(j+1)+' / 3')
 label(left,63,a['title'],15.6,ink,'B',limit=304)
 textlink('审题　'+at(essay(n)),'!!'+essay(n),edge-150,67,9.7)
 textlink('练笔　'+at('tasks'+str(n//4)),'!!tasks'+str(n//4),edge-73,67,9.7)
 rule(left,94,edge)
 def layout(sz):
  result=[]
  for i,(code,title,note,pp)in enumerate(part):
   L=[lines(p,width,sz)for p in pp]
   h=len(lines(note,width-23,9.3))*14+17
   result.append((L,h))
  return sum(len(p) for L,h in result for p in L),sum(24.5+h+4*(len(L)-1)+6 for L,h in result),result
 for size in [11.1,10.95,10.8,10.65,10.5,10.35,10.2,10.05,9.9,9.75,9.6,9.45]:
  nl,fixed,ls=layout(size)
  lead=min(19.25,(552-fixed)/nl)
  if lead>=1.48*size:break
 if lead<size*1.44:overflows.append((page,n,'tight',size,lead))
 y=109
 for i,(code,title,note,pp)in enumerate(part):
  z=idx+i+1;u=uBy[code];bookmark('p'+str(n)+'-'+str(z))
  label(left,y,n2(z),11,blue,'SB')
  label(left+27,y-1,title,11.8,deep,'B',limit=306)
  textlink('讲义 '+code,quick(u),edge-72,y+1,9.4,'right')
  textlink('配套微课',watch(u),edge,y+1,9.4,'right')
  y+=24.5
  for krow,q in enumerate(ls[i][0]):
   if krow:y+=4
   for l in q:
    label(left,y,l,size,ink,'CN',limit=width+.05,shrink=False);y+=lead
  y+=6
  rect(left,y,width,ls[i][1],mist,r=5)
  para(note,left+11,y+8,width-23,9.3,14,deep)
  y+=ls[i][1]+(13 if not i else 0)
 finish(n,'正文',y,684)
 y=max(583,y+14)
 rule(left,y-3,edge)
 for u in range(2):
  t=y+11+u*25
  textlink('写 '+n2(idx+u+1),read(n,idx+u+1),left,t,9.6,font='B')
  label(left+47,t,asks[n][idx+u],10.2,slate,limit=width-47)
 if y<668:pencil(left,y+70,width,1+int((743-y-70)/21),21)
 textlink('打开讲义',quick(uBy[part[0][0]]),left,762,9.7)
 label(left+80,762,'请按实际经历练笔，示范中的角色和数字不可照搬。',9.1,muted)
 if j<2:textlink('接着读　'+at(reader(n)+'-'+str(j+2)),'!!'+reader(n)+'-'+str(j+2),edge,762,9.7,'right')
 else:textlink('开始写作','compose/'+b['id'],edge,762,9.7,'right')
def exercises():
 for m,group in enumerate([[5,6,7],[8,9,10,11],[12,13,14,15],[16,17,18,19],[20]]):
  newpage('tasks'+str(m+1),'逐段练笔　'+str(group[0])+'—'+str(group[-1]),running='练笔清单',sub=str(m+1)+' / 5')
  cap('换成自己的项目，照着问题写',63,'每道题对应正文的一节。先遮住示范，用本人可核实的事实作答，再对照批注。')
  for i,n in enumerate(group):
   x=left;y=129+i*157
   rule(left,y,edge)
   textlink(n2(n)+'　'+briefs[n]['title'],'!!'+essay(n),left,y+10,11.8,font='B',w=334)
   textlink('在写作区练习','compose/'+briefs[n]['id'],edge,y+12,9.7,'right')
   for j,z in enumerate(asks[n]):
    ty=y+36+j*18.5
    rect(x,ty+1,9,9,None,muted,r=1.5,lw=.55)
    label(x+17,ty,n2(j+1),10,slate,'SB')
    label(x+43,ty,z,10.3,ink,limit=404)
    textlink('读 '+at('p'+str(n)+'-'+str(j+1)),'!!p'+str(n)+'-'+str(j+1),edge,ty,9.6,'right')
  if m==0:
   rule(left,612,edge)
   label(left,629,'先独立写，再看示范',12,deep,'B')
   para('批注解释每一节做了什么。写作时可以根据题面合并、拆开或重排段落。若题目要求绘制表格或图，单独检查编号、层级、数据和正文能否对应。第 9、15 项另可对照公开大纲中的两道论文样题。',left,658,width,11,18.5)
   textlink('查看两道大纲样题','outline/writing',left,739,10.4)
   textlink('填写项目事实　'+at('mine'),'!!mine',edge,739,10.4,'right')
  if m==4:
   for i,hd in enumerate(['岗位权限','一项取舍','效果和局限']):
    y=308+i*145
    label(left,y,hd,11,deep,'B')
    pencil(left,y+37,width,4,24)
def network():
 n=10
 newpage('network','进度推演　从两条路径到交接记录',running='进度管理',sub='图与计算')
 cap('同一台仪器不能去两个地方',64,'局部网络以工作日计。上、下两路都结束后才能进入 F。下图先只画业务依赖。')
 def node(x,y,code,t):
  rect(x-39,y-21,78,42,mist,line,r=6)
  label(x,y-14,code,10.8,deep,'SB','center');label(x,y+2,t,9.3,slate,'CN','center')
 def arrow(pts):
  for z,(x,y) in enumerate(pts[1:]):rule(*pts[z],x,y,slate,.9)
  x,y=pts[-1];rule(x,y,x-5,y-3,slate,.9);rule(x,y,x-5,y+3,slate,.9)
 cx=[left+47,left+186,left+326,edge-47]
 for f,p in enumerate([(160,'B / 4','上游校准','D / 3','上游核对'),(241,'C / 3','下游校准','E / 2','下游核对')]):
  y=p[0]
  arrow([(cx[0]+39,200),(cx[0]+64,200),(cx[0]+64,y),(cx[1]-39,y)])
  arrow([(cx[1]+39,y),(cx[2]-39,y)])
  arrow([(cx[2]+39,y),(cx[2]+67,y),(cx[2]+67,200),(cx[3]-39,200)])
  node(cx[1],y,p[1],p[2]);node(cx[2],y,p[3],p[4])
 node(cx[0],200,'A / 2','准备');node(cx[3],200,'F / 2','联报演练')
 label(left,288,'上路 2＋4＋3＋2＝11 天。下路 2＋3＋2＋2＝9 天。资源不限时，下路共享 2 天总时差。',10.3,ink)
 label(left,328,'批准基准　先 B 后 C',12,deep,'B')
 x=left+85;w=(width-85)/13
 for j in range(13):label(x+w*(j+.5),362,str(j+1),10,slate,'S','center')
 for i,(t,a,b) in enumerate([('准备 A',0,2),('上游校准 B',2,6),('下游校准 C',6,9),('上游核对 D',6,9),('下游核对 E',9,11),('演练 F',11,13)]):
  y=385+i*27
  label(left,y,t,10.2,deep if i in(1,2)else ink)
  for j in range(13):rect(x+j*w+1,y-3,w-2,17,pale,r=2)
  rect(x+a*w+1,y-3,w*(b-a)-2,17,blue if i in(1,2)else '#d1dcec',r=3)
  label(x+w*(a+b)/2,y,str(b-a),9,white if i in(1,2)else deep,'SB','center')
 label(left,556,'深蓝为独占同一台仪器的时段。若先 C 后 B，上游核对要等到第 9 天末才能开始，项目需 14 天。',9.7,slate,limit=width)
 rule(left,589,edge)
 for j,(txt,t)in enumerate([('获批','B 到第 6 天，C 和 D 都到第 9 天，E 到第 11 天，F 到第 13 天。'),('预警','第 5 天末 B 尚需 3 天。按原顺序，B 到第 8 天，E 到第 13 天，F 到第 15 天。'),('纠偏','获批替班后 B 到第 7 天，C 到第 9 天，D 到第 10 天，E 到第 11 天，F 到第 13 天。')]):
  label(left,611+j*37,txt,10.3,deep,'B')
  label(left+53,611+j*37,t,10.1,ink,limit=width-53)
 textlink('回看进度正文　'+at(reader(n)),'!!'+reader(n),left,754,10)
 textlink('再做材料题　'+at(qid(n)),'!!'+qid(n),edge,754,10,'right')
def wbs():
 newpage('wbs','范围追踪　核心分支到第五层',running='范围管理',sub='五层分解')
 cap('让需求编号找到工作包',64,'南丘证照核验协作。项目为第一层，核验判断与例外处置展开到第五层。')
 for j,z in enumerate(tree):
  rid,t=z.split(' ',1);d=rid.count('.')
  y=138+j*23.8
  if d<=1:rect(left,y-4,width,20,mist,r=3)
  elif d==4:rect(left,y-4,width,20,pale,r=3)
  label(left+9+24*d,y,rid,10.3,blue if d==4 else deep,'SB')
  label(left+82+24*d,y,t,10.5,ink,'B'if d<=1 else'CN')
  if d==4:
   row=next(t for t in essays[9]['grid'][1:]if rid in t[1])
   label(edge-9,y,'　·　'.join(q.split(' ')[0]for q in [row[0],row[2],row[3]]),10.1,blue,'B','right')
 rule(left,669,edge)
 para('核对父子范围。例外转办决定任务是否唯一，办理回执决定如何查号和去向，两项分别验收。核心功能之外保留项目管理、环境接入、验证、培训和移交。按实际项目继续细分其他分支。',left,688,width,10.4,17.2,slate)
 textlink('对照四行需求矩阵　'+at(essay(9)),'!!'+essay(9),left,757,10)
 textlink('大纲原题','outline/writing',edge,757,10,'right')

def mine():
 newpage('mine','本人的项目事实',running='项目卡',sub='可复印')
 cap('把自己的证据放进来',65,'请勿填入真实姓名、受限机构名称、客户标识、商业秘密及敏感信息。')
 for j,(k,s)in enumerate([
 ('背景','需要解决什么实际问题？只写本人确实参与的部分。'),('边界','项目周期、团队、规模、主要成果和排除项。'),('权限','我能决定什么？哪些事项要由谁批准？'),('证据','一个有时间和责任人的具体材料，怎样核对版本与来源？'),('取舍','我提出过哪些方案？哪一项被放弃，为什么？'),('结果','前后是否同一口径？还有什么无法证明，谁继续跟踪？')]):
  y=139+j*104
  label(left,y,k,11,deep,'B')
  label(left+55,y+1,s,10.2,slate)
  pencil(left,y+36,width,3,24)
 newpage('fix','一页改稿',running='改稿单',sub='可复印')
 cap('从一句空话到一段论证',65,'先随手写一段。遮住示范，核查人、事、时点和数字，最后只改最薄弱的一处。')
 for j,(k,s,h)in enumerate([('原句','抄下自己文章里最笼统的一句话。',3),('材料','什么事实触发了这次选择？谁有权作出决定？',4),('验证','列一次数值、证据或反例。能证明到什么程度？',4),('改稿','只用可核实的事实，回答同一道子问题。',7)]):
  y=[139,265,412,555][j]
  label(left,y,k,11,deep,'B')
  label(left+55,y,s,10.4,slate);pencil(left,y+34,width,h,24)
 miniCheck()
 newpage('log','复习记录',running='复习记录')
 cap('哪些方向还要重写',65,'每组先做四个判断和一个数值，再按三项简答要点核对。论文练笔另记。')
 cols=[(8,'大纲方向'),(189,'判断 / 4'),(254,'计算 / 1'),(320,'简答 / 3'),(394,'练笔 / 6'),(473,'复查日')]
 rect(left,124,width,26,mist,r=4)
 for x,s in cols:label(left+x,132,s,9.5,deep,'B','center'if x>20 else'left')
 for j,n in enumerate(N):
  y=162+j*27;textlink(n2(n)+'　'+classes[n],'!!'+qid(n),left+7,y,10,w=148)
  if n not in M:label(left+394,y,'—',10,slate,'CN','center')
  rule(left,y+18,edge)
 for p in [159,221,287,356,432]:rule(left+p,151,left+p,693)
 label(left,717,'复查提示',10,deep,'B')
 label(left+66,717,'把错误分为看错记录、缺少依据、口径混淆、权限越界或表达不清。',9.8,slate)
 textlink('核对站内记录',base+'/report',left,756,10)
 textlink('返回项目卡　'+at('mine'),'!!mine',edge,756,10,'right')
def body():
 front()
 for n in N:question(n)
 for n in N:answer(n)
 for n in M:
  outline(n)
  for j in range(3):readpage(n,j)
 exercises()
 wbs();network();mine()
if __name__=='__main__':compileBook(name,body)
