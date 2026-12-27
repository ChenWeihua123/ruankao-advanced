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
 bookname='信息系统项目管理师　·　案例联训'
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


name='信息系统项目管理师-案例联训'
base='major/evidence'
films=jsread('evidence.js')
theory={o['code']:o for o in us}
topics={};programs={};sheets={}
def clink(t,uid,x,y,sz=10,align='left',w=None,color=blue,font='CN'):
 textlink(t,'!!'+uid,x,y,sz,align,w,color,font)
def clean(s):return s.replace('【','').replace('】','')
def writeup(row,num,j):
 (id0,name,q,s1,s2,s3,error,x1,x2,x3,others,code,ix,chart,start,reveal,steps,critique,stop,subs)=row
 u=theory[code]
 proc=ix<0
 sec=u['section'];ch=u['chapter']
 top=u['caption'].split(' · ')[0]if proc else u['targets'][ix][0]
 book=classes[ch]if proc else u['caption'].split(' · ')[0]
 d=ch-7 if proc else 10+int(sec.split('.')[1])
 assert d==num,(id0,d,num)
 tg=u['sourceTable'] if proc else '18-'+str([1,2,4,5,6,7,8,9][d-11])
 pg=u['tablePage']if proc else u['end'] if d==16 or (d==18 and ix>=3) else u['page']
 pts=[s1,s2,s3]
 keys=[re.search('【([^【】]+)】',p).group(1)for p in pts]
 ins=[theory[sec+'.'+str(i)]for i in [1,2,3]]
 if proc:assert all(v['process']==u['process'] for v in ins)
 kind='管理过程'if proc else'效果检查'
 return dict(id=id0,n=num,j=j,title=top,book=book,code=code,sec=sec,ch=ch,u=u,proc=proc,kind=kind,tg=tg,pg=pg,name=name,q=q,
  points=pts,keys=keys,error=error,lessons=[x1,x2,x3],sources=ins,links=others.split(),path=base+'/'+id0,video=base+'/film/'+id0,
  stamp=clock(start/12),anim=clock(reveal/12),review=clock(steps[0]/12),other=chart,bookPath='major/page/'+str(pg))
for f in films:
 n=f['n']
 programs[n]=[writeup(row,n,j+1) for j,row in enumerate(f['items'])]
 for q in programs[n]:topics[q['id']]=q
assert len(topics)==88 and list(programs)==list(range(1,19))
# No hints on the question sheet. Pair questions by group with ample writing room.
def sheetid(n,j):return 'Q'+str(n)+'-'+str(j)
for n,rows in programs.items():
 for j,grp in enumerate(chunks(rows,2),1):
  key=sheetid(n,j)
  sheets[key]=grp
  for q in grp:q.update(sheet=key,ans='A'+q['id'])
def target(s):return topics[s]['ans']
def intro():
 cover('案例联训','沿着三院转诊平台的建设过程，练习把教材里的方法用在具体决策上。',[('49','管理过程'),('39','绩效目标'),('88','情境追问'),('264','自评要点')],
 [('分组导航','按第 8 至 18 章查找专题。点击题目或解析页码，切换到所需位置。','toc'),
  ('复习记录','每道题独立作答，标出遗漏的条件。用关联练习检验能不能换一个角度回答。','log'),
  ('案例答题纸','每题预留书写区。先判断问题，再写具体行动，最后交代记录和验证方式。','Q1-1'),
  ('分步解析与精讲','每题一页，含教材定位、三条参考要点、易错点、拓展讲解和视频入口。','answers')],base)
 newpage('toc','分组导航',0,'案例联训','分组导航')
 cap('按管理过程或绩效域选题',65,'点组名进入答题纸，点页码查看题目或解析。片中时间包含读题和书写，口播配有中文字幕。','共 18 组')
 cols=[left+8,left+59,edge-210,edge-152,edge-99,edge-48,edge-8]
 rect(left,119,width,26,mist,r=3.8)
 for j,t in enumerate(['教材','专题','题号','答题','解析','时长','在线']):label(cols[j],127,t,9.4,deep,'B','left'if j<2 else'right')
 for n,rows in programs.items():
  p=rows[0];last=rows[-1];y=145+(n-1)*29
  if n in (11,):rect(left,y,width,29,pale)
  label(cols[0],y+8,p['sec'] if n>10 else str(p['ch']),10.3,slate,'SB')
  clink(p['book'],p['sheet'],cols[1],y+7,10.6,'left',181,ink,'B')
  label(cols[2],y+8,p['id']+'–'+last['id'],9.7,muted,'SB','right')
  clink(at(p['sheet']),p['sheet'],cols[3],y+8,10.8,'right',font='SB')
  clink(at(p['ans']),p['ans'],cols[4],y+8,10.8,'right',font='SB')
  label(cols[5],y+8,clock(round(films[n-1]['seconds'])),10,slate,'S','right')
  textlink('练习',base+'/set/'+str(n),cols[6],y+7.6,9.6,'right')
  rule(left,y+29,edge,color=line if n!=10 else blue)
 rect(left,690,width,76,pale,r=5)
 label(left+14,701,'印刷页与电子页',10.8,ink,'B')
 para('本册按《信息系统项目管理师教程》第 4 版的印刷页码定位。题目采用虚构的三院转诊平台，同一背景下各题独立设定条件。分组号和自评要点由本站编写，不代表考试评分标准。',left+14,724,width-28,10.1,16,slate)
 newpage('log','复习记录',0,'案例联训','自主订正')
 cap('把失分原因写成一次改动',65,'每题三个自评要点。做错后记录漏掉的条件和证据，再口述一遍正确处理方式。','可重复打印')
 cols=[left+9,left+77,left+140,left+246,edge-78]
 rect(left,121,width,25,mist,r=3)
 for j,t in enumerate(['题号','已写对','遗漏的条件','下次怎么改','复习日期']):label(cols[j],128,t,9.6,deep,'B')
 for j in range(15):
  y=146+34*j
  for h in range(1,5):rule(cols[h]-10,y,cols[h]-10,y+34)
  label(cols[1]+18,y+13,'/   3',9.5,muted,'S')
  rule(left,y+34,edge)
 label(left,680,'示范记录    P18    一个人两条路',11,blue,'B')
 para('我只算了逻辑关系，漏看“同一名工程师全时投入”。下一次先画并行的网络关系，再用资源日历把两条工作排成串行。复查合测能否在两项工作都结束后开始。',left,707,width,10.6,18,slate)
 clink('重做 P18',topics['P18']['sheet'],left,758,10)
 clink('对照解析',target('P18'),left+72,758,10)
 clink('练习 G10',topics['G10']['sheet'],left+139,758,10)
def footer_q(key,g,y):
 p=g[0];matrix(plink(p['path']),edge-58,721,55)
 rule(left,711,edge)
 label(left,725,'同一项目，各题条件独立。先作答，再查看讲解。',10,ink,'B')
 label(left,750,'扫码做本页首题，点题号切换到对应在线练习。',9.7,slate)
 textlink('本组视频',base+'/film/'+p['id'],edge-142,747,10.1,font='B')
def question(key,grp):
 p=grp[0];n=p['n']
 newpage(key,p['book']+'　'+p['id']+' 开始' if key.endswith('-1') else '',0,'三院转诊平台','案例答题纸')
 cap(p['book'],65,'写出关键依据、具体处理和预期结果。若有数值，写清口径、列式及单位。',p['kind'])
 count=len(grp)
 for i,o in enumerate(grp):
  y=127+i*289
  if i:rule(left,y-12,edge)
  textlink(o['id'],o['path'],left,y+2,12.5,font='SB')
  label(left+49,y,o['name'],13,ink,'B',limit=295)
  clink('解析   P. '+at(o['ans']),o['ans'],edge,y+2,10.3,'right',98,blue,'B')
  low=para(o['q'],left,y+32,width,12.3,21,ink)
  assert low<=y+101
  before=y+107
  for j in range(3):
   yy=before+j*53
   label(left+1,yy+1,str(j+1).zfill(2),10,muted,'SB')
   pencil(left+30,yy+11,width-30,2,22)
  if recording:layouts.append([page,o['id'],'q',round(low-y,1)])
 if count==1:
  rule(left,410,edge)
  label(left,429,'补充推演',13,ink,'B')
  label(left,459,'把题目里的一个条件改掉。结论会跟着变吗？需要补问谁，或调取什么记录？',10.8,slate)
  pencil(left,508,width,8,25)
 footer_q(key,grp,705)
def answerIndex():
 newpage('answers','分步解析与精讲',0,'案例联训','解题方法')
 cap('对照例题给自己打分',65,'先回忆独立完成的答案。按题目条件核对三项内容，再读解释。答案可以有不同表述。','每题 3 项')
 tag('P',left,131,32)
 label(left+43,134,'管理过程题',13,ink,'B')
 para('不要只写过程名称。选取能解释问题的一份依据，写出可执行的动作，再交代会留下什么结果。答题后回到输入、工具与技术、输出三节，补齐容易漏掉的文件或适用条件。',left,168,width,11.1,19,slate)
 tag('G',left,254,32)
 label(left+43,256,'绩效目标题',13,ink,'B')
 para('把过程做完，不一定得到想要的结果。拿出可核查的证据，比较实际和目标，再决定是否要调整。数据不足时，写明缺失的分母、样本、时点或对照条件。',left,286,width,11.1,19,slate)
 rule(left,362,edge)
 label(left,389,'怎样给自己的回答提建议',14,ink,'B')
 rows=[('“加强沟通”','把动作写具体。谁在交接前收到哪个版本，回到现场怎样复述并确认？'),
       ('“已经达标”','先写出指标、口径和数据。交付、接受、满意与获益各自需要什么证据？'),
       ('“按规定执行”','补充触发条件、审批权限与记录。若申请被否决，现场如何确认仍用原版本？')]
 for i,(a,b)in enumerate(rows):
  y=434+i*65
  label(left,y,a,11.8,deep,'B')
  para(b,left+126,y,width-126,10.7,18,slate)
 rect(left,652,width,104,pale,r=5)
 label(left+15,667,'推荐交叉练习',11,deep,'B')
 for j,(a,b,txt)in enumerate([('P06','G22','变更批准以后怎样证明生效'),('P23','G32','完工估算怎样帮助决策'),('P42','G39','成本和进度储备是否足够')]):
  y=691+j*19
  clink(a,target(a),left+15,y,10.2,font='SB');clink(b,target(b),left+63,y,10.2,font='SB')
  label(left+111,y,txt,10,slate)
def answer(o):
 cid=o['id'];p=o['proc'];grp=programs[o['n']]
 if grp[0]==o:newpage(o['ans'],o['book']+'　'+cid+' 开始',0,'分步解析',o['book'])
 else:newpage(o['ans'],'',0,'分步解析',o['book'])
 label(left,68,cid,17.7,blue,'SB')
 label(left+56,64,o['title'],17.7,ink,'B',limit=width-145)
 clink('重做   P. '+at(o['sheet']),o['sheet'],edge,70,10.1,'right',85)
 tag(o['sec'],left,99,51)
 label(left+64,104,o['name'],11.5,deep,'B',limit=211)
 textlink('教材表 '+o['tg']+'   ·   第 '+str(o['pg'])+' 页',o['bookPath'],edge,104,10.2,'right')
 rule(left,132,edge)
 cols=['对照依据','分析与行动','结果与记录'] if p else['查证据','下判断','验证与改进']
 steps=cols+(['输入','工具与技术','输出'] if p else['调取材料','对照与推演','验证与假设'])
 # Row 1 includes a per-case revision prompt. Separate the hidden links and label columns.
 def layout(size):
  gap=round(size*1.52,2)
  data=[]
  for j,s in enumerate(o['points']+o['lessons']):
   sz=size if j<3 else size-.3
   h=max(len(lines(clean(s),width-95,sz))*gap,34 if j>=3 else 43)
   data.append((clean(s),sz,h))
  err=20+len(lines('易错点　'+o['error'],width-31,size-.25))*gap
  return data,err,gap,sum(u[2]for u in data)+err
 for step in range(10):
  size=11.4-.14*step
  data,eh,gap,h=layout(size)
  extra=(537-45-h)/6
  if extra>=6:break
 assert extra>5 and size>=10,(cid,size,extra)
 y=146
 for j,(txt,sz,vh) in enumerate(data):
  if j==3:
   y+=2
   rect(left,y,width,eh,mist,r=4)
   para('易错点　'+o['error'],left+15,y+10,width-31,size-.25,gap,deep)
   y+=eh+13
   label(left,y,'教材过程精讲'if p else'效果检查精讲',11.8,ink,'B')
   y+=30
  if j<3:
   rect(left,y+1,9,9,None,muted,r=1.5,lw=.65)
   label(left+16,y,steps[j],10.3,slate,'B')
   z=lines(o['keys'][j],84,9.6,'B')
   assert len(z)<=2
   for i,x in enumerate(z):label(left,y+17+12.6*i,x,9.6,deep,'B')
  else:
   s=o['sources'][j-3];textlink(steps[j],quick(s),left,y,10.7,font='B')
   textlink(s['code']+'   /   P. '+str(s['page']),watch(s),left,y+18,8.9,color=muted,font='S')
  end=para(txt,left+95,y,width-95,sz,gap,ink if j<3 else slate)
  assert end-y<vh+.05
  if j in [0,1,3,4]:rule(left,y+vh+extra*.34,edge)
  y+=vh+extra
 if recording:layouts.append([page,cid,'a',round(extra,1)])
 assert 682<y<685,(cid,y)
 rule(left,690,edge)
 label(left,705,'换个角度',10.5,slate,'B')
 for j,id0 in enumerate(o['links']):
  g=topics[id0]
  clink(id0+'   '+g['name'],g['ans'],left+79+j*206,705,10.1,w=195,font='CN')
 matrix(plink(o['video']),edge-55,727,54)
 textlink('案例短片   '+o['stamp'],o['video'],left,741,10.7,font='B')
 label(left+121,741,'图解   '+o['anim']+'       作答   '+o['review'],10.2,slate)
 textlink('在线作答',o['path'],edge-137,742,10.2,font='B')
 label(left,763,'点击左栏蓝字查看讲义，点击节号进入教材课。表格页码按纸质第 4 版标注。',9.2,muted)
def make():
 intro()
 for key,g in sheets.items():question(key,g)
 answerIndex()
 for o in topics.values():answer(o)
if __name__=='__main__':compileBook(name,make)
