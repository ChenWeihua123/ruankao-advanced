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
 bookname='信息系统项目管理师　·　章末讲评'
 backName='解题提示'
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


name='信息系统项目管理师-章末讲评'
base='major/workshop/'
book=jsread('workshop.js')
src=json.loads(Path('exercise/source.json').read_text())
bycode={u['code']:u for u in us}
records={}
def id1(n,answer=False,j=0):return ('A' if answer else 'Q')+n2(n)+'-'+str(j+1)
def clink(t,uid,x,y,sz=10,align='left',w=None,color=blue,font='CN'):
 textlink(t,'!!'+uid,x,y,sz,align,w,color,font)
for o in src:
 n,i=o['n'],o['i'];pg,unit,prompt,why,how,st,rv,bk,ed,quiet,subs=book[n-1]['items'][i-1]
 assert (pg,unit,prompt,why,how)==tuple(o[v]for v in ['pg','unit','q','why','how'])
 assert [o['title'],o['ans']]==bycode[o['ex']]['bookTasks'][i-1]
 o.update(code=n2(n)+'-'+n2(i),kind=o['title'].split(' · ')[0],sec=st/12,
  time=clock(st/12),quiet=quiet,url=f'{base}{n}/{i}',play=f'{base}{n}/film/{i}',read='major/read/'+ke(unit))
 records.setdefault(n,[]).append(o)
assert len(records)==24 and len(src)==238
def explain(o):
 main=o['why']+'　→　'+o['how']
 return [('追问',o['q'],10.6,ink,'CN',16.8),('判断',main,10.6,deep,'B',16.8),('理解',o['script'],10.5,slate,'CN',16.5),('原书',o['ans'],10.4,ink,'CN',16.6)]
def height(o):
 return 27+sum(4.2+len(lines(s,width-49,sz,font))*lh for _,s,sz,_,font,lh in explain(o))
def solve(rows):
 # Dynamic programming, common page cuts keep question and answer sheets paired.
 size=len(rows)
 @lru_cache(None)
 def best(start):
  if start==size:return (0,[])
  opts=[]
  for steps in [2,3,1]:
   stop=start+steps
   if stop>size:continue
   block=rows[start:stop]
   load=sum(height(o)+14 for o in block)
   if load>640:continue
   p,gs=best(stop)
   opts.append((p+12000+(.87*(620-load))**2+(99999 if steps==1 else 0),[block]+gs))
  if not opts:raise RuntimeError(str(rows[start]['code']))
  return min(opts,key=lambda p:p[0])
 return best(0)[1]
sizes={n:solve(a)for n,a in records.items()}
print('spreads',sum(len(k)for k in sizes.values()),collections.Counter(len(a)for v in sizes.values()for a in v))
def bookIntro():
 cover('章末讲评','从一条新线索判断，再回到原书，检验自己的解题依据。',[('24','教材章节'),('238','原创追问'),('238','原书对照'),('24','配套视频')],
 [('全书导航','按教材题序选章。可点题纸、讲评页码或连播时长。','toc'),
  ('空白题纸','写出结论与限制条件，计算题保留单位。题目可脱离教材独立完成。',id1(1)),
  ('解题提示','十组常见误判，通过练过的例子辨清相似概念。','answers'),
  ('逐题讲评','先看两步判断和通俗解释，再核对教材对应页的解法。',id1(1,True))],'major/workshop')
 newpage('toc','全书导航',0,'章末练习','分章索引')
 cap('按章选题',65,'点击章名进入题纸，点击讲评页码核对答案，点击时长播放本章。','共 238 题')
 cols=[left+9,left+50,edge-196,edge-147,edge-99,edge-51,edge-8]
 rect(left,120,width,24,mist,r=4)
 for j,t in enumerate(['章节','专题','教材页','追问','题纸','讲评','连播']):
  label(cols[j],127,t,9.5,deep,'B','left' if j<2 else 'right')
 for n,rr in records.items():
  y=144+(n-1)*23.5
  label(cols[0],y+6,n2(n),10.7,slate,'SB')
  clink(classes[n],id1(n),cols[1],y+5.5,10.4,'left',206,ink)
  pp=rr[0]['pg'];textlink(str(pp),'major/page/'+str(pp),cols[2],y+6,10.2,'right',34,font='S',color=slate)
  label(cols[3],y+6,len(rr),10.2,slate,'S','right')
  for yes,j in [(False,4),(True,5)]:
   bid=id1(n,yes);clink(at(bid),bid,cols[j],y+6,10.25,'right',34,blue,'SB')
  textlink(clock(round(book[n-1]['seconds'])),base+str(n)+'/film/1',cols[6],y+6,10.1,'right',38,blue,'S')
  rule(left,y+23.5,edge)
 clink('错因复盘页','log',left,722,10.3,font='B')
 clink('十组易混点','answers',left+112,722,10.3,font='B')
 textlink('选印错题  ↗',base+'paper/miss',edge,722,10.2,'right')
 para('教材页为原书中本组题的起始页。配套 PDF 的阅读器页码比印刷页大 15。题纸有独立情境，选择题字母只对应原书选项。案例中的多个小问或解题步骤可分列为几道追问。',left,746,width,9.7,15.6,muted)
def bookLog():
 newpage('log','错因复盘页',0,'答题记录','可复印')
 cap('让第二次作答更有把握',65,'只写一个会改变结论的条件。下次遮住讲评，先说出判断理由，再翻页复核。')
 rect(left,123,width,85,mist,r=6)
 label(left+14,136,'示范　·　先找到真正的分歧',10.8,deep,'B')
 para('客户说“这个功能没用”，测试记录却全部通过。第一次我写“重新测试”。复盘发现争议在于业务价值和验收标准。下次先查需求与验收约定，再决定补测、提交变更或邀请客户确认。',left+14,158,width-28,10.5,17.7)
 cols=[left,left+62,left+196,edge-111,edge-45,edge]
 y=229
 rect(left,y,width,27,mist,r=4)
 for i,t in enumerate(['题号','第一次的判断','漏看的条件与修正依据','重练日','通过']):
  label((cols[i]+cols[i+1])/2,y+8,t,9.4,deep,'B','center')
 for j in range(10):
  a=y+27+45*j;rule(left,a+45,edge)
  rect(edge-28,a+17,11,11,None,muted,r=2)
 for x in cols[1:-1]:rule(x,y+27,x,y+477)
 label(left,727,'本轮记录',9.8,deep,'B')
 for j,t in enumerate(['作答题数','独立通过','需再练','已订正']):
  x=left+79+110*j;label(x,727,t,9.6,slate);rule(x+44,738,x+95)
 label(left,758,'站内选择“需再练”会把该题放进错题本。看视频或展开讲评不会改动自评。',9.5,slate,limit=width-92)
 textlink('去错题本  ↗','mistakes',edge,758,9.6,'right')
def tips():
 newpage('answers','解题提示',0,'讲评导读','易混点')
 cap('同一材料，题目问的是哪一步？',65,'下面十组取自本册。先核对问题指向，再找能支持答案的条件。点击题号看详细讲评。')
 concepts=[
  ('建议与授权','立项时写清建设理由，不能替代正式授权。问项目经理何以调动资源，先查项目章程。',7,2),
  ('制定与使用','周周查进度，说明计划在使用。是否要重新制定或变更计划，取决于约定的时点和变更流程。',8,1),
  ('提出与批准','可以提出变更的人，未必能批准变更。先记录请求，分析对范围、进度和成本的影响。',8,5),
  ('检查与验收','质量检查确认成果是否正确，确认范围取得客户等的正式接受。通过测试后仍要核实验收。',9,9),
  ('快速跟进与赶工','活动重叠着做，关注依赖关系与返工风险。另加资源压时间，比较关键路径与单位赶工费。',10,10),
  ('排序与量化','高、中、低即使换成数字也可能只表示次序。用概率和损失金额估计风险暴露，才有金额含义。',15,7),
  ('计划应对与实施','先写触发条件、责任人和办法。声称已经执行时，再看下单、到货、演练等证据。',15,10),
  ('状态报告与审计','记录写着新版，只能说明登记了什么。核对现场实物、批准记录与基准，才能发现不一致。',19,4),
  ('回本与价值','两个方案回本时间相同，后续净现金流可能不同。折现率和比较期一致时，再比较净现值。',21,1),
  ('撤回与撤销','以提交投标文件截止时间作界线。“开标前”不能单独证明仍在截止时间之前。',24,10)]
 for j,(t,b,n,k0)in enumerate(concepts):
  o=records[n][k0-1];y=126+j*64
  tag(n2(j+1),left,y,30)
  label(left+43,y+3,t,11.2,deep,'B')
  clink(o['code']+'   /   P. '+at(o['abid']),o['abid'],edge,y+3.5,9.9,'right',98,font='SB')
  ey=para(b,left+43,y+22,width-47,10.3,16,slate)
  assert ey<=y+55,(n,k0)
  if j<len(concepts)-1:rule(left+43,y+57,edge)

for n,group in sizes.items():
 for j,rows in enumerate(group):
  for o in rows:
   o['qbid']=id1(n,False,j)
   o['abid']=id1(n,True,j)
def pair(n,j,rows,answers=False):
 link=id1(n,not answers,j)
 idx=rows[0]['i'];desc='第 '+n2(idx)+'–'+n2(rows[-1]['i'])+' 题' if len(rows)>1 else '第 '+n2(idx)+' 题'
 title=titleOf(n)
 newpage(id1(n,answers,j),('讲评　'if answers else '题纸　')+title if j==0 else '',0,'章末讲评'if answers else '原创追问',desc)
 label(left,65,title,17.2,ink,'B',limit=width-188)
 clink(('回到题纸' if answers else '核对讲评')+'   '+at(link),link,edge-66,69,10.2,'right',91,font='B')
 p0=rows[0]
 matrix(plink(p0['play'if answers else'url']),edge-55,54,54)
 if answers:
  label(left,95,'扫描右侧二维码，从本页第一题开始讲评。点击讲义编号复习原理。',9.6,muted,limit=width-125)
  textlink('看视频  ↗',p0['play'],edge-66,95,9.7,'right')
 else:
  label(left,95,'日期                                      用时                                      完成                         /  '+str(len(rows)),9.8,muted)
  for x in [left+28,left+159,left+290]:rule(x,106,x+71)
  textlink('网页作答  ↗',p0['url'],edge-66,95,9.7,'right')
 rule(left,116,edge)
 xpos=left+47
 y=125;avail=757-y
 heights=[height(o) for o in rows]
 extra=(avail-sum(heights))/len(rows)
 for ix,o in enumerate(rows):
  pg=o['pg'];h=(heights[ix]+extra)if answers else avail/len(rows)
  if ix:rule(left,y-6,edge)
  rid=o['code']
  target=o['url']if not answers else o['play']
  tag(rid,left,y,39,sz=8.95)
  href(target,left,y,39,20)
  if answers:
   label(xpos,y+3.4,o['title'],10.9,deep,'B',limit=width-288)
   textlink('讲义 '+o['unit'],o['read'],edge-174,y+4.1,9.6,'right',75)
   textlink(f'教材 {pg}   /   PDF {pg+15}','major/page/'+str(pg),edge-62,y+4.1,9.4,'right',104,color=slate)
   textlink(('板 'if o['quiet']else'▶ ')+o['time'],o['play'],edge,y+4.1,9.8,'right',55)
   oy=y+27
   for word,content,sz,cc,font,lh in explain(o):
    label(left+6,oy+.6,word,9.5,muted,'B')
    oy=para(content,xpos,oy,width-49,sz,lh,cc,font)+4.2
   if recording:layouts.append([page,rid,'a',round(h-(oy-y),1)])
   assert oy<=y+h-5.2,(rid,oy-y,h)
   if h-(oy-y)>42:
    label(left+6,oy+8,'重做',9.5,muted);pencil(xpos,oy+19,width-49,max(1,int((h-(oy-y)-19)/23)),23)
  else:
   label(xpos,y+4,o['kind'],10.7,deep,'B',limit=168)
   textlink('教材第 '+str(pg)+' 页','major/page/'+str(pg),edge-158,y+4,9.7,'right',100,color=slate)
   textlink('讲评 '+o['time'],o['play'],edge-73,y+4,9.6,'right',74)
   textlink('单题作答 ↗',o['url'],edge,y+4,9.7,'right',65)
   oy=para(o['q'],left+3,y+31,width-6,12.2,20.2,ink,'B')
   a=oy+19;end=y+h-23
   count=max(2,math.floor((end-a)/24)+1)
   assert (end-a)/(count-1)>20,(rid,h,count,oy)
   for k1 in range(count):
    ly=a+(end-a)*k1/(count-1)
    if k1==0 or k1==count-1:label(left+4,ly-10,'条件' if k1==0 else '结论',9.4,muted)
    rule(xpos,ly,edge)
   if recording:layouts.append([page,rid,'q',round(h-(oy-y),1)])
  y+=h
 if answers:miniCheck(763)
 else:
  label(left,764,'下次重做的题号',9.5,slate);rule(left+82,775,left+234)
  label(edge,764,'用一句话解释你保留或排除的条件。',9.3,muted,'CN','right')
def make():
 bookIntro();bookLog()
 for n,v in sizes.items():
  for j,rows in enumerate(v):pair(n,j,rows)
 tips()
 for n,v in sizes.items():
  for j,rows in enumerate(v):pair(n,j,rows,True)
if __name__=='__main__':
 compileBook(name,make)
