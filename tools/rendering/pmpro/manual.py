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
def mainIntro():
 cover('全书精讲与自测','按章读原理，按大纲查缺口，用案例检验能否说清理由。',
 [('24','教材章节'),('271','大纲考点'),('429','学习单元'),('147','配套视频')],
 [('全书目录','先选章节或专题，按讲义页码直达。','toc'),
  ('考试范围与检索表','从 10 条能力要求出发，逐项查找对应讲义、教材和视频。','scope'),
  ('逐节精讲与闭卷自测','先理解判断依据，再用例子检查边界。折起答案区口头复述。','ch1'),
  ('职业道德与专业英语','按大纲补充第 25、26 项，练习利益冲突判断和英文逻辑。','ch25')],'major')
 newpage('toc','全书目录',running='学习索引',sub='按章查找')
 cap('全书目录',65,'点选章名进入本章，点选章末页查案例和教材练习导读。页码对应这本讲义。')
 y=122
 rect(left,y,width,21,mist,r=3)
 for j,(x,t) in enumerate([(left+9,'章 / 项'),(left+64,'课程名称'),(edge-219,'教材页'),(edge-141,'视频数'),(edge-76,'章末页'),(edge-14,'起始页')]):
  label(x,y+6,t,9.1,deep,'B','right' if j>=2 else 'left')
 for n,cl in classes.items():
  yy=y+25+(n-1)*22;first,last=chap[n][0],chap[n][-1]
  if n in (1,6,8,18,19,22,25):rect(left,yy-2,width,21,pale)
  label(left+11,yy+3,n2(n),10.7,blue,'SB')
  textlink(cl,'!!'+classid(n),left+64,yy+2,10.6,color=ink,font='B' if n in range(8,19) else 'CN')
  loc=str(first['leadPage'])+'-'+str(last['end']) if n<=24 else '补充'
  label(edge-219,yy+4,loc,9.5,slate,'CN','right')
  count=len({u['section'] for u in chap[n]})
  label(edge-144,yy+4,count,9.8,slate,'S','right')
  if n<=24:textlink(at(codeid(last)),'!!'+codeid(last),edge-78,yy+3,10.2,'right',font='S')
  textlink(at(classid(n)),'!!'+classid(n),edge-15,yy+3,10.2,'right',font='SB')
  rule(left,yy+19,edge)
 y+=608
 textlink('考试要求与范围','!!scope',left,y+1,10.4,font='B')
 textlink('271 项检索表','!!ix1',left+137,y+1,10.4,font='B')
 textlink('站内 30 天计划','major/schedule/30',left+261,y+1,10.4,font='B')
 textlink('站内 60 天计划','major/schedule/60',edge,y+1,10.4,'right',font='B')
 label(left,y+26,'打印可用双面长边装订。分章打印时，请从该章起始页印至下一章起始页的前一页。',9.6,slate)
 newpage('scope','考试范围与索引',running='学习索引',sub='按考试要求查找')
 cap('十条要求，三种考法',67,'编号 1 至 24 对应教材章节。职业道德规范和专业英语按大纲另作补充。')
 for j,(goal,seq) in enumerate(data['req']):
  y=129+j*30
  label(left+3,y+2,n2(j+1),10.8,blue,'SB')
  label(left+32,y,goal,10.6,ink,limit=width-99)
  textlink(str(min(seq))+(' - '+str(max(seq)) if len(seq)>1 else '')+' 项','!!'+classid(seq[0]),edge,y+1,9.5,'right')
  rule(left,y+22,edge)
 for j,(t,a,b,p) in enumerate([
  ('综合知识','第 1 至 26 项','读完讲义，挡住页末答案复述。练习反向提问、先后次序、责任主体和计算口径。','major/practice'),
  ('案例分析','第 3 至 20 项及第 24、25 项','先写事实，再说明违反的原则、改进动作和核验依据。计算题写公式、代入和单位。','major/cases'),
  ('论文','第 5 至 20 项','从实际经历中选冲突、取舍与证据，逐一回应题目中的动作词。','major/papers')]):
  y=445+62*j
  tag(t,left,y,64)
  label(left+82,y+3,a,10.7,ink,'B')
  textlink('站内训练  ↗',p,edge,y+4,9.3,'right')
  label(left,y+30,b,10.3,slate,limit=width)
 rect(left,647,width,121,pale,r=7)
 label(left+13,660,'资料与页码',11,ink,'B')
 para('按《信息系统项目管理师教程》（第 4 版，清华大学出版社）与《信息系统项目管理师考试大纲》（2023 版）编写。正文为原创归纳与教学例子，试题解法供核对。请结合教材原题和本次考试通知使用。配套教材文件的 PDF 阅读器页码为印刷页码加 15。',left+13,683,width-26,9.95,15.8,slate)
 for j,(a,b) in enumerate([('新版大纲出版通知','https://gxt.fujian.gov.cn/zwgk/ztjj/fjrkzl/xxfb/ksxx/202303/t20230310_6128921.htm'),('信管网公开版','https://www.cnitpm.com/dagang.html'),('站内大纲全文与样题','outline'),('教材页码查课','major/page')]):
  textlink(a+'  ↗',b,left+13+j*126,743,9.25)
 rows=list(exam.values());pageRows=28
 for j,part in enumerate(chunks(rows,pageRows)):
  newpage('ix'+str(j+1),'大纲 '+part[0]['scope']+' 至 '+part[-1]['scope'],1,'学习索引','按考点查找')
  cap('考试范围与讲义对照',65,'数字与名称沿用大纲。点选考点名可打开站内对照，点选讲义页码可直接翻到该页。',f'{j+1:02d}  /  {math.ceil(len(rows)/pageRows):02d}')
  y=121
  rect(left,y,width,24,mist,r=3)
  for n,(x,t) in enumerate([(left+9,'大纲编号'),(left+76,'考查内容'),(edge-125,'学习单元'),(edge-62,'教材页'),(edge-10,'讲义页')]):
   label(x,y+7,t,9.2,deep,'B','right' if n>1 else 'left')
  prev=0
  for i,it in enumerate(part):
   n=it['chapter'];key=it['scope'];first,last=it['units'][0],it['units'][-1]
   a=byID[first];b=byID[last]
   yy=y+28+i*22
   if n!=prev:rect(left,yy-2,width,21,pale)
   label(left+10,yy+3,key,10.4,blue,'SB')
   textlink(it['title'],'major/syllabus/'+str(n)+'/'+ke(key),left+76,yy+2.9,10.2,w=228,color=ink)
   v=first+(' - '+last.split('.')[-1]if first!=last else '')
   label(edge-126,yy+3.8,v,9.6,slate,'S','right',68)
   label(edge-64,yy+3.6,a.get('page','补充'),9.4,slate,'CN','right')
   textlink(at(codeid(a)),'!!'+codeid(a),edge-11,yy+3.5,10.2,'right',font='SB')
   rule(left,yy+19,edge);prev=n
  if j==len(chunks(rows,pageRows))-1:
   y+=40+len(part)*22
   rect(left,y,width,118,pale,r=7)
   label(left+14,y+11,'从一行大纲找到一组课',11.5,deep,'B')
   para('例如，8.3 制定项目章程对应输入、工具与技术和输出三个单元。先读完整过程，再遮住过程清单默写。最后写一句因果关系，说明哪项输入经过什么处理，产生哪项输出。',left+14,y+35,width-28,10.5,17,slate)
   textlink('从 8.3.1 开始','!!u8-3-1',left+14,y+90,10.2,font='B')
   textlink('查看全套 49 个过程  ↗','itto',left+191,y+90,10.2,font='B')
byID={u['code']:u for u in us}


def location(u,more=''):
 n=u['chapter'];g=u['section'];p=u.get('leadPage')
 lab='章末练习' if u.get('exercise') else ('大纲 '+u['scope'] if u['scope']!='25' else '大纲第 25 项')
 a=lab+'     /     '+textbook(u)
 if p and p<u.get('page',0):a+=f'，导读自第 {p} 页起'
 t=sections[g][0]
 if t!=u['caption']:a+='     /     '+g+' '+t
 label(left,64,a,9.45,muted,'CN',limit=width-100)
 label(left,85,u['code']+'　'+u['caption']+more,17.6,ink,'B',limit=width-92)
 matrix(plink(watch(u)),edge-62,52,62)
 textlink('视频 '+clock(u['start'])+'  ↗',watch(u),edge-31,115,8.55,'center',72,blue,'B')
def lectureStart(u,index=0,count=1,kind=''):
 n=u['chapter'];k=u['code'];g=u['section']
 intro=chap[n][0]==u and index==0 and not kind
 section=catalog[g]==u and index==0 and not kind
 if index==0 and not kind:
  newpage(codeid(u),'',0,titleOf(n),('章末演练'if u.get('exercise')else'逐节精讲'))
  if intro:bookmark(classid(n),titleOf(n),0)
  if section:bookmark('s'+ke(g),g+'　'+sections[g][0],1)
  if not section or g!=k:bookmark('detail'+ke(k),k+'　'+u['caption'],2)
 else:
  dest=codeid(u)+(kind or '-cont')+str(index)
  if kind:
   tn={'guide':'教材练习导读','solution':'案例参考要点','paper':'动手作答'}[kind]
   newpage(dest,tn if index==0 else '',2,titleOf(n),tn)
  else:newpage(dest,'',0,titleOf(n),'逐节精讲')
 location(u,('　'+str(index+1)+' / '+str(count))if count>1 else '')
 if not kind:
  textlink('在线讲义  ↗',quick(u),left,116,9.1,font='B')
  textlink('闭卷练习  ↗','major/drill/'+u['id']+'/'+str(n)+'/all',left+81,116,9.1,font='B')
  if u.get('page'):textlink('教材对照  ↗','major/page/'+str(u.get('leadPage',u['page'])),left+165,116,9.1,font='B')
  end=chap[n][-1]
  if n<=24:
   if u.get('exercise'):textlink('跳到教材解法','!!'+codeid(u)+'guide0',left+258,116,9.1)
   else:textlink('本章练习  P. '+at(codeid(end)),'!!'+codeid(end),left+258,116,9.1)
  if 'items'in u:textlink('默写过程  ↗','recall/pr'+str(u['process']),left+358,116,9.1)
  elif g in ('10.7','10.9','21.1','21.3'):textlink('动手推演  ↗','major/lab/'+('irr'if n==21 else'crash'),left+358,116,9.1)
 else:
  textlink('回到案例','!!'+codeid(u),left,116,9.3)
  if kind=='guide':textlink('核对案例答案','!!'+codeid(u)+'solution0',left+75,116,9.3)
  else:textlink('教材练习导读','!!'+codeid(u)+'guide0',left+75,116,9.3)
  textlink('打开本章讲义  ↗',quick(u),left+177,116,9.3)
  if n in (10,21):textlink('动手推演  ↗','major/lab/'+('irr'if n==21 else'crash'),left+287,116,9.3,font='B')
 rule(left,137,edge)
def tabs(u,y):
 gap=7;w=(width-gap*2)/3
 for j,(t,s) in enumerate(u['cue']):
  x=left+j*(w+gap)
  rect(x,y,w,50,pale,line,r=6)
  label(x+10,y+8,t,10.6,blue,'B',limit=w-20)
  label(x+10,y+28,s,9.7,ink,'CN',limit=w-20)
 return y+61
def blocks(u):
 v=[('head',u['key'],u['teach'])]
 if u.get('lead'):v.append(('bar','导读',u['lead']))
 for j,s in enumerate(u['detail']):
  if j==0 and 'items'in u:
   v.append(('items',u['title']+'  /  表 '+u['sourceTable']+'  ·  教材第 '+str(u['tablePage'])+' 页',s))
  else:v.append(('no',n2(j+1-int('items'in u)),s))
 for a,b in u.get('targets',[]):v.append(('target',a,b))
 for a,b in u['more']:v.append(('app',a,b))
 v+=[('bar','举例',u['example']),('bar','辨析',u['trap']),('bar','板书',u['theory']),('qa',u['ask'],u['answer'])]
 return v
@lru_cache(None)
def geometry(kind,t,s,font):
 w=width
 if kind=='head':return 0,font*1.055,font*1.72,w,font*1.87+7
 if kind in ('target','app','items'):return 0,font,font*1.58,w-20,font*1.68+5
 if kind=='no':return 28,font,font*1.56,w-32,0
 if kind=='bar':return 48,font,font*1.56,w-49,0
 if kind=='qa':return 58,font,font*1.54,w-58,0
 raise ValueError(kind)
@lru_cache(48000)
def words(s,w,sz,font='CN'):return lines(s,w,sz,font)
def assemble(b,font,y=0,draw=False,plus=0):
 kind,t,s=b
 dx,sz,lh,w,add=geometry(*b,font)
 if kind=='qa':
  a=words(t,w,sz,'B');body=words(s,w,sz)
  bas=14+lh*len(a)+19
  if draw:
   if not recording:c.setDash(2,3)
   rule(left,y,edge,color=muted,lw=.55)
   if not recording:c.setDash()
   label(left,y+14,'自测',10.3,deep,'B')
   para(t,left+dx,y+13,w,sz,lh,ink,'B')
   label(left,y+bas,'参考',10.3,muted,'B')
   para(s,left+dx,y+bas,w,sz,lh,slate)
  return bas+lh*len(body)
 body=words(s,w,sz)
 after=9 if kind in ('head','items','target','app') else 7
 h=add+lh*len(body)+after+plus
 if draw:
  if kind=='head':
   label(left,y,t,font+3,deep,'B',limit=width)
   para(s,left,y+add,w,sz,lh,ink,'CN')
  if kind=='no':
   label(left+1,y+1,t,font*.93,blue,'SB');para(s,left+dx,y,w,sz,lh,ink)
  if kind=='bar':
   tag(t,left,y-.9,36,shade=pale,tx=deep,sz=max(8.8,font-.95));para(s,left+dx,y,w,sz,lh,slate)
  if kind in ('target','items','app'):
   a,bg,fc={'target':('检查',mist,deep),'items':('过程',mist,deep),'app':('精读',mist,deep)}[kind]
   rule(left+1.2,y+.5,left+1.2,y+h-after-plus-1,blue if kind=='items'else line,2.1)
   label(left+13,y,t,font+.3,fc,'B',limit=width-70)
   label(edge-2,y+1,a,9.2,muted,'B','right')
   para(s,left+13,y+add,w,sz,lh,ink)
 return h
def apportion(heights,caps):
 # Dynamic programming keeps short explanations with their headings, and balances continuation pages.
 m=len(heights);f=[0]
 for z in heights:f.append(f[-1]+z)
 @lru_cache(None)
 def choose(i,j):
  if j==len(caps):return (0,()) if i==m else (float('inf'),())
  best=float('inf'),()
  for k in range(i+1,m+1):
   if k==m-1 and m>3:continue
   if f[k]-f[i]>caps[j]+.02:break
   score,tail=choose(k,j+1)
   score+=(caps[j]-f[k]+f[i])**2
   if score<best[0]:best=(score,(k,)+tail)
  return best
 res=choose(0,0)
 if math.isinf(res[0]):return None
 return list(zip((0,)+res[1],res[1]))
def splitblocks(v):
 for count in range(1,7):
  for font in [11.35,11.1,10.9,10.7,10.55,10.4,10.25,10.1,10,9.9]:
   heights=[assemble(b,font)for b in v]
   lst=apportion(heights,[546]+[604]*(count-1))
   if lst:return font,lst,heights
 raise Exception(v)
def lecture(u):
 v=blocks(u);sz,br,hs=splitblocks(v)
 for idx,(a,b) in enumerate(br):
  lectureStart(u,idx,len(br))
  y=tabs(u,151)if not idx else 154
  end=758
  spare=max(0,end-y-sum(hs[a:b]))
  space=min(8,spare/max(1,b-a))
  if recording:layouts.append((page,u['code'],sz,round(spare),b-a))
  for block in v[a:b]:y+=assemble(block,sz,y,True,space)
  if y>759.1:overflows.append([page,'height',y])
  if b<len(v):
   if y<705:pencil(left,y+26,width,int((746-y)/23),23)
   label(left,765,'续下页    /    '+u['code']+'  '+u['caption'],9.3,muted,'CN',limit=width-190)
   textlink('下一页  '+at(codeid(u)+'-cont'+str(idx+1)),'!!'+codeid(u)+'-cont'+str(idx+1),edge,765,9.3,'right')
  else:
   if y<708:
    label(left,y+11,'复盘',9.5,muted,'B')
    pencil(left+58,y+20,width-58,max(1,int((745-y)/23)),23)
   miniCheck(766)
def casePage(u):
 lectureStart(u)
 y=153
 y=para(u['lead'],left,y,width,10.4,16.7,slate)+9
 label(left,y,'情境材料',12.3,deep,'B');y+=22
 y=para(u['story'],left,y,width,11.1,18.5)+14
 h=[len(lines(q,width-37,11.1,'B'))*18 for q,a,p in u['tasks']]
 h2=(738-y-sum(h))/3
 if h2<42:overflows.append([page,'case space',h2])
 for i,(q,a,p)in enumerate(u['tasks']):
  label(left,y+1.4,n2(i+1),11,blue,'SB')
  para(q,left+37,y,width-37,11.1,18,ink,'B')
  y+=h[i];pencil(left+37,y+18,width-37,int((h2-12)/21),21)
  y+=h2
 textlink('完成后看参考要点  P. '+at(codeid(u)+'solution0'),'!!'+codeid(u)+'solution0',left,761,10.1,font='B')
 label(edge,761,'试着圈出题目中的动作词，逐项核对。',9.8,slate,'CN','right')
 lectureStart(u,0,1,'solution')
 y=tabs(u,151)
 for i,(q,a,p)in enumerate(u['tasks']):
  label(left,y,'第 '+str(i+1)+' 问',11.5,blue,'B')
  label(left+67,y+.7,p,10.6,deep,'B',limit=width-70)
  y=para(a,left,y+23,width,11.05,18.5)+18
  if i!=2:rule(left,y-9,edge);y+=6
 label(left,y,'视频板书',11.1,blue,'B');y=para(u['theory'],left,y+23,width,10.6,17,slate)
 if y>755:overflows.append([page,'case answer height',y])
 if y<693:
  label(left,y+16,'我漏写的动作或数值',10.5,slate,'B')
  pencil(left,y+56,width,max(1,int((719-y)/21)),21)
 miniCheck(766)
 ts=u['bookTasks'];items=[]
 for a,b in ts:items.append(('app',a,b))
 sz=10.8;hs=[assemble(b,sz)+5 for b in items]
 for num in range(1,9):
  br=apportion(hs,[548]*num)
  if br:break
 assert br,(ts,hs)
 for k,(a,b)in enumerate(br):
  lectureStart(u,k,len(br),'guide')
  label(left,155,'教材练习导读',13.1,deep,'B')
  label(edge,159,f'第 {a+1}-{b} 条  /  共 {len(items)} 条',9.5,slate,'CN','right')
  label(left,183,'先对照教材原题独立作答，再查下面的选项依据、计算路径和易错处。与前面的原创案例分开练习。',10,slate,'CN',limit=width)
  y=215
  more=min(9,(547-sum(hs[a:b]))/(b-a))
  for i in range(a,b):y+=assemble(items[i],sz,y,True,5+more)
  if y>764:overflows.append([page,'guide',y])
  if y<697:
   label(left,y+9,'二刷留意',10.3,muted,'B')
   pencil(left,y+46,width,max(1,int((715-y)/21)),21)
  miniCheck(766)
def main():
 mainIntro()
 for u in us:
  if u.get('exercise'):casePage(u)
  else:lecture(u)
def compileBook(name,fn):
 global page,pages,where,recording,checks,overflows,c,k,volume,total,backName,backPath,bookname,layouts
 k='pm';volume='第 4 版教材    /    2023 版考试大纲'
 bookname='信息系统项目管理师　·　'+('全书精讲' if name==fname else '专题训练')
 backName='大纲索引' if name==fname else '答案索引'
 backPath='!!ix1' if name==fname else '!!answers'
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
if __name__=='__main__' and '--practice' not in sys.argv:compileBook(fname,main)


practiceName='信息系统项目管理师-专题训练'
processList=[row.split('|')for row in (web/'data/process.js').read_text().split(chr(96))[1].strip().splitlines()]
dates=[2026,2025,2024,2023,2022]
phases={i:processList[i][1]for i in range(49)}
procUnits={i:[u for u in us if u.get('process')==i]for i in range(49)}
procByChapter={i:[p for p,x in procUnits.items() if x[0]['chapter']==i]for i in range(8,18)}
domains=[u for u in us if 'targets'in u]
archive=linked['trackArchive']
readmeExercises=data['quiz'];projects=linked['projects'];papers=data['essays']
qkeys=[i+1 for i in range(len(archive))]
def ixCount(q):return f"{q:03d}"
def practiceIntro():
 cover('专题训练与答案','可拆印的默写纸、计算表和答题页。先独立完成，再查正文末尾的参考要点。',
 [('49','管理过程'),('39','绩效目标'),('112','五年考点'),('16','论文方向')],
 [('十大管理与八大绩效域','按管理过程和预期目标回忆，练习从行动写到核验证据。','recall'),
  ('案例、计算与近五年考点','推演工期、成本和投资回报，完成 2022 至 2026 年考点改编训练。','lab'),
  ('职业道德、专业英语与论文','查 235 个词条，练习利益冲突和英文逻辑，拆解 16 道原创论文题。','vocab'),
  ('集中核对与改错','按题号查参考要点和计算过程，点选来源查看公开回忆或解析。','answers')],'major/practice')
 newpage('toc','分项打印索引',running='训练索引',sub='题目与答案')
 cap('分项打印索引',67,'打印前按讲义页号选取所需范围。单击起始页打开对应内容，核对页可直接翻到参考答案。')
 header=[('训练模块',0),('建议做法',161),('训练页',369),('核对页',452)]
 rect(left,125,width,27,mist,r=4)
 for t,x in header:label(left+x+9,133,t,9.9,deep,'B')
 rows=[
 ('过程组与知识领域','先填 49 个过程的名称','recall','gridA'),
 ('逐过程默写','按知识领域分十次完成','recall8','recallA8'),
 ('八大绩效域','先写预期目标，再给证据','dom1','domA1'),
 ('案例审题','从材料中找事实和后果','lab','labA'),
 ('工期压缩与费用','画出 6 条路径，找最小代价','lab1','labA1'),
 ('挣值与估算','比较三种假设下的完工预测','lab2','labA2'),
 ('净现值与内部收益率','算系数、折现、试根、验算','lab3','labA3')]
 for yr in dates:
  qq=[q for q in archive if q['year']==yr];counts=[sum(1 for q in qq if q['subject']==s)for s in ('综合知识','案例分析','论文')]
  rows.append((str(yr)+' 年考点改编',f'单选 {counts[0]}，案例 {counts[1]}，论文 {counts[2]}','arc'+str(yr),'ans'+str(yr)))
 rows+=[('专业英语词表','遮住中间一列，口头还原','vocab',None),('职业道德与英语阅读','8 道判断情境，12 段英文','extra','extraA'),('职业道德综合案例','独立写三问，再逐项核对','ethics','ethicsA'),('论文框架与项目卡','从事实挑选可查证的细节','paper',None),('7 个公开项目','查来源，再写出自己的实践','project0',None),('16 个论文方向','逐题圈定动作词和证据','essay5',None),('复盘表','可另印多份，记录失分原因','log',None)]
 keys=list(where);nexts=[s[2]for s in rows[1:]]+['answers']
 for i,(a,b,k0,ka)in enumerate(rows):
  y=156+i*25
  if i in (0,3,7,12,15,18):rect(left,y-1,width,24,pale)
  textlink(a,'!!'+k0,left+10,y+5,10.3,color=ink,font='B')
  label(left+170,y+5,b,10,slate,limit=183)
  p=where.get(k0,1);e=where.get(nexts[i],2)-1
  textlink(str(p)+('-'+str(e)if e!=p else''),'!!'+k0,left+378,y+6,10,font='SB')
  if ka:textlink(at(ka),'!!'+ka,left+463,y+6,10,font='SB')
  rule(left,y+22,edge)
 rect(left,646,width,125,pale,r=7)
 label(left+12,658,'材料边界与使用方法',11.2,deep,'B')
 para('依据《信息系统项目管理师教程》第 4 版和 2023 版大纲编写。五年部分依据公开回忆、考情和解析定位考点，题干与作答为原创训练。资料数量受公开程度影响，不能直接推断官方命题频次。2022 年材料沿用第四版知识框架重新解读。',left+12,682,width-24,10,15.6,slate)
 for i,(a,b) in enumerate([('总答案索引','!!answers'),('站内专题  ↗','major'),('计算专练  ↗','math'),('五年考点  ↗','exams')]):textlink(a,b,left+13+125*i,746,9.7,font='B')
def displayProcess(ans=False):
 letter='A'if ans else''
 grp='过程组与知识领域'+(' · 核对'if ans else'')
 newpage('gridA' if ans else 'recall',grp,1 if ans else 0,'参考答案'if ans else'十大管理',sub='过程总表')
 cap('49 个管理过程',66,'按启动、规划、执行、监控、收尾回忆。横向看每个知识领域，纵向看各组如何协作。','核对'if ans else'默写')
 y=129
 groups=['启动','规划','执行','监控','收尾'];unitW=[73,68,125,91,91,width-448]
 xs=[left+sum(unitW[:j])for j in range(6)]
 rect(left,y,width,26,mist)
 for i,name in enumerate(['知识领域']+groups):label(xs[i]+unitW[i]/2,y+7,name,10,deep,'B','center')
 y+=26
 for n,rows in procByChapter.items():
  z=[ [procUnits[i][0]['parent']for i in rows if phases[i]==g]for g in groups]
  for zz in z:
   assert all(len(s)<=14 for s in zz)
  counts=[sum(len(lines(t,unitW[i+1]-9,8.9))for t in ts)for i,ts in enumerate(z)]
  h=max(48,17+max(counts)*11.5)
  rect(left,y,unitW[0],h,pale)
  label(left+8,y+9,f'{n:02d}',9.3,blue,'SB')
  textlink(classes[n].replace('项目',''),'!!recall'+letter+str(n),left+8,y+25,10,color=ink,font='B')
  for j,batch in enumerate(z,1):
   x=xs[j];w=unitW[j]
   if ans:
    a=y+(h-counts[j-1]*11.5)/2
    for t in batch:a=para(t,x+4,a,w-9,8.9,11.5)
   elif batch:
    step=(h-6)/len(batch)
    for u in range(len(batch)):rule(x+7,y+(u+1)*step,x+w-7)
   if not batch:label(x+w*.5,y+h/2-5,'-',9,muted,'CN','center')
   rule(x,y,x,y+h)
  y+=h;rule(left,y,edge)
 if y>723:overflows.append((page,'grid',y))
 label(left,y+17,'按过程组核对',10.7,deep,'B')
 label(left+99,y+17,'启动 2 项，规划 24 项，执行 10 项，监控 12 项，收尾 1 项。',10.1,slate)
 textlink('回到空表'if ans else'查看参考表  P. '+at('gridA'),'!!recall'if ans else'!!gridA',left,758,10.3,font='B')
 textlink('站内过程表  ↗','itto',edge,758,10.3,'right')
def recalled(ans=False):
 displayProcess(ans)
 for n,idx in procByChapter.items():
  blocks0=chunks(idx,3 if ans else 4)
  for pg,items in enumerate(blocks0):
   stem='recall'+('A'if ans else'')+str(n)
   text=classes[n]
   newpage(stem+('_'+str(pg)if pg else''),text if pg==0 else '',2 if ans else 1,'参考答案'if ans else'逐项默写',text)
   cap(n2(n)+'　'+text,65,'对照教材过程总表逐项核验。各清单以本版教材归类为准，再任选一项说明在项目中怎样用。'if ans else '先写出输入、工具与技术及输出，再说出前后关系。括号内为上位条目数量。',str(pg+1)+' / '+str(len(blocks0)))
   h=212 if ans else 159
   for ii,i in enumerate(items):
    us0=procUnits[i];a=us0[0];ss=a['section']
    y=122+ii*h
    rect(left,y,width,27,pale,r=4)
    label(left+10,y+7,ss+'　'+a['parent'],11.1,deep,'B',limit=244)
    label(edge-84,y+9,phases[i]+'组   /   表 '+a['sourceTable']+'   /   教材第 '+str(a['tablePage'])+' 页',9.4,slate,'CN','right')
    textlink('站内默写  ↗','recall/pr'+str(i),edge-10,y+8,9.1,'right')
    y+=36
    for j,u in enumerate(us0):
     lab=['输入','工具与技术','输出'][j]+' ('+str(len(u['items']))+')'
     label(left+3,y+1,lab,9.6,muted,'B',limit=80)
     if ans:
      t='、'.join(u['items'])+'。'
      yy=para(t,left+92,y,width-96,10.25,15.9)
      y=max(yy+8,y+27)
      if yy>125+ii*h+h-8:overflows.append([page,'ITTO',u['code'],yy])
     else:
      pencil(left+90,y+13,width-94,2,16.6);y+=39
    if ans:
     t=processList[i][-1]
     if y+len(lines(t,width-95,9.7))*15<122+(ii+1)*h-3:
      label(left+3,y,'情境',9.5,blue,'B');para(t,left+92,y,width-95,9.7,15,slate)
   other='!!recall'+(''if ans else'A')+str(n)
   textlink('本章默写纸' if ans else '本章核对表  P. '+at(other[2:]),other,left,764,10.2,font='B')
   textlink('上一级  /  过程总表','!!gridA' if ans else'!!recall',edge,764,9.5,'right')
def domainList(ans=False):
 for j,u in enumerate(domains):
  stem='dom'+('A'if ans else'')+str(j+1)
  newpage(stem,'绩效域 · '+u['parent'],(1 if ans else 0) if not j else (2 if ans else 1),'参考答案'if ans else'绩效域训练',u['parent'])
  cap(u['section']+'　'+u['parent'],67,'从目标回到证据。请检查自己写的是可观察的结果，还是仅仅罗列了活动。'if ans else'用三馆通借通还作背景。每行写出一个预期目标，再写出可观察的证据或指标。',str(j+1)+'  /  8')
  rect(left,125,width,57,pale,r=5)
  a=byID[u['section']+'.1']
  label(left+13,136,'情境',10,deep,'B')
  para(u['example']if ans else a['example'],left+58,135,width-73,10.1,15.2,slate)
  y=201;h=440/len(u['targets'])
  for i,(name,test) in enumerate(u['targets']):
   label(left+2,y+1,n2(i+1),10.4,blue,'SB')
   if ans:
    label(left+30,y,name,10.9,ink,'B',limit=width-43)
    end=para(test,left+30,y+21,width-39,10.2,15.6,slate)
    if end>y+h-3:overflows.append([page,'domain',end-y-h])
   else:
    label(left+30,y,'目标',9.7,muted)
    label(left+30,y+h*.46,'证据',9.7,muted)
    rule(left+65,y+11,edge);rule(left+65,y+h*.46+11,edge)
   y+=h
  rect(left,655,width,79,mist,r=6)
  if not ans:
   label(left+13,667,'迁移应用',10.6,deep,'B');para(u['ask'],left+90,667,width-108,10.45,15.7)
   rule(left+14,717,edge-14)
  else:
   label(left+13,669,'应用核对',10.3,deep,'B');para(u['answer'],left+90,669,width-108,10.25,16.2)
  other='!!dom'+('' if ans else 'A')+str(j+1)
  textlink('回到默写' if ans else '看参考答案  P. '+at(other[2:]),other,left,756,10,font='B')
  textlink('对应讲义  ↗',quick(u),edge,756,9.6,'right')


def ruled(y,h,t,subtitle='',offset=0):
 label(left+offset,y,t,10.7,deep,'B',limit=width-offset)
 if subtitle:label(edge,y+1,subtitle,9.3,muted,'CN','right',169)
 pencil(left+offset,y+37,width-offset,max(1,int((h-14)/23)),22.6)
 return y+h
def trio(head,body,y,sz=10.95,lh=17.5):
 label(left,y,head,11.2,blue,'B',limit=width-4)
 end=para(body,left,y+23,width-3,sz,lh,ink)
 return end+14
def grid(x,y,widths,header,rows,h=22,sz=9.85):
 w=sum(widths)
 rect(x,y,w,h,mist,r=3)
 for i,row in enumerate([header]+rows):
  xx=x
  for j,(c0,W0)in enumerate(zip(row,widths)):
   label(xx+W0/2,y+(h-sz)/2-.3,str(c0),sz,deep if i==0 else ink,'B'if not i else'CN','center',W0-6)
   if j:rule(xx,y,xx,y+h)
   xx+=W0
  y+=h;rule(x,y,x+w)
 return y
def questionEnd(y,bid,ans,link='',online='站内推演  ↗'):
 if y>749:overflows.append((page,'ending',y))
 other=bid.replace('A','') if ans else bid.replace('lab','labA')
 textlink(('查看题目'if ans else'核对答案')+'  P. '+at(other),'!!'+other,left,763,10.1,font='B')
 if link:textlink(online,link,edge,763,10,'right')
def labs(ans=False):
 k0='labA' if ans else'lab';n=1 if ans else 0
 run='参考答案' if ans else '案例与计算'
 newpage(k0,'案例与计算'+(' · 答案'if ans else''),n,run,'案例改错')
 cap('一封“可以上线”的邮件',67,'根据项目情境提炼证据。每一点单独成句，尽量写明对象、动作、依据和结果。','核对' if ans else '案例分析')
 text0='三家医院准备互认检查结果。试点范围只包括十项检验，第十一项还没取得授权。周一，科室主任提出加上第十一项，项目经理让研发当天写入生产环境，周末再补审批。工程师只做了页面演示，便发邮件宣布验收通过。周报称“全量成功”，但接口日志里还有 12 条失败记录。例会上，运营人员表示上线后不知道由谁接收这些异常。'
 y=para(text0,left,128,width,11.15,19.2)+19
 if not ans:
  y=ruled(y,202,'1　至少指出四处管理问题。每处写一条材料事实和对应的改进动作。')
  y=ruled(y,159,'2　本周互认请求 800 条。写出成功率和一段可复核的周报摘要。')
  y=ruled(y,137,'3　对已经进入生产的未授权内容和遗留异常，应如何处置与交接？')
 else:
  for t,b in [
   ('1　按事实与改进配对，每条单列','超出试点边界且未获授权就安排开发，应登记变更、分析影响并按权限审查。直接写入生产绕过受控发布，应核对获批版本、测试结果与回退条件。页面演示不能代替接口核验，应补齐成功、失败和越权场景测试。研发人员自行宣布验收，应由授权方按标准确认。周报隐瞒失败，应对账更正。未明确异常归属，应形成运维接收与升级机制。'),
   ('2　固定分母和状态日，给出行动','本周 800 条请求中 12 条失败。按每条请求只计一次、其余均成功计算，成功率为 (800−12)÷800＝98.5%。本周报告应给出这两个数量和统计时间。拟由接口负责人逐条定位、分类和修复，复核重试结果，下一次日报更新未结项及影响。若日志含重复重试，先去重再统计。'),
   ('3　先控制影响，再依权限处置','限制未授权功能访问，通知授权负责人和相关安全岗位，按预案核查访问与数据影响，妥善留存证据。经批准按受控流程回退或隔离异常版本。完成修复后复测、复核权限和发布记录。列出待处理清单、优先级、接收人、时限、升级路径和关闭条件，交接双方确认，跟踪到关闭。')]:
   y=trio(t,b,y)
  rect(left,y,width,77,pale,r=5)
  para('判断题要求“找问题”时要扣回材料。只写“沟通不到位”很难给出可检查的处理结果。把“谁未收到哪项信息，导致什么失误，应由谁按什么方式补给并确认”写完整。',left+13,y+12,width-26,10.45,17.2,slate);y+=80
 questionEnd(y,k0,ans,'major/cases/8','站内案例训练  ↗')
 k=k0+'1'
 newpage(k,'关键路径和赶工',n+1,run,'进度网络')
 cap('如何把工期压到 38 天',67,'依教材第 332 页数据整理。虚边 5→8 和 11→12 耗时为零。按整数天线性赶工，仅核算直接费。','核对' if ans else '进度')
 act=[('A',1,2,2,1200,1,1500),('B',2,3,4,2500,3,2700),('C',3,4,10,5500,7,6400),
 ('D',4,5,4,3400,2,4100),('E',4,7,7,1400,5,1600),('F',4,6,6,1900,4,2200),
 ('G',5,7,5,1100,3,1400),('H',6,8,6,9300,4,9900),('I',8,10,7,1300,5,1700),
 ('J',7,9,8,4600,6,4800),('K',10,13,2,300,1,400),('L',9,11,4,900,3,1000),
 ('M',9,12,5,1800,3,2100),('N',12,13,6,2600,3,2960)]
 aa=[[t,f'{a} → {b}',d,m,dc,mc,d-dc if ans else'',int((mc-m)/(d-dc)) if ans else'']for t,a,b,d,m,dc,mc in act]
 y=grid(left,125,[45,54,67,74,67,71,60,width-438],['活动','节点','正常天数','正常费 / 元','最短天数','赶工费 / 元','可减天数','元 / 天'],aa,18.4,9.6)+22
 if not ans:
  for q in ['1　填完最后两列。列出所有从 1 到 13 的路径，标注原工期。','2　关键路径缩短 6 天是否一定足够？提出一套达标方案和费用。','3　再找一套费用相同的方案，说明怎样证明增费最低。']:
   y=ruled(y,104,q)
 else:
  for t,b in [
   ('1　斜率和路径','日增费等于费用差除以正常天数与最短天数之差。六条路径为 ABCDGJMN 44 天、ABCDGJLN 43 天、ABCEJMN 42 天、ABCEJLN 41 天、ABCFHIK 37 天、ABCDIK 29 天。第一条最长。'),
   ('2　同时检查其余路径','缩短第一条 6 天，第二条仍可能超过 38 天。J 减 2 天、N 减 3 天，前四条均减 5 天，再把 G 减 1 天，得到 38、37、37、36 天。两条不经 J 的路径保持 37 和 29 天。'),
   ('3　替代方案与下界','把 G 的 1 天换为 M 的 1 天，前四条变为 38、38、36、36 天。原最长路径上最便宜的 6 天也要 2×100＋3×120＋150＝710 元。两种方案均达到下界，总直接费为 37800＋710＝38510 元。')]:
   y=trio(t,b,y,10.7,16.4)
 questionEnd(y,k,ans,'major/lab/crash')
 k=k0+'2'
 newpage(k,'挣值与预测',n+1,run,'成本控制')
 cap('同样的偏差，三种完工预测',67,'先对齐状态日与成本口径。金额统一为万元，过程保留分数，结果保留两位小数。','核对' if ans else '成本')
 y=para('某预约平台按下列工作包跟踪成本。核算时点为 6 月 30 日。采用各包预算乘以计划或实际完成比例计算 PV 和 EV。不存在额外范围变更，假设管理储备不计入 BAC。',left,126,width,11,18.1)+15
 y=grid(left,y,[109,64,75,75,60,63,width-446],['工作包','预算','计划完成','实际完成','AC','PV','EV'],[
 ['接口','100','100%','90%',96,'100'if ans else'','90'if ans else''],
 ['终端','150','80%','60%',108,'120'if ans else'','90'if ans else''],
 ['迁移','50','40%','60%',36,'20'if ans else'','30'if ans else''],
 ['合计','300','-','-','240','240'if ans else'','210'if ans else'']],26,10)+21
 if not ans:
  y=ruled(y,111,'1　计算 CV、SV、CPI、SPI，说明项目状态。')
  y=ruled(y,160,'2　分别按偏差不再发生、成本效率延续、成本与进度共同影响剩余工作预测 EAC。')
  y=ruled(y,113,'3　若坚持原预算，剩余工作所需绩效指数是多少？能否仅凭这一张表判断晚交天数？')
 else:
  for t,b in [
   ('1　看已完成的工作值多少','CV＝EV−AC＝210−240＝−30，SV＝EV−PV＝210−240＝−30。CPI＝EV÷AC＝0.875，SPI＝EV÷PV＝0.875。进度和成本两方面均不利。负的进度偏差以预算价值表示。'),
   ('2　已花 240，未完工作的预算价值为 300−210＝90','假设今后按预算完成，EAC＝AC＋BAC−EV＝330。若延续成本效率，EAC＝240＋90÷0.875≈342.86，等价于 BAC÷CPI。若剩余价格同时受进度、成本影响，且按两指数的乘积折算，EAC＝240＋90÷(0.875×0.875)≈357.55。'),
   ('3　先确定预算目标，再解释可行性','按 BAC 完工的 TCPI＝(BAC−EV)÷(BAC−AC)＝90÷60＝1.50。当前 CPI 仅 0.875，需核查余量、效率改善措施和资源约束。SV 不等于延期天数，应回到网络计划查关键路径、时差和剩余持续时间。')]:
   y=trio(t,b,y)
 questionEnd(y,k,ans,'number/m_forecast_147','站内变式训练  ↗')
 k=k0+'3'
 newpage(k,'净现值与内部收益率',n+1,run,'投资评价')
 cap('从净现值求内部收益率',67,'依教材第 639 页练习数据。以 0 年为起点，现金流按年等间隔，折现率为 10%。金额单位为万元。','核对' if ans else'投资评价')
 cash=[-50,-80,40,60,60,60,60];val=0;rows=[]
 for j,w in enumerate(cash):
  t=1/(1.1**j);val+=t*w
  rows.append([j,w,f'{t:.6f}'if ans else'',f'{t*w:.4f}'if ans else'',f'{val:.4f}'if ans else''])
 y=grid(left,131,[83,94,109,110,width-396],['年次','净现金流','折现系数','折现值','累计折现值'],rows,25.5,10.2)+22
 if not ans:
  for q in ['1　填表求净现值。若从第一次投入算起，年内均匀插值的动态回收期多长？','2　分别代入 25% 和 26%。用二分或线性插值估算内部收益率。','3　代入候选值 25.87% 验算，怎样解释候选值与计算值的差异？']:
   y=ruled(y,127,q)
 else:
  for t,b in [
   ('1　零期不用折现','把每期净现金流除以 (1＋i)ᵗ，再相加。净现值约为 67.5140 万元。第 4 年末累计仍小于零，第 5 年末首次转正。按年内均匀回收近似，动态回收期＝4＋3.6097÷37.2553≈4.10 年。'),
   ('2　让净现值接近零','净现值在 25% 时约为 2.2854，在 26% 时约为 −0.6101。线性插值为 25%＋2.2854÷(2.2854＋0.6101)×1%≈25.7893%。继续二分可得约 25.7854%。'),
   ('3　区分选项和实际根','对照教材，第 1 空 B（67.5 万元），第 2 空 A（25.87%）最接近。代入 25.87% 后净现值约为 −0.2412，未精确过零。按同一组现金流计算，内部收益率保留两位小数为 25.79%。')]:
   y=trio(t,b,y)
 questionEnd(y,k,ans,'major/lab/irr')


def examNo(i):return 'T'+ixCount(i+1)
def exercisePages(ans=False):
 for yr in dates:
  idx=[i for i,t in enumerate(archive)if t['year']==yr]
  k0='ans' if ans else'arc'
  for pg,items in enumerate(chunks(idx,2)):
   k=k0+str(yr)+(('_'+str(pg))if pg else'')
   newpage(k,f'{yr} 年考点'+(' · 解析'if ans else' · 改编题')if not pg else'',1 if ans else 0,'参考答案'if ans else '五年考点改编',str(yr)+' 年')
   cap(f'{yr} 年　'+('来源与辨析' if ans else'考点改编训练'),66,
    '上方是公开资料反映的考法，下方是本册改编题的参考作答。蓝色来源文字可直接打开网页。'if ans else
    '题干由知序按考点重新编写。先圈出限制条件与设问方向，再独立作答。事实线索与出处见答案页。',
    f'{pg+1:02d}  /  {math.ceil(len(idx)/2):02d}')
   for i,r in enumerate(items):
    s=archive[r];label0=examNo(r)
    sy=125+325*i;y=sy
    bid=('a' if ans else 't')+str(r)
    other=('t' if ans else 'a')+str(r)
    start=sections[data['sources'][r]]
    bookmark(bid,label0+' '+s['topic'],2 if ans else 1)
    rect(left,y,width,29,pale,r=5)
    label(left+10,y+7,label0,11.5,deep,'SB')
    label(left+64,y+8,s['subject']+'   /   '+s['season']+('   /   '+s['topic'] if ans else ''),10.35,ink,'B',limit=width-177)
    textlink(('题目' if ans else'解析')+'  P. '+at(other),'!!'+other,edge-10,y+9,9.45,'right',font='B')
    y+=43
    if ans:
     label(left,y,'考法线索',10.2,muted,'B')
     textlink(s['source']+' · '+s['kind']+'  ↗',s['url'],edge,y,9.65,'right',w=251)
     y=para(s['summary'],left,y+21,width,10.55,16.5,slate)+7
     code=('   /   选 '+chr(65+s['correct'])) if s.get('options')else''
     label(left,y,'改编题作答'+code,10.6,deep,'B')
     y=para(s['answer'],left,y+22,width,10.65,16.75)+8
     label(left,y,'易错',10.4,blue,'B');y=para(s['trap'],left+42,y,width-43,10.5,16.4,slate)+10
     if y<sy+252:
      label(left,y,'检查',9.8,blue,'B')
      label(left+42,y,'、'.join(s['keys']),9.8,muted,limit=width-45)
      y+=20
     sub=next(u for u in us if u['code']==data['mapping'][r][0])
     textlink('关联课程  '+sub['code']+'  '+sub['caption']+'  ↗',quick(sub),left,sy+284,9.4,w=width-145)
     textlink('再答一次  ↗','question/'+s['id']+'/exams',edge,sy+284,9.4,'right')
     if y>sy+282:overflows.append([page,'ans',s['id'],y-sy])
    else:
     y=para(s['prompt'],left+1,y,width-3,11.35,18.75)+10
     if s.get('options'):
      for z,t in enumerate(s['options']):
       label(left+7,y,chr(65+z),10.9,blue,'SB')
       y=para(t,left+36,y,width-45,10.7,16.9)+6
      label(left+4,y+3,'选择',9.6,slate);rule(left+43,y+14,left+88)
      label(left+110,y+3,'排除依据',9.6,slate);rule(left+164,y+14,edge);y+=32
     if y>sy+286:overflows.append([page,'q',s['id'],y-sy])
     gap=sy+290-y
     if gap>21:pencil(left,y+17,width,max(1,int(gap/22.5)),22.5)
     label(left,sy+296,'用时               分钟       /       有把握    □      需复习    □',9,muted)
     textlink('在线作答  ↗','question/'+s['id']+'/exams',edge,sy+295,9.4,'right')
    if i==0:rule(left,sy+315,edge)
   if len(items)<2:
    label(left,477,'本年复盘',12.5,deep,'B')
    for j,t in enumerate(['我最容易漏读的限定词','需要补看哪一节，为什么','下一次如何验证自己已经掌握']):
     y=517+79*j
     label(left,y,t,10.55,slate,'B');pencil(left,y+31,width,2,21)
def vocabulary():
 offset=0
 groups=list(dict.fromkeys(t[0]for t in data['lexicon']))
 for i,g in enumerate(groups):
  batch=[p for p in data['lexicon']if p[0]==g]
  for j,part in enumerate(chunks(batch,math.ceil(len(batch)/2))):
   bid='vocab' if i==0 and j==0 else f'voc{i}-{j}'
   newpage(bid,('235 个专业英语词条' if i==0 else g) if j==0 else'',0 if i==0 else 1,'专业英语词表',g)
   cap(g,66,'遮住中文，从右边的搭配猜含义。第二轮遮住英文，用中文还原术语。点选纯英文词条可打开站内释义。',f'{j+1}  /  2')
   y=126
   rect(left,y,width,25,mist,r=4)
   for t,x in [('编号',8),('词条',45),('中文',209),('放进短语',309)]:label(left+x,y+7,t,9.6,deep,'B')
   y+=30
   h=min(36.8,550/len(part))
   for q,(g,en,zh,usage)in enumerate(part):
    x=left+43
    if q%2==0:rect(left,y-2,width,h,pale)
    label(left+10,y+h*.26,ixCount(offset+1),9.2,muted,'S')
    a=lines(en,153,10.3,'SB');b=lines(usage,width-318,10.2,'S')
    yy=para(en,x,y+(h-len(a)*11.65)/2-1,153,10.3,11.65,blue,'SB')
    href('major/english/'+str(offset),x-2,y-1,155,h-1)
    label(left+209,y+(h-10.1)/2-1,zh,10.1,ink,'CN',limit=92)
    end=para(usage,left+309,y+(h-len(b)*11.65)/2-1,width-318,10.2,11.65,slate,'S')
    if max(yy,end)>y+h:overflows.append([page,'vocab',en,end-y])
    offset+=1;y+=h
   label(left,733,'遮词复习',10.6,blue,'B')
   label(left+75,733,'本页能复述          项，待重看          项。写下最容易混淆的一组。',9.9,slate)
   rule(left,770,edge)
 assert offset==235
def extra(ans=False):
 num=5 if ans else 2
 for j,part in enumerate(chunks(readmeExercises,num)):
  stem='extraA' if ans else'extra';bid=stem+('_'+str(j) if j else'')
  newpage(bid,'职业道德与英语'+(' · 答案'if ans else' · 单选')if j==0 else'',1 if ans else 0,'大纲补充','职业道德与专业英语')
  cap('职业道德与英语阅读' if ans else '职业道德' if j<4 else '英语阅读',66,'核对证据句。读英文时，找清主语、条件、例外与时间限制。'if ans else '每题选最合适的一项，再写出理由。先看是正向提问还是反向选择。',f'{j+1:02d} / {math.ceil(len(readmeExercises)/num):02d}')
  h=128 if ans else 320
  for z,it in enumerate(part):
   ix=j*num+z;y=125+z*h
   other=('eq'if ans else'ea')+str(ix)
   bookmark(('ea'if ans else'eq')+str(ix))
   rect(left,y,width,25,pale,r=4)
   label(left+9,y+6,'E'+n2(ix+1)+'    /    '+(it['title']+'    ·    '+chr(65+it['correct']) if ans else '大纲 '+it['code']),10.55,deep,'B')
   textlink(('原题'if ans else'解析')+'  P. '+at(other),'!!'+other,edge-9,y+7,9.35,'right',font='B')
   yy=y+37
   if ans:
    yy=para(it['answer'],left,yy,width,10.6,16.9)+10
    textlink('再次作答  ↗','major/test/'+it['id'],left,yy,9.3)
    if yy>y+h-16:overflows.append([page,'quiz',it['id'],yy-y])
   else:
    english=it['code']=='26.2'
    yy=para(it['story'],left,yy,width,11.5 if english else 11.1,17.9,ink,'S'if english else'CN')+7
    yy=para(it['prompt'],left,yy,width,11.35,17.7,deep,'SB'if english else'B')+9
    for nn,op in enumerate(it['options']):
     label(left+4,yy,chr(65+nn),10.85,blue,'SB')
     yy=para(op,left+28,yy,width-32,11.25 if english else 10.75,16.75,ink,'S'if english else'CN')+4.5
    if yy>y+h-41:overflows.append([page,'quizQ',it['id'],yy-y])
    label(left,y+h-41,'选择',9.7,slate);rule(left+41,y+h-29,left+86)
    label(left+106,y+h-41,'我的理由',9.7,slate);rule(left+165,y+h-29,edge)
 k='ethicsA' if ans else 'ethics';us0=data['ethics']
 newpage(k,'职业道德案例'+(' · 答案'if ans else''),1 if ans else 0,'大纲补充','案例分析')
 cap(us0['title'],65,'按利益冲突、保密义务、如实报告和签署权限逐项核对。' if ans else'先把每种行为对应的责任人、权限和可能后果写在材料旁。')
 y=para(us0['story'],left,127,width,11.2,18.5)+18
 for i,(q,a,p) in enumerate(us0['tasks']):
  if ans:y=trio(n2(i+1)+'   '+p,a,y)+11
  else:y=ruled(y,164,n2(i+1)+'   '+q)
 textlink('翻到题目' if ans else'查看参考答案','!!ethics' if ans else'!!ethicsA',left,763,10.1,font='B')
 textlink('站内案例  ↗','major/cases/25',edge,763,10,'right')
 if y>753:overflows.append([page,'ethics',y])
def essay():
 newpage('paper','论文框架与事实卡',running='论文训练',sub='先审题，再写项目')
 cap('用一件真实的事串起论点',65,'先逐一回答题目要求，再选择真实、可脱敏的项目片段。每条管理结论都要能回到事实。')
 steps=[
 ('项目背景','限定项目目标、业务范围、本人角色和交付约束。只写接下来论证真正需要的信息。','我在［项目阶段］负责［本人职责］。由于［限制］，最先要解决的是［可验证问题］。'),
 ('问题与取舍','交代一次有代价的选择，说明哪两种方案可行、风险由谁承担、由谁批准。','若选［方案一］，会影响［约束］。我用［依据］比较后，提请［角色］决定采用［方案二］。'),
 ('方法与执行','按题干涉及的过程、工具或绩效域组织正文。点出具体输入，写清谁做了什么，形成何种成果。','我依据［记录］召集［参与者］，用［方法］识别［差异］，将［结论］写入［成果］。'),
 ('验证与结果','把效果写成可回查的事实。给出指标的分母、时间窗和比较基线，未达目标时如实写处置。','在［相同口径］下，我比较［前后数据］，发现［残余问题］，由［责任人］复核并跟踪。'),
 ('收尾与反思','回扣题目，指出哪些做法依赖特定条件，复用到下次项目时要改什么。','当［前提］改变时，这一做法会失效。我把［教训］补入［模板或规则］，供下一次核对。')]
 for j,(a,b,t)in enumerate(steps):
  y=127+114*j
  tag(n2(j+1),left,y,31);label(left+45,y+3,a,11.9,ink,'B')
  para(b,left+45,y+28,width-47,10.7,17,slate)
  para(t,left+45,y+67,width-47,10.3,16.6,deep);rule(left+45,y+102,edge)
 label(left,706,'使用边界',10.7,blue,'B')
 para('方括号是写作提示，不要带入成稿。各道题的分问要求不同。若要求画图、列清单、给出公式或说明互动关系，应在对应段落直接作答。篇幅和格式以当次题面为准。',left,729,width,10.45,17.1,slate)
 newpage('card','我的项目事实卡',1,'论文训练','可复印')
 cap('我的项目事实卡',65,'用别名替代真实单位和人员。删去个人数据、客户秘密和内部链接，保持项目规模、职责与时间关系一致。')
 for i,t in enumerate(['业务问题、用户与项目目标','起止时间、预算口径、规模、团队构成与交付边界','我的角色、权限和实际做过的工作','一次冲突，两个备选方案及各自的代价','最终决定、依据、批准人和执行动作','交付物、验收标准、实际结果及可核对证据','留下的风险、未解决的问题和下次会怎么做']):
  ruled(125+i*90,89,n2(i+1)+'　'+t)
 textlink('在线撰写  ↗','major/papers',left,762,10.1,font='B')
 for p,a in enumerate(projects):
  newpage('project'+str(p),a[0],1,'公开项目','材料 '+n2(p+1))
  cap(a[0],65,'只把公开材料作为业务背景。下方切入点是写作假设，练习时改用自己的真实经历与证据。',a[1])
  y=126
  label(left,y,'公开来源',10.6,blue,'B');textlink(a[2]+'  ↗',a[3],left+79,y,10.2,w=width-80)
  y=para(a[4],left,y+26,width,11.2,18.8)+14
  y=trio('从哪里发现问题',a[5],y)
  y=trio('项目管理可以怎样切入',a[6],y)
  y=trio('可回查哪些证据',a[9],y)
  rule(left,y,edge)
  y=ruled(y+20,123,'我的项目中有没有相似的限制或取舍？')
  y=ruled(y,126,'我能确认的数字和事实有哪些？什么不能写成自己的成果？')
  if y>751:overflows.append([page,'project',p,y])
  textlink('查看公开项目来源  ↗',a[3],left,760,10,font='B')
  textlink('回到事实卡','!!card',edge,760,10,'right')
 for j,t in enumerate(papers):
  n=t['chapter'];k='essay'+str(n)
  newpage(k,t['title'],1,'论文训练','大纲第 '+str(n)+' 项')
  cap(t['title'],65,'原创拟题。先把每个子问题改成一句必须回答的问题，标出正文该用的项目事实。',str(j+1)+' / 16')
  y=trio('题目要求',t['focus'],128)
  for i,body in enumerate(t['seq']):y=trio(n2(i+1)+'   '+['搭建论点','展开实践','验证与复盘'][i],body,y,10.8,17.45)
  y=trio('可核验的材料',t['artifacts'],y,10.75)
  y=trio('常见遗漏',t['trap'],y,10.75)
  other='project'+str(t['project'])
  textlink('公开材料   /   '+projects[t['project']][0]+'  P. '+at(other),'!!'+other,left,y,10.4,font='B')
  y+=25
  label(left,y,'写下我的论点和证据',10.4,slate,'B')
  pencil(left,y+32,width,max(1,int((743-y-11)/21)),21)
  if y>704:overflows.append([page,'essay',j,y])
  textlink('进入站内写作  ↗','compose/'+t['id'],left,762,10.3,font='B')
  textlink('再看原题要求  ↗','major/papers/'+str(n),edge,762,9.9,'right')
 newpage('log','错题复盘表',0,'复盘与复印','逐次订正')
 cap('错在哪里，怎样确认改对了',65,'本页可复印。只写错题号和最短必要证据，对照原题重做时遮住解析。')
 for i in range(3):
  y=127+213*i
  rect(left,y,width,27,mist,r=4)
  label(left+10,y+7,'题号                                  日期                                重做日期                                  □ 已掌握',10.2,deep,'B')
  for j,t in enumerate(['题干中的限制或信号','原来怎么想，具体错在哪一步','改正后的规则、公式或行动','换一个数字或条件再验一次']):
   yy=y+44+39*j
   label(left,yy,t,10.05,slate,'B')
   rule(left+158,yy+12,edge)
def answerIntro():
 newpage('answers','集中核对',0,'集中核对','解题依据')
 cap('按题号核对答案',67,'定位到对应题号，再看依据和易错点。案例与论文允许使用等价表述，参考要点供复盘。')
 trs=[('十大管理','49 个过程与 147 组条目','gridA'),('八大绩效域','39 项预期目标与检查证据','domA1'),('案例与计算','情境改错、赶工、挣值、投资评价','labA')]
 for d in dates:
  ks=[examNo(i)for i,t in enumerate(archive)if t['year']==d]
  trs.append((str(d)+' 年考点',ks[0]+' - '+ks[-1],'ans'+str(d)))
 trs+=[('大纲补充','E01 - E20','extraA'),('职业道德','评审前的私人邀请','ethicsA')]
 for i,(a,b,t)in enumerate(trs):
  y=130+i*39
  label(left+2,y,n2(i+1),10.6,blue,'SB')
  textlink(a,'!!'+t,left+43,y-1,11.1,font='B',color=ink)
  label(left+174,y,b,10.35,slate)
  textlink('P. '+at(t),'!!'+t,edge-4,y,10.8,'right',font='SB')
  rule(left,y+26,edge)
 rect(left,543,width,191,pale,r=7)
 label(left+15,560,'复盘时做三件事',12,deep,'B')
 for i,t in enumerate(['圈出题干里决定选项的词。尝试把“先做什么”改成“最终交付什么”，再判断答案是否改变。','案例把每条动作对应到材料里的一句话。若无法找到证据，标为推断或待核实条件。','计算题更换一个输入复算。要是结果方向相反，先查分母、时间点和路径有没有改变。']):
  label(left+16,595+44*i,n2(i+1),10.6,blue,'SB')
  para(t,left+49,594+44*i,width-63,10.2,15.5,slate)
 textlink('打印复盘表','!!log',left,761,10.1,font='B')
 textlink('回到题目索引','!!toc',edge,761,10,'right')
def practice():
 practiceIntro();recalled();domainList();labs()
 exercisePages();vocabulary();extra();essay()
 answerIntro();recalled(True);domainList(True);labs(True);exercisePages(True);extra(True)
if __name__=='__main__' and '--practice'in sys.argv:compileBook(practiceName,practice)
