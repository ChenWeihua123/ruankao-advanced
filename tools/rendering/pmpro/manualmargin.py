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
 textlink('进入私有学习站  ↗',route,left+67,759,10.5,font='B')
 label(left+67,781,'二维码和蓝色站内链接需登录站点所有者账号。纸质讲义可独立使用。',9.5,slate)
 label(edge,795,f'{total} 页',10,muted,'CN','right')
def titleOf(n):
 return (f'第 {n} 章' if n<=24 else f'第 {n} 项')+'　'+classes[n]
def compileBook(name,fn):
 global page,pages,where,recording,checks,overflows,c,k,volume,total,backName,backPath,bookname,layouts
 k='pm';volume='第 4 版教材    /    2023 版考试大纲'
 bookname='信息系统项目管理师　·　逐页精读'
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


name='信息系统项目管理师-逐页精读'
base='major/pages'
bycode={u['code']:u for u in us}
book=jsread('margin.js')
records={}
slots=collections.Counter()
def id1(n,answer=False,j=0):return ('A' if answer else 'Q')+n2(n)+'-'+str(j+1)
def clink(t,uid,x,y,sz=10,align='left',w=None,color=blue,font='CN'):
 textlink(t,'!!'+uid,x,y,sz,align,w,color,font)
def unitsForHint(ans):
 marks=re.findall('【([^【】]+)】',ans)
 return sum(len(s)for s in marks)
def blank(ans):
 def line(m):
  return '＿'*max(3,int(math.ceil(measure(m.group(1),1.25))))
 return re.sub('【([^【】]+)】',line,ans)
for i,(pg,unit,title,q,a,r) in enumerate(book):
 u=bycode[unit];n=u['chapter']
 slots[pg]+=1
 t=slots[pg]
 o={'i':i,'pg':pg,'unit':unit,'title':title,'q':q,'ans':a,'reason':r,'slot':t,
   'blank':blank(a),'keys':a.count('【'),'n':n,'label':str(pg)+(chr(64+t) if t>1 else ''),
   'url':'major/page/'+str(pg)+('/'+str(t) if t>1 else ''),
   'study':f'major/page/{pg}/{t}/c{n}',
   'course':watch(u),'time':clock(u['start']),'read':quick(u),'play':watch(u)+f'/g{pg}_{t}'}
 records.setdefault(n,[]).append(o)
for n,items in records.items():
 for o in items:
  if slots[o['pg']]>1 and o['slot']==1:o['label']+='A'
assert len(records)==24 and len(book)==788
sumKeys=lambda ls:sum(o['keys']for o in ls)
def sizesQ(o):
 return 26+len(lines(o['q'],width-48,11.6,'B'))*18+7+len(lines(o['blank'],width-48,11.3))*22+25+15
def sizesA(o):
 return 26+len(lines(o['q'],width-48,10.3))*15.8+4+len(lines(o['ans'],width-48,11,'B'))*17.5+4+len(lines(o['reason'],width-48,10.2))*16+14
startY=128
avail=758-startY
def solve(rows):
 count=len(rows)
 @lru_cache(None)
 def best(start):
  if start==count:return (0,[])
  opts=[]
  for steps in [4,3,2,1]:
   end=start+steps
   if end>count:continue
   block=rows[start:end]
   a=sum(sizesA(o)for o in block);q=sum(sizesQ(o)for o in block)
   if max(a,q)>avail:continue
   total,rest=best(end)
   cost=77000+.25*((avail-a)**2+(avail-q)**2)+(150000 if steps<3 else 0)
   if end<count and rows[end]['pg']==rows[end-1]['pg']:cost+=65000
   opts.append((cost+total,[block]+rest))
  assert opts,rows[start]['title']
  return min(opts,key=lambda item:item[0])
 return best(0)[1]
sizes={n:solve(a)for n,a in records.items()}
print('spreads',sum(len(k)for k in sizes.values()),collections.Counter(len(a)for v in sizes.values()for a in v))
for n,group in sizes.items():
 for j,rows in enumerate(group):
  for o in rows:
   o['qbid']=id1(n,False,j)
   o['abid']=id1(n,True,j)
def bookIntro():
 cover('逐页精读','先独立回忆，再填关键词。说出为什么，才能应对问题里的新条件。',[('24','教材章节'),('730','印刷页码'),('788','原创练习'),('2,028','关键词空位')],
 [('全书导航','按教材页码选章。点击目录里的数字，在默写纸与解析之间切换。','toc'),
  ('复习记录','记下容易漏看的限定条件，安排下一次独立作答。','log'),
  ('逐页默写','先遮住填空提示，尝试回答问题。再补全句子，把判断依据写在横线上。',id1(1)),
  ('参考答案与辨析','对照关键词并用自己的话解释理由。扫码可回到逐页精读，也可定位视频。','answers')],base)
 newpage('toc','全书导航',0,'逐页精读','分章索引')
 cap('按教材页码选题',65,'点击章名或默写页码打开练习，点击解析页码对照答案。“在线”列可打开该章的互动练习。','共 788 题')
 cols=[left+9,left+48,edge-220,edge-174,edge-132,edge-89,edge-46,edge-6]
 rect(left,120,width,24,mist,r=4)
 for j,t in enumerate(['章节','专题','教材页','题数','空位','默写','解析','在线']):
  label(cols[j],127,t,9.4,deep,'B','left' if j<2 else 'right')
 for n,rr in records.items():
  y=144+(n-1)*23.5
  label(cols[0],y+6,n2(n),10.5,slate,'SB')
  clink(classes[n],id1(n),cols[1],y+5.5,10.3,'left',172,ink)
  pp=f"{rr[0]['pg']}–{rr[-1]['pg']}"
  textlink(pp,rr[0]['url'],cols[2],y+6,10,'right',51,font='S',color=slate)
  label(cols[3],y+6,len(rr),10.1,slate,'S','right')
  label(cols[4],y+6,sumKeys(rr),10.1,slate,'S','right')
  for yes,j in [(False,5),(True,6)]:
   bid=id1(n,yes)
   clink(at(bid),bid,cols[j],y+6,10.25,'right',34,blue,'SB')
  textlink('练习 ↗',base+'/'+str(n),cols[7],y+6,9.3,'right',36,blue)
  rule(left,y+23.5,edge)
 clink('复习记录','log',left,722,10.3,font='B')
 clink('自评方法','answers',left+112,722,10.3,font='B')
 textlink('按错题选印  ↗',base+'/paper/miss',edge,722,10.2,'right')
 para('教材为清华大学出版社《信息系统项目管理师教程》第 4 版。题号对应印刷页码，多题共页时用 A、B 等区分。配套电子教材的阅读器页码为印刷页码加 15。问题与解析均为原创，供复习使用。',left,746,width,9.7,15.6,muted)

def bookLog():
 newpage('log','复习记录',0,'答题记录','可复印')
 cap('让第二次作答更有把握',65,'只写一个会改变结论的条件。下次遮住解析，先说出判断理由，再翻页复核。')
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
 label(left,758,'站内标为“待巩固”后，这道题会进入错题本。重做并自评通过后，会保留订正记录。',9.5,slate,limit=width-92)
 textlink('去错题本  ↗','mistakes',edge,758,9.6,'right')

def tips():
 newpage('answers','自评与复习',0,'逐页精读','自评方法')
 cap('填对关键词以后，再问自己一次',65,'先用自己的话回答，再用下面的问题核对。能讲清条件和理由，才把这一项划入“通过”。')
 groups=[
 ('我分清题目要我做什么了吗？','“依据是什么”要写证据或规则。“交什么”要写成果或文件。“谁能签字”要看授权。比如用户要求改接口，记录请求、分析影响和批准变更需要分开说。'),
 ('相似名词，哪一个决定结论？','把两个相近概念放到同一个项目里。测试记录证明接口符合规格，验收文件则要体现客户是否接受。只写“质量过关”容易漏掉后一步。'),
 ('公式的分子分母各表示什么？','假设计划价值 100 万元，挣值 80 万元，实际成本 90 万元。进度绩效指数为 0.8，成本绩效指数约为 0.89。分别对照计划和支出，说明进度落后、成本超支。'),
 ('结论能随条件改变吗？','若两条关键路径同时制约工期，压缩其中一条的独有活动，另一条仍可能决定完工日。改变一项条件再推一遍，才知道结论的边界。'),
 ('这条知识怎样写入我的案例？','把“应加强沟通”写具体。举例说，联调前由接口人组织两家供应商核对字段字典、更新联调问题单，并在次日例会上确认遗留问题。真实作答应依材料取舍。')]
 for j,(a,b) in enumerate(groups):
  y=128+90*j
  tag(n2(j+1),left,y,31)
  label(left+46,y+2,a,12.4,ink,'B')
  v=para(b,left+46,y+27,width-47,10.8,17.3,slate)
  assert v<=y+80,(v,y,a)
  if j<4:rule(left+46,y+81,edge)
 rect(left,592,width,136,mist,r=7)
 label(left+15,608,'安排回看',11.7,deep,'B')
 label(left+15,633,'仍有遗漏，明天重做。独立答对时，逐步延长两次复习之间的间隔。',10.5,slate)
 for j,d in enumerate([3,7,14,30,60]):
  x=left+44+j*106
  if j:rule(x-43,667,x-43,704)
  label(x,665,str(d)+' 天',13.4,deep,'B','center')
  label(x,690,f'第 {j+1} 次通过',9.6,muted,'CN','center')
 clink('打印复习记录','log',left,752,10.1,font='B')
 textlink('打开在线练习  ↗',base,edge,752,10.1,'right')
def pair(n,j,rows,answers=False):
 link=id1(n,not answers,j)
 title=titleOf(n);p0=rows[0]
 desc='教材 '+p0['label']+'–'+rows[-1]['label']+' 页'
 newpage(id1(n,answers,j),('解析　'if answers else '默写　')+title if not j else '',0,'参考答案与辨析' if answers else '逐页默写',desc)
 label(left,65,title,17.2,ink,'B',limit=width-193)
 clink(('返回默写' if answers else '核对解析')+'   '+at(link),link,edge-66,69,10.2,'right',91,font='B')
 matrix(plink(p0['study']),edge-55,54,54)
 if answers:
  label(left,95,'方括号标出关键词。点击题号定位本题，点击时间听微课。',9.6,muted,limit=width-155)
  textlink('在线复习  ↗',p0['study'],edge-66,95,9.7,'right')
 else:
  for j,t in enumerate(('日期','用时','填对')):
   x=left+110*j
   label(x,95,t,9.7,muted)
   rule(x+26,106,x+85)
  label(left+312,95,'/  '+str(sumKeys(rows))+' 处',9.7,muted)
  textlink('网页作答  ↗',p0['study'],edge-66,95,9.7,'right')
 rule(left,116,edge)
 xpos=left+47
 y=startY
 heights=[sizesA(o)if answers else sizesQ(o) for o in rows]
 extra=(avail-sum(heights))/len(rows)
 for ix,o in enumerate(rows):
  pp=o['pg'];h=heights[ix]+extra
  if ix:rule(left,y-7,edge)
  tag(o['label'],left,y,39,sz=9.5)
  href(o['url'],left,y,39,20)
  label(xpos,y+3.6,o['title'],11.1,deep,'B',limit=width-286)
  textlink('讲义 '+o['unit'],o['read'],edge-161,y+4.2,9.6,'right',68)
  textlink('PDF '+str(pp+15),o['url'],edge-108,y+4.3,9.5,'right',44,slate,font='S')
  textlink('板书 ↗',o['play'],edge-62,y+4.1,9.5,'right',40)
  textlink('▶ '+o['time'],o['course'],edge,y+4.1,9.6,'right',51)
  if answers:
   label(left+7,y+26.6,'问题',9.5,muted)
   oy=para(o['q'],xpos,y+26,width-48,10.3,15.8,slate)+4
   label(left+7,oy+.7,'作答',9.5,deep,'B')
   oy=para(o['ans'],xpos,oy,width-48,11,17.5,deep,'B')+4
   label(left+7,oy+.5,'辨析',9.5,muted)
   oy=para(o['reason'],xpos,oy,width-48,10.2,16,ink)
   if h-(oy-y)>42:
    label(left+7,oy+9,'重写',9.3,muted)
    pencil(xpos,oy+19,width-48,max(1,int((h-(oy-y)-10)/23)),23)
  else:
   label(left+7,y+28,'回忆',9.4,muted)
   oy=para(o['q'],xpos,y+26,width-48,11.6,18,ink,'B')+7
   label(left+7,oy+1.4,'填空',9.4,muted)
   oy=para(o['blank'],xpos,oy,width-48,11.3,22,slate)
   label(left+7,oy+12,'依据',9.5,muted)
   first=oy+22;end=y+h-22
   count=max(1,int((end-first+3)/21)+1)
   for a in range(count):rule(xpos,first+(end-first)*a/max(1,count-1),edge)
   oy=first if count==1 else end
  if recording:layouts.append([page,o['i'],'a' if answers else 'q',round(h-(oy-y),1)])
  assert oy<=y+h-9,(o['title'],h,oy-y)
  y+=h
 if answers:miniCheck(763)
 else:
  label(left,764,'需重看的页码',9.5,slate);rule(left+73,775,left+232)
  label(edge,764,'先口述，再填空。横线长度不代表字数。',9.3,muted,'CN','right')
def make():
 bookIntro();bookLog()
 for n,v in sizes.items():
  for j,rows in enumerate(v):pair(n,j,rows)
 tips()
 for n,v in sizes.items():
  for j,rows in enumerate(v):pair(n,j,rows,True)
if __name__=='__main__':compileBook(name,make)
