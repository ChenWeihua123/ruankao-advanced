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
out=Path('/workspace/scratch/pmpro/fulltests/output')
out.mkdir(exist_ok=True)
for key,name in [('CN','Regular'),('B','Bold')]:
 pdfmetrics.registerFont(TTFont(key,str(root/'full'/(name+'.ttf'))))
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
 bookname='信息系统项目管理师　·　六套模拟卷'
 backName='成绩记录'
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





name='信息系统项目管理师-六套模拟卷'
base='major/full'
src=json.load(open('fulltests/book.json'))
sets=src['items']
videos=src['video']
each=range(1,7)
U={u['code']:u for u in us}
R=collections.defaultdict(list)
for n,p in enumerate(sets,1):
 for i,row in enumerate(p['q'],1):
  R[U[row[0]]['scope']].append((n,i))
assert len(R)==271
def hd(n):return '第'+'一二三四五六'[n-1]+'套'
def link(n,i=None):return base+('/item/'+str(n)+'/'+str(i)if i else'/paper/'+str(n))
def tip(code):
 u=U[code]
 if 'page' not in u:return '考纲补充'
 a,b=u['page'],u['end']
 return '教材 '+str(a)+(f'–{b}' if b!=a else '')+' 页'
def tablehead(y,txt,xs):
 rect(left,y,width,25,mist,r=3)
 for i,t in enumerate(txt):label(left+xs[i],y+7,t,9.7,deep,'B',align='center'if i else'left')
def ref(key,end=None):
 a,b=at(key),at(end)if end else None
 return a+'–'+b if b and a!=b else a
def question(n,i):return f'q{n}_{i}'
def answer(n,i):return f'a{n}_{i}'
def front():
 cover('六套模拟卷','原创三科训练　/　题本与解析分开　/　教材、考纲与视频定位',
 [('6','套试卷'),('450','道单选'),('18','道案例'),('6','篇论文任务')],
 [('选一套完整练习','按卷打印题本、答题卡和写作格纸。先收起解析，再启动计时。','toc'),
  ('核对答案与证据','核对单选的判断依据，案例逐项给分，论文按原稿检查。','keys1'),
  ('回到考试大纲','271 个考点逐一列出对应卷号和题号，可跳至题面独立重练。','scope1'),
  ('记录三科表现','分科记录用时和得分。复做时只看题面，跟进上次失分原因。','log')],base)
 newpage('toc','按卷选印',running='目录',sub='题本与解析分开')
 cap('按卷选印',65,'页码与 PDF 查看器一致。整套题本包含答题卡、三科试题和 3 页作文纸。')
 xs=[9,195,267,333,403,472]
 tablehead(124,['试卷与主题','题本','单选','案例','论文','解析'],xs)
 for n in each:
  y=159+(n-1)*40
  textlink(hd(n)+'　'+sets[n-1]['name'],'!!paper'+str(n),left+9,y,10.6,w=173,color=ink,font='B')
  for j,(a,b) in enumerate([('paper'+str(n),'end'+str(n)),(question(n,1),question(n,75)),(question(n,76),question(n,78)),(question(n,79),'write'+str(n)+'3'),('keys'+str(n),answer(n,79))]):
   textlink(ref(a,b),'!!'+a,left+xs[j+1],y,10.4,'center',58,blue,'B')
  rule(left,y+25,edge)
 label(left,416,'按用途选印',14,ink,'B')
 for j,(a,b,t) in enumerate([
  ('计时与判分','六套均为原创训练，按三科分别记录成绩。','rules'),
  ('成绩记录','记录用时、失分题与第二次独立完成的日期。','log'),
  ('考纲索引','查单选题号，按考点跨卷重做。','scope1'),
  ('订正单','回看原题证据、误判原因和订正结果。','fix')]):
   y=461+j*46
   textlink(a,'!!'+t,left+7,y,11,color=deep,font='B')
   label(left+111,y,b,10.2,slate)
   textlink('P. '+at(t),'!!'+t,edge-9,y,10.3,'right',font='SB')
   rule(left,y+27,edge)
 rect(left,660,width,101,pale,r=5)
 label(left+14,675,'用手机看视频，用纸笔做题',11.6,ink,'B')
 para('每套答题卡的二维码会打开同一套在线试卷。解析中的蓝色教材定位可跳到对应视频。单题重练、整卷成绩和纸质记录互相独立。在线端在当前浏览器保存进度，换设备前请导出备份。',left+14,700,width-28,10.5,17,slate)
 newpage('rules','计时与判分',running='使用方法',sub='考前核对当次通知')
 cap('为一次完整模考留出两段时间',65,'整套包含综合知识、案例分析、论文。连考 240 分钟，论文另计 120 分钟。')
 for n,(m,t,h) in enumerate([('0','开始','综合知识'),('120','可交综合','进入案例'),('150','综合截止','剩余 90 分钟'),('180','可交案例','连考满 3 小时'),('240','连考结束','论文另开计时')]):
  x=left+44+(width-88)*n/4
  if n<4:rule(x,166,x+(width-88)/4,color='#94afd9',lw=1.8)
  label(x,138,m,14.5,deep,'SB','center')
  rect(x-3.5,162.5,7,7,deep,r=3.5)
  label(x,181,t,10.5,ink,'B','center');label(x,201,h,9.3,slate,'CN','center')
 for j,(a,s)in enumerate([
  ('综合知识　75 分','第 1–70 题为中文，第 71–75 题为专业英语。每题选一个最合适的答案，答对得 1 分。交卷后封存答题卡，剩余时间用于案例分析。'),
  ('案例分析　75 分','每题 25 分。作答时先圈出限制、授权和时点。计算写明公式、代入、单位和结论，按题面精度取值。批改时，只有在原答卷中能找出对应证据才计分。'),
  ('论文　75 分','论文单独计时。选择亲自参与、能够脱敏叙述的项目。逐问回应，练习建议正文 2,000–2,500 字符，正式考试按当次题面填写。'),
  ('怎样理解得分','三科分别记录。可按满分的 60% 即每科 45 分作为一般训练参考线，不能用三科总分抵补某一科。难度、给分点和自评清单只用于练习，正式规则和地区政策以当次公告为准。')]):
  y=248+j*92
  label(left,y,a,12.3,ink,'B')
  para(s,left,y+25,width,10.6,16.5,slate)
  if j<3:rule(left,y+73,edge)
 rect(left,628,width,130,mist,r=6)
 label(left+15,642,'规则参考',11.2,deep,'B')
 for j,(a,l)in enumerate(src['refs']):
  textlink(a,l,left+15,668+j*25,10.1)
  label(left+260,668+j*25,['连考与作答时长','交卷时间与连考安排','相对固定合格标准'][j],10.1,slate)
 newpage('log','成绩记录',running='成绩记录',sub='可复印')
 cap('追踪三科表现',65,'第一次按卷做，第二次按失分原因选题。下表每科分别填入分数和用时。')
 cols=[10,87,177,263,343,442]
 tablehead(127,['套卷','练习日','综合 / 75','案例 / 75','论文 / 75','复查日'],cols)
 for n in each:
  y=171+(n-1)*91
  textlink(hd(n),'!!paper'+str(n),left+10,y,10.6,font='B')
  for x in cols[2:5]:label(left+x+32,y+1,'分',9,muted,'CN','right')
  label(left+10,y+32,'用时及最需要回看的题号',9.6,muted)
  rule(left+135,y+43,edge-8)
  rule(left,y+68,edge)
 textlink('打开线上成绩记录',base+'/progress',left,743,10.5)
 textlink('查看可复印订正单　P. '+at('fix'),'!!fix',edge,743,10.5,'right')


def paper(n):
 p=sets[n-1]
 newpage('paper'+str(n),hd(n)+'　'+p['name'],running=hd(n),sub='答题卡')
 label(left,66,hd(n)+'　'+p['name'],18.7,ink,'B')
 label(left,104,'姓名　　　　　　　　　日期　　　　　　　　综合交卷时间',10,slate)
 rule(left+26,116,left+105);rule(left+142,116,left+218);rule(left+289,116,left+369)
 matrix(plink(link(n)),edge-62,58,62)
 label(left,146,'综合知识答题卡',12.5,ink,'B')
 label(edge,147,'每题选一项　/　75 题共 75 分',10,slate,'CN','right')
 step=(width+12)/3
 for j in range(3):
  x=left+j*step
  rect(x,174,step-12,21,mist,r=2)
  label(x+8,180,'题号',9.3,deep,'B')
  for l,t in enumerate('ABCD'):label(x+51+29*l,179,t,10.7,deep,'SB','center')
  for r in range(25):
   i=25*j+r+1;y=203+18.25*r
   if r%5==0 and r:rule(x,y-4.5,x+step-12)
   textlink(n2(i),'!!'+question(n,i),x+17,y,10.7,'center',font='SB')
   for v in range(4):rect(x+45+29*v,y+1,12,8.5,None,'#8493a8',r=1,lw=.75)
 rect(left,671,width,94,pale,r=5)
 for j,t in enumerate(['综合知识','案例分析','论文']):
  x=left+13+j*width/3
  label(x,683,t,10.4,ink,'B');label(x+130,683,'/ 75',10.1,slate,'SB','right');rule(x+59,694,x+102)
  label(x,705,'用时',9.1,slate);label(x+129,705,'分钟',9.2,slate,'CN','right');rule(x+33,716,x+103)
 rule(left+12,729,edge-12)
 textlink('题目　P. '+ref(question(n,1),'write'+str(n)+'3'),'!!'+question(n,1),left+14,741,9.5)
 textlink('解析　P. '+ref('keys'+str(n),answer(n,79)),'!!keys'+str(n),left+width/2,741,9.5,'center')
 textlink('在线作答',link(n),edge-14,741,9.5,'right')
def qtext(q,n,i,y,keys=False,run=True):
 x=left+32;w=width-32;code,t,options,k,why=q;z=y
 if run:
  bookmark(answer(n,i)if keys else question(n,i))
  tag(n2(i),left,y-3,24,sz=9.7)
 if not keys:
  ts=lines(t,w,10.7,'B')
  for r in ts:
   if run:label(x,y,r,10.7,ink,'B',limit=w,shrink=False)
   y+=16.2
  y+=3
  grid=all(measure(o,10.4)<=w/2-26 for o in options)
  colw=(w/2 if grid else w)
  for j,o in enumerate(options):
   xx=x+(j%2*colw if grid else 0)
   if run:label(xx,y+.8,'ABCD'[j]+'.',10.6,blue,'SB')
   for t2 in lines(o,colw-22,10.4):
    if run:label(xx+18,y,t2,10.4,slate,limit=colw-21,shrink=False)
    if not grid or j%2==1:y+=15.6
  return y-z
 if run:
  label(x,y,'ABCD'[k],12,deep,'SB')
  textlink('题面 P. '+at(question(n,i)),'!!'+question(n,i),x+23,y+1,9.5)
  textlink(code+'　'+U[code]['caption'],videos[code],x+86,y,10.2,w=235,font='B')
  textlink(tip(code)+'　/　看讲解',videos[code],edge,y+1,9.4,'right',144)
 y+=18
 for t2 in lines(why,w,10.6):
  if run:label(x,y,t2,10.6,ink,limit=w,shrink=False)
  y+=15.9
 return y-z
def picks(n,keys=False):
 p=sets[n-1]
 hh=[qtext(row,n,i,0,keys,False)for i,row in enumerate(p['q'],1)]
 room=646;gap=13 if keys else 15
 # Minimize ragged column bottoms while preserving complete items.
 def split(a,b):
  costs={a:(0,0,[])}
  for end in range(a+1,b+1):
   cand=[]
   for start in range(end-1,a-1,-1):
    h=sum(hh[start:end])+(end-1-start)*gap
    if h>room:break
    pc,loss,prev=costs[start]
    cand.append((pc+1,loss+(room-h)**2,prev+[(start,end)]))
   costs[end]=min(cand)
  return costs[b][2]
 blocks=split(0,75)if keys else split(0,70)+split(70,75)
 for v,(a,b) in enumerate(blocks):
  title='综合知识解析'if keys else'综合知识'
  sub='第 '+str(a+1)+'–'+str(b)+' 题'
  newpage(('exp' if keys else 'part')+f'{n}_{v}',title if v==0 else ('专业英语'if a==70 else''),1,hd(n),sub)
  cap(title+('　/　专业英语'if a==70 else''),65,
   '点题面页码可返回原题。点考点或教材定位可进入对应视频。'if keys else'每题 1 分。选出最符合题意的一项，将结果填在本卷答题卡上。',sub)
  space=(room-sum(hh[a:b]))/(b-a-1)
  g=min(38 if keys else 42,space)
  y=125
  for i in range(a,b):
   y+=qtext(p['q'][i],n,i+1,y,keys)
   if i<b-1:
    rule(left,y+g*.5-2,edge)
    y+=g
  if y<712:
   label(left,y+24,'订正记录' if keys else '待检查的题号与依据',9.7,slate,'B')
   pencil(left,y+50,width,int((775-y-50)//22)+1,22)
  layouts.append([page,n,'单选解'if keys else'单选',round(777-y)])
  assert y<=773,(n,a,b,y)
def grid(c0,y):
 g=c0['g']
 if not g:return y
 nc=len(g[0])
 widths=[max(measure(s[i],9.7,'B')for s in g)+12 for i in range(nc)]
 widths=[z+(width-sum(widths))/nc for z in widths]
 assert min(widths)>0
 for j,row in enumerate(g):
  x=left
  if not j:rect(left,y,width,19,mist,r=2)
  for t,w in zip(row,widths):
   label(x+w*.5,y+4.5,t,9.7,deep if not j else ink,'B'if not j else'CN','center',w-4)
   x+=w
  y+=19
  if j:rule(left,y,edge)
 return y+12
def marks(s):
 return sum(v[0]for v in s.get('v',s.get('b',[])))
def job(c0,n,k1,y,scale,step=0,draw=True):
 tw=width-72
 for row in c0['m']:
  for t in lines(row,width,scale):
   if draw:label(left,y,t,scale,ink,limit=width,shrink=False)
   y+=scale*1.55
  y+=6
 if c0['g']:
  y=grid(c0,y)if draw else y+len(c0['g'])*19+12
 for j,s in enumerate(c0['s']):
  if draw:tag('问题 '+str(j+1),left,y-2,49,sz=9.1)
  for t in lines(s['q'],width-105,scale,'B'):
   if draw:label(left+60,y,t,scale,ink,'B',limit=width-104,shrink=False)
   y+=scale*1.55
  if draw:label(edge,y-scale*1.55,'（'+str(marks(s))+' 分）',9.4,slate,'CN','right')
  if 'v' in s:
   y+=3
   for g,row in enumerate(s['v']):
    score,t,unit,prec,ans,way=row
    text=t+'（'+str(score)+' 分）'
    if draw:
     label(left+16,y,text,scale-.45,slate,limit=width-212)
     label(edge-160,y,'保留两位小数'if prec else'填整数',9,muted)
     rule(edge-94,y+11,edge-32,color=slate)
     label(edge-24,y,unit,9.5,slate,'CN','left',29)
    y+=scale*1.72
  y+=6
  if draw and step:
   cnt=1 if 'v'in s else max(3,len(s['b']))
   cnt=cnt if k1!=2 or 'v'in s else max(cnt,4)
   for r in range(cnt):rule(left,y+(r+1)*step-5,edge)
   y+=step*cnt
  y+=10
 return y
def casequestion(n,k1):
 t=sets[n-1]['c'][k1-1]
 newpage(question(n,75+k1),'案例 '+str(k1)+'　'+t['t'],1,hd(n),'案例分析　/　25 分')
 cap(t['t'],65,'按问题顺序作答。填写计算结果前，保留中间值，最后按指定精度取值。'if t['g']else'结合材料分点作答，写清判断所依据的事实。需要更多空间时请另附纸。','案例 '+str(k1)+'　/　25 分')
 cnt=sum(1 if 'v'in s else max(4 if k1==2 else 3,len(s['b']))for s in t['s'])
 for sz in [10.7,10.5,10.2,9.9]:
  y=job(t,n,k1,124,sz,0,False)
  h=(781-y)/cnt
  if h>=22:break
 assert h>15,(n,k1,sz,h)
 b=job(t,n,k1,124,sz,min(32,h))
 layouts.append([page,n,'案例',round(781-b),sz,round(h,1)])
 if b<738:
  pencil(left,b+17,width,int((776-b-17)//21)+1,21)


def essayquestion(n):
 e=sets[n-1]['e']
 newpage(question(n,79),'论文　'+e['t'],1,hd(n),'论文　/　75 分')
 cap(e['t'],65,'结合本人真实参与的项目，围绕以下三问展开。请对项目信息做脱敏处理。','120 分钟')
 y=125
 for i,t in enumerate(e['p']):
  tag(n2(i+1),left,y-2,28);y=para(t[0],left+40,y,width-40,11.4,18.5,ink,'B')+18
 rule(left,y+1,edge)
 y+=24
 label(left,y,'写前构思',14,ink,'B')
 label(edge,y+3,'本页不计入正文',9.8,muted,'CN','right')
 y+=39
 hh=(703-y)/4
 for j,title in enumerate(['背景与职责　我参与了哪项工作，哪些决定由我负责？','第一问　哪些项目事实直接回应了问题？','第二问　我依据什么做取舍，采取了什么行动？','第三问　拿什么核验结果，局限在哪里？']):
  label(left,y,title,10.4,slate,'B')
  pencil(left,y+hh*.43,width,2,hh*.35)
  y+=hh
 rect(left,715,width,49,pale,r=5)
 para('练习建议正文 2,000–2,500 字符。后附三页方格纸，每页 900 格，空格和段落也占格。正式考试以当次题面为准。',left+12,724,width-24,10.1,17,slate)
 for j in range(3):
  newpage('write'+str(n)+str(j+1),'作文纸'if j==0 else'',1,hd(n),'作文纸　'+str(j+1)+' / 3')
  textlink(e['t'],'!!'+question(n,79),left,63,12.6,w=width-120,font='B')
  label(edge,65,'30 × 30 格',10,slate,'B','right')
  y=97;w=(width-31)/30;v=18.8
  for r in range(30):
   z=y+r*22.5
   for a in range(31):rule(left+w*a,z,left+w*a,z+v,color=('#9eafc2'if a%10==0 else '#ccd6e2'),lw=.48)
   rule(left,z,left+w*30,color='#adbed2');rule(left,z+v,left+w*30,color='#adbed2')
   if r%5==4:label(edge,z+4,str(j*900+(r+1)*30),9,muted,'S','right')
 if page%2:
  newpage('rough'+str(n),'计算草稿纸',1,hd(n),'草稿')
  cap('计算草稿与检查记录',65,'先写题号、假设、单位，再把最终结果填回题面。')
  pencil(left,145,width,26,24.5)
 bookmark('end'+str(n))
def choices(n):
 p=sets[n-1];q=p['q']
 newpage('keys'+str(n),hd(n)+'　答案与解析',running=hd(n),sub='核对与订正')
 cap(hd(n)+'　答案速查',65,'答对一题计 1 分。单击答案进入本题解析，核对判断依据。','综合知识')
 for j in range(5):
  y=128+j*62
  x=left;h=width/15
  rect(x,y,width,22,mist,r=3)
  for m in range(15):
   i=15*j+m;t=x+h*(m+.5)
   textlink(n2(i+1),'!!'+question(n,i+1),t,y+5,10.1,'center',font='S',color=slate)
   textlink('ABCD'[q[i][3]],'!!'+answer(n,i+1),t,y+30,12.6,'center',font='SB')
   if m in (4,9):rule(t+h/2,y+5,t+h/2,y+45)
  rule(x,y+50,edge)
 label(left,464,'案例与论文',13.2,ink,'B')
 for j,c0 in enumerate([*p['c'],p['e']]):
  y=500+j*39
  label(left,y,('案例 '+str(j+1)if j<3 else'论文'),10.4,slate,'B')
  label(left+65,y,c0['t'],10.4,ink,'B',limit=271)
  for pos,a,k0 in [(357,'题面',question(n,76+j)),(447,'核对',answer(n,76+j))]:
   textlink(a+'  P. '+at(k0),'!!'+k0,left+pos,y,10.1)
  rule(left,y+23,edge)
 matrix(plink(link(n)),left,689,68)
 label(left+81,695,'纸笔练习之后',11.6,deep,'B')
 para('先圈出本次答错或猜对的题目，写下失分原因。建议隔一天重新单练，直至能解释为何其他选项不成立。',left+81,720,width-85,10.3,16.5,slate)
def caseanswer(n,k1):
 t=sets[n-1]['c'][k1-1]
 newpage(answer(n,75+k1),'案例 '+str(k1)+'　'+t['t'],1,hd(n),'案例解析　/　25 分')
 cap(t['t'],65,'按自己写出的内容核对。同义表述可计分，同一要点仅计一次。蓝色小节号链接到讲解。','案例 '+str(k1))
 def detail(scale,lead,extra,do):
  y=126
  for j,s in enumerate(t['s']):
   code=s['code']
   if do:
    tag('问题 '+str(j+1),left,y-2,49,sz=9.1)
    label(left+60,y,str(marks(s))+' 分',10.6,deep,'B')
    textlink(code+'　'+U[code]['caption'],videos[code],left+112,y,10.2,w=239,font='B')
    textlink(tip(code)+'　/　看讲解',videos[code],edge,y,9.6,'right',135)
   y+=25
   for row in s.get('v',s.get('b',[])):
    val=row[0]
    if do:
     rect(left+2,y+1,9,9,None,muted,r=1)
     label(left+18,y,str(val)+' 分',9.5,slate)
    if 'v'in s:
     _,tit,u,pc,a,w=row
     result=f'{a:.{pc}f}'+(''if u=='比值' else (' 'if u!='%'else'')+u)
     if do:
      label(left+49,y,tit,scale,ink,'B',limit=width-162)
      label(edge,y,result,scale+.5,blue,'B','right',105)
     y+=lead
    else:w=row[1]
    for txt in lines(w,width-49,scale):
     if do:label(left+49,y,txt,scale,ink,limit=width-48,shrink=False)
     y+=lead
    y+=extra
   if do and j<2:rule(left,y+3,edge)
   y+=20
  return y
 for scale,lead in [(10.8,17.2),(10.6,16.5),(10.4,16.1),(10.2,15.75),(10,15.4),(9.85,15.1)]:
  full=detail(scale,lead,0,False)
  k2=sum(len(s.get('v',s.get('b',[])))for s in t['s'])
  space=(739-full)/k2
  if space>=6:break
 assert space>1.5,(n,k1,space)
 y=detail(scale,lead,min(14,space),True)
 if y<687:
  label(left,y,'遗漏的证据、条件或单位',10,slate,'B')
  pencil(left,y+28,width,int((734-y-28)//21)+1,21)
 rule(left,741,edge)
 textlink('回到题面　P. '+at(question(n,75+k1)),'!!'+question(n,75+k1),left,755,10)
 textlink('在线单练',link(n,75+k1),left+width/2,755,10,'center')
 label(edge,755,'本题　　　　/ 25 分',10,slate,'CN','right')
 layouts.append([page,n,'案例解',round(739-y),scale])
def essayanswer(n):
 p=sets[n-1];e=p['e']
 newpage(answer(n,79),'论文自评　'+e['t'],1,hd(n),'论文自评　/　75 分')
 cap(e['t'],65,'以下为练习用的构思示例与自评清单。每一项先在原稿找到证据，再勾选。','每项 5 分')
 y=123
 for j,v in enumerate(e['a']):
  label(left,y,'0'+str(j+1),10.7,blue,'SB');y=para(v,left+27,y,width-27,10.5,16.1,slate)+6
 rule(left,y+1,edge)
 y+=14
 for j,g in enumerate(['第一问','第二问','第三问','全文检查']):
  label(left,y,g,11.1,deep,'B')
  label(edge,y,'/ 15 分'if j<3 else'/ 30 分',10.1,slate,'CN','right')
  y+=21
  for v in p['rubric'][3*j:3*(j+1)if j<3 else 15]:
   rect(left+1,y+1,9,9,None,muted,r=1)
   label(left+19,y,v,10.35,ink,limit=width-20)
   y+=19.5
  y+=9
 assert y<737,y
 if y<696:
  label(left,y+5,'最需要补证据的一段',9.8,muted)
  rule(left+100,y+17,edge)
 rule(left,738,edge)
 textlink('回到题面　P. '+at(question(n,79)),'!!'+question(n,79),left,753,10)
 textlink('看讲解　'+e['code'],videos[e['code']],left+135,753,10)
 textlink('读相关范文与批注','major/studio/read/'+str(e['n']),left+264,753,10)
 label(edge,753,'我的得分　　　/ 75 分',10,slate,'CN','right')
 layouts.append([page,n,'论文解',round(737-y)])
def scopeIndex():
 lst=list(exam)
 # Last two topics carry fifteen English questions apiece.
 blocks=chunks(lst[:-2],25)
 blocks[-1].extend(lst[-2:])
 for j,sub in enumerate(blocks):
  newpage('scope'+str(j+1),'考纲索引　'+sub[0]+' 至 '+sub[-1],int(j>0),'按大纲查题',str(j+1)+' / '+str(len(blocks)))
  cap('从考点回到卷面',65,'题号中间的短线分隔套卷与题号。点考点名可在线练这组题，点题号可跳转到对应纸质卷面。')
  rect(left,120,width,24,mist,r=3)
  for x,l in [(9,'大纲编号'),(78,'综合知识考点'),(325,'套卷 - 题号')]:label(left+x,126,l,10,deep,'B')
  y=154;step=617/sum(math.ceil(len(R[c0])/5)for c0 in sub)
  for code in sub:
   a=exam[code];rr=R[code]
   label(left+9,y,code,10,slate,'SB',limit=63)
   textlink(a['title'],base+'/lane/s'+code.replace('.','-'),left+78,y,10,w=236,color=ink)
   for g in chunks(rr,5):
    for z,(n,i)in enumerate(g):
     textlink(str(n)+'-'+n2(i),'!!'+question(n,i),left+325+37*z,y,10.1,font='SB')
    y+=step
   rule(left,y-step*.29,edge)
def fixes():
 newpage('fix','订正单',running='复盘',sub='可复印')
 cap('用原题中的证据改掉一次误判',65,'按题号记录第一次的选项或答案。明天重做时，用一条新的事实测试原判断是否仍成立。')
 for j in range(4):
  y=129+161*j
  rect(left,y,width,26,mist,r=3)
  for i,t in enumerate(['卷号','题号','上次作答','复做日期','复做结果']):
   label(left+[10,79,148,260,388][i],y+7,t,9.6,deep,'B')
  for i,h in enumerate(['原题证据','误判原因','修正与验证']):
   label(left,y+43+i*37,h,10.2,slate)
   rule(left+68,y+56+i*37,edge)
def body():
 front()
 for n in each:
  paper(n);picks(n)
  for i in (1,2,3):casequestion(n,i)
  essayquestion(n)
 for n in each:
  choices(n);picks(n,True)
  for i in (1,2,3):caseanswer(n,i)
  essayanswer(n)
 scopeIndex();fixes()
if __name__=='__main__':compileBook(name,body)
