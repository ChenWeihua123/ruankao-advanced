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
 # Original diagram of the twelve management principles around one value target.
 if not recording:
  cx=edge-81;cy=173
  for rr in [21,44,64]:
   c.setLineWidth(.7);c.setStrokeColor(col(line));c.circle(cx,H-cy,rr,stroke=1,fill=0)
  for j in range(12):
   a=math.pi*j/6
   x,y=cx+math.cos(a)*64,cy+math.sin(a)*64
   x1,y1=cx+math.cos(a+math.pi/6)*42,cy+math.sin(a+math.pi/6)*42
   rule(x,y,x1,y1,line,.7);rule(x1,y1,cx+20*math.cos(a),cy+20*math.sin(a),line,.7)
   c.setFillColor(col(blue if j%3==0 else vivid));c.circle(x,H-y,4.1 if j%3==0 else 2.5,fill=1,stroke=0)
   c.setFillColor(col(deep));c.circle(x1,H-y1,2,fill=1,stroke=0)
  c.setFillColor(col(deep));c.circle(cx,H-cy,11.2,stroke=0,fill=1)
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
 textlink('进入私有学习站  ↗',route,left+67,759,10.5,font='B')
 label(left+67,781,'二维码和蓝色站内链接需登录站点所有者账号。纸质讲义可独立使用。',9.5,slate)
 label(edge,795,f'{total} 页',10,muted,'CN','right')
def titleOf(n):
 return (f'第 {n} 章' if n<=24 else f'第 {n} 项')+'　'+classes[n]
def compileBook(name,fn):
 global page,pages,where,recording,checks,overflows,c,k,volume,total,backName,backPath,bookname,layouts
 k='pm';volume='第 4 版教材    /    2023 版考试大纲'
 bookname='信息系统项目管理师　·　考点辨析课'
 backName='答案速查'
 backPath='!!answers'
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

clinicName='信息系统项目管理师-考点辨析课'
abc='ABC'
base='major/clinic/'
demo='tests only'in (web/'data/clinic.js').read_text()[:40]
if demo:
 assert '--draft'in sys.argv or '--plan'in sys.argv
 out=root/'draft'
 out.mkdir(exist_ok=True)
book=jsread('clinic.js')
bycode={u['code']:u for u in us}
fixid=lambda prefix,code:prefix+code.replace('.','-')
def fmt0(row,n,i):
 code,pp,ask,opts,ans,clue,ex,start,reveal,end,script=row
 u=bycode[code];assert u['chapter']==n
 return dict(code=code,pg=pp,q=ask,options=opts,key=ans,clue=clue,ex=ex,time=clock(start/12),sec=start/12,n=n,idx=i,script=script,
   ans=abc[ans],u=u,read=quick(u),play=base+str(n)+'/film/'+ke(code),url=base+str(n)+'/'+ke(code))
records={f['n']:[fmt0(row,f['n'],i+1) for i,row in enumerate(f['items'])]for f in book}
every=sum(records.values(),[])
assert [u['code']for u in us]==[s['code']for s in every] and len(every)==429
def splitPages(rows):
 # Use the same page groups on the question and key sides.
 pg=math.ceil(len(rows)/5);a,b=divmod(len(rows),pg)
 return [rows[j*a+min(j,b):(j+1)*a+min(j+1,b)] for j in range(pg)]
sizes={n:splitPages(rows)for n,rows in records.items()}
def chapname(n):return ('第 '+str(n)+' 章' if n<25 else '大纲 '+str(n))+'　'+classes[n]
def id1(n,answer=False,s=0):return ('A' if answer else 'Q')+n2(n)+'-'+str(s+1)
def clink(name,where0,x,y,size=10,align='left',w=None,color=blue,font='CN'):
 textlink(name,'!!'+where0,x,y,size,align,w,color,font)
def cxIntro():
 cover('考点辨析课','先圈出题干中的限制条件。作答后再回到讲评中，找出排除另外两项的依据。',[('24','教材章节'),('3','大纲补充单元'),('429','原创单选题'),('26','配套视频')],
 [('全书导航','按章查找试题、讲评和对应视频。题号与精讲课程一致。','toc'),
  ('闭卷题纸','每题选一项，在横线上写出关键理由。另备草稿纸进行计算。',id1(1)),
  ('答案速查表','用题号或章节题序核对所选字母，记录需要重练的题目。','answers'),
  ('逐题解析','看清判断依据，回到教材对应的页码。扫描二维码可观看本页讲评。',id1(1,True))],'major/clinic')
 newpage('toc','全书导航',0,'题纸与解析','按章查找')
 cap('全书导航',65,'点选章名或页码跳到纸面练习，点击时长观看整章。印刷页以教材第 4 版为准。','429 题')
 headers=['章 / 项','专题','题数','练习页','解析页','连播']
 atx=[left+8,left+60,edge-175,edge-121,edge-65,edge-10]
 rect(left,123,width,22,mist,r=3)
 for j,title in enumerate(headers):label(atx[j],129,title,9.4,deep,'B','left' if j<2 else 'right')
 for n,rows in records.items():
  y=145+(n-1)*22.3
  label(atx[0],y+6.2,n2(n),10.1,slate,'SB')
  clink(classes[n],id1(n),atx[1],y+5.5,10.1,'left',236,ink)
  label(atx[2],y+6.1,len(rows),10.2,slate,'S','right')
  for yes,colid in [(False,3),(True,4)]:
   bid=id1(n,yes);clink(at(bid),bid,atx[colid],y+6.1,10.3,'right',34,blue,'SB')
  textlink(clock(round(book[n-1]['seconds'])),base+str(n)+'/film',atx[5],y+6.2,10,'right',38,blue,'S')
  rule(left,y+22.3,edge)
 clink('答题记录与错因复盘','log',left,744,10,font='B')
 clink('答案速查表','answers',left+151,744,10,font='B')
 textlink('网页选印错题  ↗',base+'paper/miss',edge,744,10,'right')
 label(left,765,'全册为原创训练，三选一用于概念辨析。第 25、26 项为大纲补充。二维码与网页进度仅供站点所有者使用。',9,muted,limit=width)
def cxLog():
 newpage('log','答题记录与错因复盘',0,'闭卷自测','复盘页')
 cap('答题记录与错因复盘',66,'每次集中解决一类错误。先写错因，再换一个条件推理。可按需复印这一页。')
 rect(left,123,width,89,mist,r=6)
 label(left+14,136,'示范　·　把选错的原因变成下一次能用的规则',10.8,deep,'B')
 para('误读“超过 5%”为“达到 5%”。先把文字翻译成大于号。若总数是 200，恰好 10 项时不满足条件，增加第 11 项才满足。下次遇到“至少、不超过、仅当”，先把边界值代进去。',left+14,158,width-30,10.5,17.7)
 hdr=['题号','原选 / 正解','我漏掉的条件与判断依据','重练日期','通过']
 cols=[left,left+63,left+140,edge-117,edge-47,edge]
 y=238
 rect(left,y,width,26,mist,r=4)
 for i,word in enumerate(hdr):label((cols[i]+cols[i+1])/2,y+8,word,9.2,deep,'B','center')
 for j in range(10):
  a=y+26+45*j
  rule(left,a+45,edge)
  label((cols[1]+cols[2])/2,a+17,'/',11,muted,'S','center')
  rect(edge-29,a+17,11,11,None,muted,2,.6)
 for x in cols[1:-1]:rule(x,y+26,x,y+476)
 label(left,734,'本轮练习',9.6,slate,'B')
 for i,k0 in enumerate(['总题数','首答正确','复测正确','仍需回看']):
  x=left+81+109*i
  label(x,734,k0,9.7,slate)
  rule(x+43,745,x+96)
 label(left,762,'扫题纸上的二维码录入。留空题沿用原进度，选择“仅核对”时不记分。',9.5,slate)
 textlink('查看大纲成绩  ↗',base+'report',edge,762,9.5,'right')
def answerIndex():
 newpage('answers','答案速查表',0,'快速核对','答完再翻')
 cap('答案速查表',66,'每行按本章题序排列，五题一组。点章号回到题纸，点右侧页码查看原因。','A / B / C')
 y=124;rect(left,y,width,23,mist,r=3)
 label(left+8,y+6,'章 / 项',9,deep,'B')
 for j in range(7):label(left+57+j*56.6,y+6,f'{5*j+1:02d} - {5*j+5:02d}',9.15,deep,'SB')
 label(edge-7,y+6,'解析页',9,deep,'B','right')
 for n,rows in records.items():
  top=y+23+(n-1)*22.45
  clink(n2(n),id1(n),left+10,top+6.1,10.1,font='SB')
  for j,group in enumerate(chunks(rows,5)):
   for k0,r in enumerate(group):
    p=id1(n,True,next(i for i,g in enumerate(sizes[n])if r in g))
    x=left+57+56.6*j+9.53*k0
    label(x,top+6,r['ans'],9.35,deep if j%2 else ink,'SB')
    jump(p,x-.9,top+3,9.46,16)
  clink(at(id1(n,True)),id1(n,True),edge-8,top+6.1,10.2,'right',38,blue,'SB')
  rule(left,top+22.45,edge)
 label(left,750,'提示',10,deep,'B')
 label(left+38,750,'题号含章、节及小节，题序则是本章第几题。页眉与每道题前都标明顺序。',9.8,slate)

def markcode(s,answer=False):return fixid('a'if answer else 'q',s['code'])
def pgLink(s,full=True):
 return '教材第 '+str(s['pg'])+' 页' if s['pg'] else '大纲第 '+str(s['n'])+' 项'
def qrow(s,top,h):
 code=s['code'];bid=markcode(s);bookmark(bid)
 tag(n2(s['idx']),left,top,28,sz=9)
 textlink(code,s['url'],left+39,top+3.5,10.8,font='SB')
 label(left+99,top+4,pgLink(s),9.3,muted)
 label(edge-150,top+3.4,'选择',9.35,slate)
 rect(edge-122,top+1.6,22,15,None,muted,2)
 dest=markcode(s,True)
 clink('解析   '+at(dest),dest,edge,top+3.1,9.9,'right',74)
 lns=lines(s['q'],width-39,11.2,'B')
 assert len(lns)<=2,(code,lns)
 y=para(s['q'],left+39,top+25,width-39,11.2,17.8,ink,'B')
 # Fixed horizontal slots never alter the order printed or shown on video.
 lengths=[measure(opt,10.38,'CN')for opt in s['options']]
 room=width-39
 slot=[max(92,l+28)for l in lengths]
 delta=(room-sum(slot))/3
 x=left+39
 for i,b in enumerate(s['options']):
  w=slot[i]+delta
  label(x,y+5,abc[i],10.7,blue,'SB')
  label(x+16,y+4.4,b,10.38,ink,'CN',limit=w-19)
  x+=w
 foot=top+h-26
 label(left+39,foot,'理由',9.25,muted)
 rule(left+70,foot+11,edge)
 if y+16>foot-3.5:overflows.append((page,'opt',code,y,foot,h))
 if h>145:pencil(left+70,foot-22,width-70,1)
def arow(s,top,h):
 code=s['code'];bid=markcode(s,True);bookmark(bid)
 tag(n2(s['idx']),left,top,28,sz=9)
 textlink(code,s['url'],left+39,top+3.5,10.8,font='SB')
 label(left+101,top+2.7,s['ans'],12,deep,'SB')
 label(left+118,top+2.7,s['options'][s['key']],10.75,ink,'B',limit=213)
 textlink(s['time']+'  ↗',s['play'],edge-74,top+3,9.8,'right',59,blue,'CN')
 dest=markcode(s)
 clink('题纸   '+at(dest),dest,edge,top+3.1,9.75,'right',68)
 textlink(s['clue'],s['read'],left+39,top+24.5,10.5,'left',282,deep,'B')
 textlink(pgLink(s),('major/page/'+str(s['pg']) if s['pg']else 'major/syllabus/'+str(s['n'])),edge,top+25,9.3,'right',96,slate)
 y=para(s['ex'],left+39,top+43,width-39,10.6,16.5,ink)
 if y>top+h-6:overflows.append((page,'exp',code,y,top+h))
 if h>149:
  label(left+39,top+h-28,'再想一步',9.2,muted)
  rule(left+95,top+h-17,edge)
def extraDrill(n,ans,y):
 q,a={
  25:([
  '一名同事发现采购评分表漏掉一项扣分。补录后，原来排名第一的供应商会退居第二。负责人要求先按旧表报批，再找时间“完善附件”。',
  '如果你是评审秘书，今天必须保留哪些证据？应由谁复核？请写出既保护公正性又能限制材料扩散的三步处理方案。'],[
  '先复核评分规则、原始打分、扣分依据、计算版本及报告流转状态。保留原表与发现时间，拒绝以明知不准确的材料报批。',
  '只向有权的评审负责人和监督渠道说明事实，申请按规则暂停报批并由独立人员复核。不要替评审人私改分数，也不向无关人员传播投标材料。',
  '按复核结论更新版本、记录理由并重新履行审批和通知程序。若本人存在利益冲突，应先披露并回避。表内错误与供应商违规是两个待分别查证的判断。']),
  26:([
  'The board approved a pilot, subject to a capacity review. Production rollout requires a separate vote.',
  '项目组把这段话写成“董事会已同意全面上线”。请划出两个约束，用一句中文把审批范围改写准确。'],[
  '审批对象是 a pilot，即试点。subject to a capacity review 表示还附有容量审查条件。不能据此推断审查已经完成。',
  'Production rollout 指正式投入生产，需要另行表决。可写成“董事会同意在完成所需容量审查的条件下试点，正式上线需另行表决”。'])
 }[n]
 rect(left,y,width,25,mist,r=4)
 label(left+12,y+6,'延伸练习   /   '+('参考思路' if ans else '写下判断依据')+'   ·   不计入单选题数',9.7,deep,'B')
 yy=y+40
 for txt in a if ans else q:yy=para(txt,left+5,yy,width-10,10.7,18.25)+7
 if not ans:pencil(left,yy+10,width,max(1,math.floor((747-yy)/25)),25)
 assert yy<742,(n,ans,y,yy)
def pairs(n,j,rows,ans):
 ch=chapname(n);intro='解析' if ans else '闭卷题纸'
 start=n2(rows[0]['idx']);stop=n2(rows[-1]['idx']);desc='第 '+start+(' - '+stop if len(rows)>1 else '')+' 题'
 bid=id1(n,ans,j)
 newpage(bid,((('解析　'if ans else '题纸　')+ch) if j==0 else ''),0,'逐题解析' if ans else '单项选择',desc)
 label(left,65,ch,17.5,ink,'B',limit=width-117)
 link=id1(n,not ans,j);clink(('回到题纸' if ans else '核对答案')+'   '+at(link),link,edge-61,68,9.9,'right',80,font='B')
 if ans:
  matrix(plink(rows[0]['play']),edge-53,54,53)
  label(left,95,'扫码从本页第一题开始播放。点击时间看单题，点击提示回到讲义。',9.6,muted)
 else:
  matrix(plink(base+'mark/p'+str(page)),edge-53,54,53)
  textlink('扫码批改本页  ↗',base+'mark/p'+str(page),edge-61,94,9.6,'right')
  label(left,95,'日期                                      用时                                      自评                         /  '+str(len(rows)),9.8,muted)
 if not ans:
  for x in [left+28,left+159,left+290]:rule(x,106,x+71)
 rule(left,116,edge)
 keep=120
 count=len(rows);h=min(179,(767-keep)/count)
 for i,s in enumerate(rows):
  y=keep+i*h+9
  if i:rule(left,y-9,edge)
  if ans:arow(s,y,h)
  else:qrow(s,y,h)
 end=keep+h*count
 if n>=25:extraDrill(n,ans,end+11)
 elif end<727:
  label(left,end+11,'容易混淆的两个概念' if ans else '补充推理与验算',9.4,slate)
  pencil(left,end+44,width,max(1,math.floor((746-end-20)/23)),22)
 if ans:miniCheck(765)
 else:
  label(left,766,'本页回看题号',9.3,muted);rule(left+69,777,left+209)
  textlink('先答后听  ↗',rows[0]['url'],edge,765,9.7,'right')
def cxBook():
 cxIntro();cxLog()
 for n,lst in sizes.items():
  for j,rows in enumerate(lst):pairs(n,j,rows,False)
 answerIndex()
 for n,lst in sizes.items():
  for j,rows in enumerate(lst):pairs(n,j,rows,True)
if __name__=='__main__':compileBook(clinicName,cxBook)
