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
 bookname='信息系统项目管理师　·　过程拆解'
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


name='信息系统项目管理师-过程拆解'
base='major/process'
bundle=json.loads(Path('weave/books.json').read_text())
programs=bundle['programs'];procs={p['id']:p for p in programs};items={};pagesets={}
refs=bundle['refs'];terms=dict(bundle['terms'])
labels=['输入','工具与技术','输出']
def clink(t,uid,x,y,sz=10,align='left',w=None,color=blue,font='CN'):
 textlink(t,'!!'+uid,x,y,sz,align,w,color,font)
def clean(s):return s.replace('【','').replace('】','')
def akey(p):return 'a'+p['id']
def qkey(p):return 'q'+p['id']
def span(a,b):return str(a)if a==b else f'{a}–{b}'
def asid(j):return f'P{j:02d}'
def pname(p):return p['section']+'　'+p['name']
def purl(p):return base+'/'+p['id']
def vurl(p,stage='case'):return base+'/watch/'+p['id']+'/'+stage
def ask(p):return base+'/ask/'+p['id']
def pcaption(p):return p['area']+'管理  /  '+p['group']+'过程组'
def inline(s,x,y,sz,fg=ink,key=blue):
 for j,t in enumerate(re.split('[【】]',s)):
  if not t:continue
  x+=label(x,y,t,sz,key if j%2 else fg,'B'if j%2 else'CN')
 return x
for p in programs:
 key=p['id'];p['cols']=[[],[],[]]
 for l in p['lines']:
  code,idx,num=l['id'].split('.');k0=ke(l['id']);idx=int(idx)-1
  path=base+'/read/'+k0;seg=str(idx+1)+'-'+num
  r0=p['section']+'.'+str(idx+1)
  l.update(k=k0,idx=idx,proc=key,code=r0,num=int(num),focus=re.search('【(.+?)】',l['answer']).group(1),pg=span(l['p'],l['q']),
   short=('入','技','出')[idx]+num,title1=labels[idx]+' '+num,terms='、'.join(l['tags']),online=path,video=vurl(p,seg),word=base+'/word/'+k0,exercise=base+'/ask/'+k0,tm=clock(p['stamp'][seg]))
  items[k0]=l;p['cols'][idx].append(l)
def choice(j):return 'AB'[j]
def routes(t):return base+'/route/'+t['id']
def idxkey(j):return 'index'+str(j)
def pageRange(entries):return span(at(entries[0]),at(entries[-1]))
def badge(x,y,l,sz=8.5):
 tag(l['short'],x,y,31,mist,deep,sz)
def proute(p):return base+'/set/'+p['id']
def context(p):
 return f'{pcaption(p)}　·　表 {p["table"]}　第 {p["tablePage"]} 页　·　视频 {clock(round(p["sec"]))}'
def rowlayout(l,n,film):
 # No item is split between sheets.
 z,sl=11.15,17.5
 a=lines(l['answer'],width-48,z)
 b=lines(l['terms'],width-108,9.75)
 for seg in a:
  if seg.count('【')!=seg.count('】'):
   # Avoid a colour change in the middle of the focus term.
   cut=l['answer'].index('【')
   left_text=l['answer'][:cut]
   if len(a)==2 and measure(l['answer'][cut:],z,'CN')+7<width-49 and len(left_text)>17:
    a=[left_text,l['answer'][cut:]]
   break
 h=49+len(a)*sl+max(1,len(b))*15.4+15
 return dict(h=h,ans=a,tags=b,z=z,sl=sl)
def partition(rows):
 n=len(rows);dp=[(0,[])]
 for i in range(1,n+1):
  choices=[]
  for j in range(max(i-9,0),i):
   a=rows[j:i];h=sum(l['setup']['h']for l in a)
   if h>624:continue
   cost=1+(1-h/624)**2*.6+(.24 if len(a)==1 else 0)+(.06 if j and rows[j-1]['idx']==a[0]['idx'] else 0)
   choices.append((dp[j][0]+cost,[*dp[j][1],a]))
  assert choices,(i,h)
  dp.append(min(choices,key=lambda o:o[0]))
 return dp[-1][1]
for p in programs:
 for j,l in enumerate(p['lines']):l['setup']=rowlayout(l,j,p)
 groups=partition(p['lines'])
 p['spreads']=[]
 for j,g in enumerate(groups):
  bid='d'+str(p['num'])+'-'+str(j+1);p['spreads'].append(bid);pagesets[bid]=g
  for l in g:l['sheet']=bid
for i,(nm,code,groups)in enumerate(refs):
 assert terms[nm]==code
def ixvalues(g):
 vals=[]
 for tag0,ids in zip(['产出','输入','工具','更新','明细','修订','提及'],g):
  if ids:
   ps=list(dict.fromkeys(k[1:3]for k in ids))
   spans=[];start=last=ps[0]
   for item in ps[1:]:
    if int(item)==int(last)+1:last=item;continue
    spans.append(span(start,last));start=last=item
   spans.append(span(start,last))
   vals.append(tag0+' '+', '.join(spans))
 return '　'.join(vals)
def ixheight(g):return max(29,10+14.5*len(lines(ixvalues(g),width-175,9.45)))
ixs=[[]];used=0
from functools import lru_cache
@lru_cache(None)
def ixpart(k):
 if k==len(refs):return 0,[]
 h=0;ls=[]
 for j in range(k,len(refs)):
  h+=ixheight(refs[j][2])
  if h>554:break
  z,d=ixpart(j+1)
  ls.append((1+z+2*(1-h/554)**2,[refs[k:j+1]]+d))
 return min(ls,key=lambda p:p[0])
ixs=ixpart(0)[1]
ixmap={nm:idxkey(j+1)for j,g in enumerate(ixs)for nm,code,_ in g}
def front():
 cover('过程拆解','从流动图书馆的 49 个判断，走进十大管理与五大过程组。',[('49','过程情境'),('667','一级条目'),('12','交接路线'),('20','易混对照')],[
  ('先根据线索写出条目','情境题先圈出选择，再遮住解析，按输入、工具与技术、输出逐条默写。','qP01'),
  ('把情境、理由和证据放在一起','每个过程都有一张案例卡。接下来的分栏详解逐条标出教材页码与视频时间。','aP01'),
  ('顺着文件复习','核实成果、正式验收、项目收尾，沿着 56 处交接核对上游和下游。','r1'),
  ('对照两个过程，再反查出处','先回答 20 组易混问题，再按文件、方法或成果名找出相关过程。','pair1')
 ],base)
 for i,part in enumerate([programs[:25],programs[25:]]):
  bid='toc'if not i else'toc2'
  newpage(bid,'课程目录 · '+str(i+1),0,'课程目录',str(i+1)+' / 2')
  cap('过程目录',65,'点击过程名称看案例，点页码看题纸和详解。点击时长可在站内打开相应课程。',part[0]['id']+' – '+part[-1]['id'])
  x0=left+6;xs=[x0,x0+31,x0+203,x0+249,x0+318,x0+358,x0+401,x0+462]
  rect(left,128,width,25,mist,r=4)
  for j,t in enumerate(['编号','小节及过程','组别','入 / 技 / 出','题纸','案例','详解','时长']):
   label(xs[j],136,t,9.3,deep,'B','center' if j>=3 else 'left')
  for j,p in enumerate(part):
   y=155+22.65*j
   label(x0,y+5.6,p['id'],9.7,muted,'SB')
   clink(pname(p),akey(p),xs[1],y+5.4,10.2,w=165,color=ink)
   label(xs[2],y+5.5,p['group'],9.6,slate)
   label(xs[3],y+5.5,' / '.join(str(len(r))for r in p['cols']),9.65,slate,'S','center')
   for l0,slot in enumerate([qkey(p),akey(p),p['spreads'][0]]):
    clink(at(slot) if l0<2 else pageRange(p['spreads']),slot,xs[l0+4],y+5.4,9.7,'center',w=46,font='SB')
   textlink(clock(round(p['sec'])),vurl(p),xs[7],y+5,9.6,'center',font='SB')
   rule(left,y+21.6,edge)
  for j,(t,b) in enumerate([('目录上页','toc'),('目录下页','toc2'),('复习记录','log'),('交接路线','r1'),('过程对照','pair1'),('条目索引','index1')]):
   clink(t,b,left+j*87,742,10.1,font='B')
  label(left,764,'“入、技、出”指总表三栏的一级条目数。同一条目在不同过程中分别计数。',9.35,slate)
 newpage('log','学习方法与复习记录',0,'先读这里','第 8–17 章')
 cap('先说判断，再找证据',64,'举例时写清依据、过程和结果。只背名称容易混淆“核实”“接收”和“移交”。','复习记录')
 rect(left,136,width,153,mist,r=7)
 y=151
 for a,b in [('做题','先遮住解析。读题纸上的情境作出选择，按三栏将线索还原为总表条目。'),
  ('核对','翻到案例页，逐条找决定性证据。详解中【】标出可遮盖默写的关键字或数值。'),
  ('迁移','用交接路线反查从哪里来、交给谁，再抽一道相近过程的题，换条件重新说明。'),
  ('订正','错题次日再练。通过后可间隔 3、7、14、30、60 天复习，网页会分题型记录。')]:
  label(left+15,y,a,11,deep,'B')
  label(left+65,y,b,10.5,ink,limit=width-78);y+=33
 label(left,309,'按知识领域记录',13,ink,'B')
 label(edge,312,'填入通过数或复习日期',9.7,slate,'CN','right')
 rect(left,339,width,25,pale,r=3)
 xs=[left+7,left+116,left+190,left+243,left+297,left+353,left+426]
 for x,t in zip(xs,['知识领域','过程编号','条目数','判断','识别','默写','下次复习']):
  label(x,346,t,9.7,slate,'B')
 for n in range(8,18):
  q=[p for p in programs if p['chapter']==n];y=369+(n-8)*25
  clink(classes[n],qkey(q[0]),xs[0],y,10.45,font='B')
  label(xs[1],y,span(q[0]['id'],q[-1]['id']),10,ink,'S')
  label(xs[2],y,sum(len(p['lines'])for p in q),10,ink,'S')
  rule(left,y+17,edge)
 label(left,637,'范围与用法',12,deep,'B')
 y=662
 for v in ['教材按《信息系统项目管理师教程》第 4 版标印刷页码，配套 PDF 的实际页码加 15。总表标题与正文举例分开列明。','流动图书馆是虚构的教学情境。各题中的日期、金额和阈值相互独立。参考作答与例子均为原创，不能作为官方评分依据。','49 节课共约 4 小时 26 分钟，含约 20 分钟普通话合成讲解及中文字幕，其余为动画、静音板书与练习。']:
  y=para(v,left,y,width,10.3,15.7,slate)+6
 assert y<786,y

def questions(p):
 code=p['id'];num=p['num']
 newpage(qkey(p),'线索题纸　'+pname(p),0,'线索题纸',code+'　'+pcaption(p))
 cap(pname(p),65,context(p),'先作答')
 label(left,128,p['decision'],11.35,ink,'B',limit=width)
 for j,s in enumerate(p['options']):
  y=153+j*20
  rect(left+2,y+1,9.5,9.5,None,slate,r=1)
  label(left+19,y,choice(j)+'   '+s,10.65,ink,limit=width-26)
 label(left,202,'判断理由',9.5,muted);rule(left+56,214,edge)
 ys=233;N=len(p['lines'])
 h=min(40.5,(486-3*24)/N)
 for col,a in enumerate(p['cols']):
  rect(left,ys,width,20.5,mist,r=3)
  label(left+7,ys+5.25,labels[col]+'　'+str(len(a))+' 项',9.8,deep,'B')
  label(edge-144,ys+5.25,'总表条目名称',9.55,deep,'B')
  ys+=24
  for l in a:
   label(left+6,ys+h*.49-5.5,str(l['num']),9.8,slate,'S')
   label(left+26,ys+h*.49-5.9,l['hint'],10.4,ink,limit=width-186)
   rule(edge-145,ys+h-5.3,edge-6,color='#9faec3')
   jump(l['sheet'],left+1,ys+1,width-155,h-1)
   if recording:layouts.append([page,l['k'],'q',round(h,1)])
   ys+=h
 if ys<670:
  label(left,ys+16,'选一条解释，写下它解决的问题和能留下的证据。',10,muted)
  pencil(left,ys+50,width,math.floor((711-ys-50)/24)+1)
 assert ys<725
 rule(left,727,edge)
 clink('核对选择　'+at(akey(p))+' 页',akey(p),left,742,10.4,font='B')
 clink('逐条详解　'+pageRange(p['spreads'])+' 页',p['spreads'][0],left+129,742,10.4,font='B')
 textlink('在线作答',ask(p),left+303,742,10.2,font='B')
 textlink('识别与默写',proute(p),edge,742,10.2,'right',font='B')
 label(left,767,'每条均按本题条件判断。点击线索可在本册跳到对应详解页。',9.4,slate)
def case(p):
 num=p['num'];code=p['id']
 newpage(akey(p),'案例解析　'+pname(p),0,'案例解析',code+'　'+pcaption(p))
 cap(pname(p),65,'流动图书馆　·　'+p['title'],clock(round(p['sec']))+' 课堂')
 matrix(plink(vurl(p)),edge-64,61,64)
 y=137
 y=para(p['decision'],left,y,width,12.1,18.7,ink,'B')+8
 tag('选 '+choice(p['idx']),left,y,39)
 label(left+53,y+4.4,p['yes'],11.5,blue,'B',limit=width-58)
 y=para(p['why'],left,y+31,width,11.4,18.2,ink)+12
 kind,caption,blocks=p['figure']
 label(left,y,caption,12.4,ink,'B',limit=width-95)
 textlink('动画推演',vurl(p,'view'),edge,y,10.3,'right')
 y+=25;bw=(width-9*(len(blocks)-1))/len(blocks)
 for j,(a,b,q)in enumerate(blocks):
  x=left+j*(bw+9)
  rect(x,y,bw,65,mist,r=5)
  label(x+bw*.5,y+12,a,10.1,slate,'CN','center',bw-12)
  label(x+bw*.5,y+32,b,12.4,deep,'B','center',bw-12)
  if kind=='scale':
   rect(x+7,y+54,bw-14,3.5,line,r=1.5)
   if q>0:rect(x+7,y+54,(bw-14)*q/max(v[2] for v in blocks),3.5,vivid,r=1.5)
 y+=90
 label(left,y,'三栏各抓一个关键点',12.4,ink,'B')
 textlink('课堂路线',vurl(p,'chain'),edge,y,10.3,'right')
 y+=24;bw=(width-20)/3
 for j,(i,point) in enumerate(p['anchors']):
  o=p['cols'][j][i-1];x=left+j*(bw+10)
  rect(x,y,bw,79,pale,line,5)
  if j<2:rule(x+bw,y+40,x+bw+10,color=slate)
  label(x+10,y+10,labels[j],9.5,slate)
  clink(o['title'],o['sheet'],x+10,y+31,11.25,w=bw-19,font='B')
  label(x+10,y+54,point,10.15,ink,limit=bw-17)
 y+=91
 label(left,y,'这只是一种可行的思路。完整清单从第 '+at(p['spreads'][0])+' 页开始，点击上方条目可定位。',9.5,slate)
 y+=31
 label(left,y,'讲师提示',12.35,ink,'B')
 y+=25
 for j,(txt,lab)in enumerate(zip(p['words'],['设问','判断','推演'])):
  textlink(lab,vurl(p,('case','answer','view')[j]),left,y,10.15,font='B')
  y=para(txt,left+43,y,width-43,10.55,16,ink)+6
 assert y<=693,(y,p['id'])
 if y<651:
  label(left,y+5,'试着复述　',10.1,slate,'B')
  label(left+66,y+5,'如果选择另一项，可能给项目造成什么影响？',10.1,slate)
  rule(left,y+35,edge)
 rule(left,699,edge)
 clink('回题纸　'+at(qkey(p))+' 页',qkey(p),left,712,10.2,font='B')
 clink('逐条详解　'+pageRange(p['spreads'])+' 页',p['spreads'][0],left+115,712,10.2,font='B')
 textlink('联训案例','major/evidence/'+code,left+285,712,10.2,font='B')
 textlink('数据流图','major/atlas/'+p['ref'],edge,712,10.2,'right',font='B')
 miniCheck(755)
def itemPage(p,bid,j):
 a=pagesets[bid];a0=a[0];a1=a[-1]
 newpage(bid,p['section']+'　'+a0['short']+' 至 '+a1['short'],1,'分栏详解',p['id']+'　'+pcaption(p))
 cap(pname(p),63,'第 '+span(a0['p'],a1['q'])+' 页　·　表 '+p['table']+'　·　【】为默写词。点击时间看动画，点击页码对照原书。',f'详解 {j+1} / '+str(len(p['spreads'])))
 used=sum(l['setup']['h']for l in a)
 gap=min(28,(618-used)/max(1,len(a)))
 y=126
 for i,l in enumerate(a):
  g=l['setup'];v=y+gap*.4
  badge(left,v,l,8.85)
  label(left+43,v+4,l['title'],11.6,ink,'B',limit=width-225)
  textlink(l['tm'],l['video'],edge-152,v+5,9.55,font='SB')
  textlink('默写',l['word'],edge-100,v+4,9.5,font='B')
  textlink('第 '+l['pg']+' 页','major/page/'+str(l['p']),edge,v+4,9.5,'right',w=70)
  textlink(l['hint'],l['exercise'],left+43,v+27,10.35,w=width-46,color=slate)
  v+=47
  for line0 in g['ans']:
   label(left+43,v,line0,g['z'],ink,'CN',limit=width-44,shrink=False)
   # Indicate the word to cover using a short blue underline.
   m=re.search(r'【([^】]+)】',line0)
   if m:
    x=left+43+measure(line0[:m.start()],g['z'])
    rule(x+.3,v+g['z']+2,x+measure(m[0],g['z'])-.3,color=vivid,lw=.9)
   v+=g['sl']
  v+=4
  textlink('正文要点',l['online'],left+43,v,9.5,font='B')
  for s in g['tags']or['结合上面的题意，说明这一项的用途。']:
   label(left+100,v,s,9.75,slate,limit=width-101,shrink=False);v+=15.4
  if recording:layouts.append([page,l['k'],'a',round(g['h'],3)])
  y+=g['h']+gap
  assert v<=y+1,(v,y,l['k'])
  if i<len(a)-1:rule(left,y-gap*.15,edge)
 assert y<=755,(y,page)
 if y<669:
  label(left,y+6,'复习笔记',10.2,slate,'B')
  pencil(left,y+45,width,1+int((715-y-45)/22),22)
 rule(left,747,edge)
 clink('本过程题纸',qkey(p),left,759,10.3,font='B')
 clink('案例讲解',akey(p),left+99,759,10.3,font='B')
 textlink('教材讲义', 'major/read/'+ke(a0['code']),left+184,759,10.3,font='B')
 textlink('过程总表','major/atlas/t'+p['table'],left+267,759,10.3,font='B')
 if j:clink('上页',p['spreads'][j-1],edge-74,759,10.3)
 if j+1<len(p['spreads']):clink('下页',p['spreads'][j+1],edge,759,10.3,'right')

def trace(t):
 code=t['id'];j=int(code[1:]);rows=t['items'];N=len(rows)
 newpage(code,'交接路线　'+t['name'],0,'文件交接','第 '+str(j)+' 条 / 共 12 条')
 cap(t['name'],65,t['lead'],'路线 '+n2(j))
 rect(left,131,width,72,mist,r=6)
 label(left+13,141,t['question'],11.3,deep,'B',limit=width-26)
 para(t['conclusion'],left+13,162,width-26,10.3,14.5,ink)
 label(left,219,'左侧是输出，右侧是使用它的输入。各行之间可以是先后、分支或回流关系。',9.8,slate)
 y=243;step=min(107,475/N)
 for i,(a,b,label0,why)in enumerate(rows):
  la,lb=items[a],items[b]
  rect(left,y+2,2.8,step-15,vivid,r=1)
  textlink(label0,base+'/term/'+terms[label0],left+13,y+1,11.3,font='B')
  textlink('两过程对照',base+'/compare/'+la['proc']+'/'+lb['proc'],edge,y+2,9.4,'right',font='CN')
  for jj,l in enumerate([la,lb]):
   p=procs[l['proc']];title=p['id']+'   '+p['name']+'  /  '+l['title1']
   x=left+13+jj*260
   clink(title,l['sheet'],x,y+23,10.05,w=233,color=ink,font='B')
  label(left+13,y+42,why,10.3,slate)
  if step>=90:
   label(left+13,y+65,'输出所在条目　'+la['title'],9.5,muted,limit=232)
   label(left+273,y+65,'输入所在条目　'+lb['title'],9.5,muted,limit=232)
  if i+1<N:rule(left,y+step-8,edge)
  y+=step
 if y<=655:
  label(left,y+7,'换一个项目，给出同类文件的具体内容。',10,muted)
  pencil(left,y+43,width,1+int((705-y-43)/22),22)
 rule(left,729,edge)
 textlink('站内逐项练习',routes(t),left,743,10.2,font='B')
 clink('查看总表条目索引','index1',left+117,743,10.2)
 if j>1:clink('上一条','r'+str(j-1),edge-115,743,10.2)
 if j<12:clink('下一条','r'+str(j+1),edge,743,10.2,'right')
 label(left,766,'点击过程名查看对应条目，点击蓝色文件名可在站内查看它在其他过程里的位置。',9.45,slate)
def compare(j,rows):
 newpage('pair'+str(j),'易混过程　'+str(j),0,'易混过程',str(j)+' / 5')
 cap('对照两个过程',65,'先回答问题，再找两个过程各自留下的证据。每个过程名都能跳转到对应的案例页。',f'第 {j*4-3}–{j*4} 组')
 for i,(a,b,q,ex)in enumerate(rows):
  p=procs[asid(a)];t=procs[asid(b)];y=137+147*i
  tag(n2((j-1)*4+i+1),left,y,33)
  label(left+44,y+2,q,11.3,ink,'B',limit=width-126)
  path=base+'/compare/'+p['id']+'/'+t['id']
  textlink('表格对照',path,edge,y+3,9.6,'right',font='B')
  end=para(ex,left+44,y+24,width-50,10.65,16.5,slate)
  assert end<y+65,(end-y,q)
  for k1,s in enumerate([p,t]):
   g=s['cols'][2];x=left+44+k1*237
   rect(x,y+66,225,57,pale,r=5)
   clink(pname(s),akey(s),x+9,y+74,10.45,w=205,font='B')
   a0=next((l['title']for l in g if l['title']not in ['项目文件（更新）','工作绩效信息','变更请求']),g[0]['title'])
   focus={3:'可交付成果',5:'工作绩效报告',6:'批准的变更请求',12:'验收的可交付成果',13:'工作绩效信息',18:'进度基准',19:'进度预测',25:'测试与评估文件',26:'核实的可交付成果',31:'变更请求',32:'工作绩效信息',34:'项目沟通记录',35:'工作绩效信息',40:'项目管理计划（更新）',41:'项目文件（更新）',42:'工作绩效信息',44:'协议',45:'采购关闭',48:'项目文件（更新）',49:'工作绩效信息'}
   a0=focus.get(s['num'],a0)
   o=next(l for l in g if l['title']==a0)
   clink('例　'+a0,o['sheet'],x+9,y+97,9.9,w=204,color=ink)
  if i<3:rule(left,y+133,edge)
 label(left,732,'浅色框各列一项输出，两个过程也可能更新同一类文件。追问究竟更新了什么。',9.8,slate)
 textlink('站内任选两个过程对照',base+'/compare',left,758,10.2,font='B')
 if j>1:clink('上一页','pair'+str(j-1),edge-115,758,10.2)
 if j<5:clink('下一页','pair'+str(j+1),edge,758,10.2,'right')
def indexPage(j,rows):
 newpage(idxkey(j),'条目索引　'+rows[0][0],0,'总表条目索引',str(j)+' / '+str(len(ixs)))
 cap('如何查到一项文件或方法',65,'按总表首次出现顺序排列。两位数是过程编号，例如 26 指 P26。点击术语可在站内反查。',f'{j} / {len(ixs)}')
 rect(left,124,width,54,mist,r=5)
 label(left+11,132,'产出、输入、工具、更新指总表一级条目。明细指输入中的具体计划、文件等。',9.9,deep)
 label(left+11,153,'修订指更新项内列出的内容。提及仅表示其他相关要点，不直接算作该过程的输出。',9.9,deep)
 y=196
 label(left+4,y,'一级条目',10.15,slate,'B');label(left+168,y,'过程编号',10.15,slate,'B')
 y+=21;gap=(535-sum(ixheight(r[2])for r in rows))/len(rows)
 for term,key,groups in rows:
  textlink(term,base+'/term/'+key,left+4,y+5,10,'left',w=158,font='B')
  h=ixheight(groups);a=min(gap,7)
  y2=para(ixvalues(groups),left+168,y+5,width-173,9.45,14.5,ink)
  y+=h+a
  assert y2<y+1.8,(term,y2,y)
  rule(left,y-3,edge)
 assert y<=755,(j,y)
 if j>1:clink('上一页',idxkey(j-1),left,763,9.7)
 clink('P01 至 P25','toc',left+110,763,9.7)
 clink('P26 至 P49','toc2',left+220,763,9.7)
 if j<len(ixs):clink('下一页',idxkey(j+1),edge,763,9.7,'right')

def make():
 front()
 for p in programs:questions(p)
 for p in programs:
  case(p)
  for i,k1 in enumerate(p['spreads']):itemPage(p,k1,i)
 for t in bundle['traces']:trace(t)
 for i,a in enumerate(chunks(bundle['pairs'],4)):compare(i+1,a)
 for i,g in enumerate(ixs):indexPage(i+1,g)
if __name__=='__main__':compileBook(name,make)
