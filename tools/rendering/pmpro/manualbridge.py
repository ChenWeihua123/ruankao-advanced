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
 bookname='信息系统项目管理师　·　考纲跟学'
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




name='信息系统项目管理师-考纲跟学'
base='major/bridge'
lessons=json.loads(Path('bridge/lessons.json').read_text())
clips=json.loads(Path('bridge/qa.json').read_text())
byId={g['anchor']:(p,g)for p in lessons for g in p['qs']}
uBy={u['code']:u for u in us}
graphs=json.loads(Path('bridge/graphs.json').read_text())
extra=json.loads(Path('bridge/reverse.json').read_text())
steps={s['key']:s for n in range(1,27) for s in json.loads(Path(f'bridge/mix/c{n}.json').read_text())['items'] if s['key'].startswith('T')}
assert len(steps)==542 and list(graphs)==list(extra)
assert list(exam)==[g['scope']for p,g in byId.values()]
def q(g):return 'q'+g['anchor']
def ans(g):return 'a'+g['anchor']
def chart(g):return 'z'+g['anchor']
def guide(p):return 'g'+p['id']
def time(g,solution=False):return clock(steps[g['anchor']+('a'if solution else '')]['t'][0]/12)
def title(p):return p['section']+'　'+p['name']
def course(p):return base+'/'+p['id']
def vid(p,key='intro'):return base+'/watch/'+p['id']+'/'+key
def exercise(g):return base+'/'+g['anchor']
def apply(g):return base+'/apply/'+g['anchor']
def checkunits(g):return [uBy[c]for c in exam[g['scope']]['units']]
def point(g):return g['scope']+'　'+g['topic']
def pg(g):return '教材 '+str(g['page'])+' 页' if g['page']else '大纲补充'
def rangeN(p):return len(p['qs'])
def listed(p,g,solution=False):return '!!'+(ans(g) if solution else q(g))
def sol(g):return ('成立'if g['ok']else '不成立')+'　·　记录 '+('AB'[g['place']])
def marks(x,y,n=1,w=10):
 for j in range(n):rect(x+j*(w+6),y,w,w,white,muted,r=1.5,lw=.5)
def rec(y,p):
 label(left,y,'收起讲义，口头回答',10,blue,'B')
 label(left,y+21,p['prompt'],11.5,ink,'B',limit=width)
 rule(left,y+66,edge)
 rule(left,y+94,edge)
 label(left,y+110,'核对要点',9.5,deep,'B')
 para(p['answer'],left+62,y+109,width-65,10.3,16,slate)
def titleRow(bid,p,stage,level=1,stop=None):
 newpage(bid,stage+' · '+title(p) if level==1 else '',level,title(p),stage+(('   /   '+stop) if stop else ''))
def front():
 cover('考纲跟学','一箱鲜桃进校园　·　按 271 个考点练判断、找证据、换条件',[
  ('26','堂情境课'),('271','组双项判断'),('271','道开放追问'),('45','道看图再算')],[
  ('从目录进课堂','每节先看交付情境，按大纲编号找课、教材页与视频时间。','toc'),
  ('答题册','判断一句话，再选一条最能支持自己判断的记录。换个条件，写出理由。','C01'),
  ('讲评册','对照两条记录的证明力，回到对应学习项，找出原来忽略的条件。','aT001'),
  ('看图再算','读懂原图，用一组新条件重算。答案另页，便于独立练习。','chart')],base)
 newpage('toc','目录与课次',running='一箱鲜桃进校园',sub='目录')
 cap('按大纲找课',64,'第 1 至 24 章对应教程，第 25、26 项按大纲补充。表内数字指本册页码，点击课名进入导读。','纸笔版')
 y=127
 rect(left,y,width,24,mist,r=3)
 for x,lab,a in [(9,'单元','left'),(46,'考纲主题','left'),(218,'本节故事','left'),(356,'考点','center'),(396,'导读','center'),(440,'答题','center'),(485,'讲评','center')]:
  label(left+x,y+7,lab,9.4,deep,'B',a)
 for j,p in enumerate(lessons):
  y=158+j*21.1
  if j and j in (5,7,17,18,24):rule(left,y-6,edge,color='#aabdd9',lw=.75)
  label(left+9,y,n2(j+1),10,deep,'SB')
  textlink(p['name'],'!!'+guide(p),left+46,y,10,w=164,color=ink,font='B')
  label(left+218,y,p['title'],9.7,slate,limit=128)
  label(left+356,y,str(rangeN(p)),10,slate,'S','center')
  for x,b in [(396,guide(p)),(440,p['id']),(485,ans(p['qs'][0]))]:
   textlink(at(b),'!!'+b,left+x,y,10,'center',w=30,font='SB')
 rule(left,y+18,edge)
 for j,(b,t)in enumerate([('chart','看图再算'),('chart-a','再算核对'),('log','复习记录'),('mine','错因复盘')]):
  textlink(t+'　'+at(b),'!!'+b,left+8+127*j,725,10,w=105,font='B')
 label(left,756,'本册为原创备考练习。项目情境虚构，各题条件独立。法规和标准按教材口径学习，实务另核现行文本。',9.6,slate,limit=width)

def guidepage(p):
 newpage(guide(p),title(p),0,running=title(p),sub='导读')
 aid=p['id']
 dur=clock(clips[p['num']-1]['secs'])
 cap(p['title'],65,'线索　'+p['frame'].replace('→',' → ')+'　　'+str(rangeN(p))+' 个考点　·　视频 '+dur,'')
 matrix(plink(vid(p)),edge-64,56,64)
 rule(left,128,edge)
 para(p['lead'],left,143,width,11,18)
 y=193
 rect(left,y,width,23,mist,r=3)
 cols=[(8,'大纲','left'),(64,'考点','left'),(278,'教程','center'),(332,'视频','center'),(392,'题号','center'),(441,'答题','center'),(485,'讲评','center')]
 for x,lab,al in cols:label(left+x,y+6,lab,9.2,deep,'B',al)
 yz=y+31
 for i,g in enumerate(p['qs']):
  y=yz+i*19.3
  if i%2:rect(left,y-4,width,18,pale,r=2)
  textlink(g['scope'],'major/syllabus/'+str(p['num']),left+8,y,9.8,w=50,color=deep,font='SB')
  textlink(g['topic'],quick(checkunits(g)[0]),left+64,y,9.8,w=183,color=ink)
  if g['page']:textlink(str(g['page']),'major/page/'+str(g['page']),left+278,y,9.8,'center',font='S')
  else:label(left+278,y,'补充',9.2,muted,'CN','center')
  textlink(time(g),vid(p,g['anchor']),left+332,y,9.8,'center',font='S')
  textlink(g['anchor'],exercise(g),left+392,y,9.8,'center',font='SB')
  for x,b in [(441,q(g)),(485,ans(g))]:textlink(at(b),'!!'+b,left+x,y,9.8,'center',font='SB')
 if rangeN(p)<=16:
  y=max(y+32,339)
  label(left,y,'记住这些条件，再翻去做题',10,deep,'B')
  label(edge,y,'只写关键词',9.2,slate,'CN','right')
  pencil(left,y+39,width,int((638-y-39)//23)+1,23)
 else:
  if y<611:rule(left,636,edge)
 rect(left,657,width,75,pale,r=6)
 label(left+13,669,'课后复述',9.4,blue,'B')
 textlink('核对提示　'+at('w'+aid),'!!w'+aid,edge-13,669,9.4,'right')
 label(left+13,693,p['prompt'],11.2,ink,'B',limit=width-26)
 rule(left+13,719,edge-13)
 label(left,752,'下一步　'+p['next'],9.5,slate,limit=width-105)
 textlink('开始答题　'+at(aid),'!!'+aid,edge,752,10,'right',font='B')


def headpair(p,gs,j,n,answer=False):
 key=p['id']
 title0=(('讲评' if answer else '答题')+'　'+title(p))if not j else ''
 newpage(('ak'if answer else 'qk')+key+'-'+str(j),title0,0,title(p),('讲评册' if answer else '答题册')+'　'+str(j+1)+' / '+str(n))
 if not j:bookmark(('ad' if answer else '')+key)
 label(left,62,p['title'],16,ink,'B')
 textlink('本节导读　'+at(guide(p)),'!!'+guide(p),edge,65,10,'right')
 label(left,89,'先核对判断和关键证据，再用自己的话说清条件变化。点击蓝色文字可查讲义和视频。' if answer else '圈出一句话是否成立，再选 A 或 B 中最有力的记录。换个条件后，写出新的结论和理由。',9.7,slate,limit=width)
 rule(left,109,edge)
def qahead(p,g,y,a=False):
 key=ans(g)if a else q(g)
 bookmark(key,g['anchor']+' '+(point(g)if a else g['name']),1)
 tag(g['anchor'],left,y,43,sz=10)
 label(left+53,y+3,point(g)if a else g['name'],11.9,ink,'B',limit=258)
 if a:textlink(pg(g),'major/page/'+str(g['page']) if g['page'] else 'major/syllabus/'+str(p['num']),edge-152,y+5,9.2,'center',w=73)
 else:textlink('在线练习',exercise(g),edge-143,y+5,9.2,'center')
 textlink(('讲解 ' if a else '题目 ')+time(g,a),vid(p,g['anchor']+('a' if a else '')),edge-61,y+5,9.2,'right',w=70)
 tgt=q(g)if a else ans(g)
 textlink(('原题 ' if a else '核对 ')+at(tgt),'!!'+tgt,edge,y+5,9.2,'right',w=56)
def subpara(x,y,title,s,sz=10.9,gap=17,style=ink,v=55):
 label(x,y+1,title,9.7,blue,'B',limit=v-6)
 return para(s,x+v,y,edge-x-v-4,sz,gap,style)
def capline(y,g,txt):
 tag('追问',left,y,43,pale,deep,9.4)
 return para(txt,left+54,y+4,width-57,10.7,16.8)
def triple_gaps(y,title,g,displ=0):
 slack=displ-y
 if slack<0:overflows.append([page,title,slack,g.get('anchor','')])
 layouts.append([page,g.get('anchor',''),title,round(slack,2)])
def question(p,g,y):
 end=y+307
 qahead(p,g,y)
 pos=para(g['setup'],left,y+32,width,11.1,17.7)
 rect(left,pos+6,width,30,pale,r=4)
 label(left+8,pos+14,'说法',10.5,deep,'B')
 label(left+54,pos+14,g['claim'],11.1,ink,'B',limit=width-65)
 pos+=46
 for j,item in enumerate([g['proof'],g['red']][::(-1 if g['place']else 1)]):
  label(left+12,pos,'AB'[j],11.3,deep,'SB')
  label(left+54,pos,item,10.7,ink,limit=width-55)
  pos+=19.5
 pos+=6
 for dx,st in [(0,'成立'),(55,'不成立'),(150,'记录 A'),(225,'记录 B')]:
  marks(left+dx,pos+1)
  label(left+dx+16,pos,st,10.2,slate)
 textlink('在线回答追问',apply(g),edge,pos,9.6,'right')
 if pos<y+178:
  label(left,pos+23,'据此判断',9.5,muted)
  rule(left+55,pos+34,edge)
  pos+=49
 else:pos+=27
 top=max(pos,y+203)
 nxt=capline(top,g,g['swap'][2])
 triple_gaps(nxt,'prompt',g,end-39)
 pencil(left,end-28,width,2,25)
def answer(p,g,y):
 end=y+310
 qahead(p,g,y,True)
 textlink(sol(g),exercise(g),left,y+33,11.5,color=deep,font='B')
 for dx,idx in [(146,1),(320,0)]:
  lab=('关键 ' if idx else '另项 ')+'AB'[g['place'] if idx else 1-g['place']]
  label(left+dx,y+34,lab,9.7,muted,'B')
  label(left+dx+46,y+33,g['swap'][idx],10.6,ink,'B',limit=123 if idx else width-367)
 pos=para(g['why'],left,y+56,width,11.2,18.2)
 pos=subpara(left,pos+7,'讲义提示',g['voice'],10.4,16.6,slate)
 pos+=7
 size=17.4
 checks=checkunits(g)
 for u in checks:
  textlink(u['code']+'　'+u['caption'],quick(u),left,pos,9.8,w=242)
  label(left+253,pos,u['key'],10,slate,limit=width-256)
  pos+=size
 pos=max(y+193,pos+7)
 h=32.5+16.5*len(lines(g['swap'][2],width-72,10.4))+16.5*len(lines(g['swap'][3],width-72,10.6))
 rect(left,pos,width,h-2,mist,r=5)
 textlink('追问',apply(g),left+12,pos+9,9.7,font='B')
 t=para(g['swap'][2],left+56,pos+8,width-72,10.4,16.5,deep,'CN')
 label(left+12,t+5,'参考',9.7,blue,'B')
 t=para(g['swap'][3],left+56,t+4,width-72,10.6,16.5)
 triple_gaps(pos+h,'answer',g,end-9)
 if g['anchor']in extra:textlink('看图再算　'+at(chart(g)),'!!'+chart(g),edge,end-4,9.1,'right')
def pairs(p,solved=False):
 rows=chunks(p['qs'],2)
 for i,gs in enumerate(rows):
  headpair(p,gs,i,len(rows),solved)
  for t,g in enumerate(gs):
   if t:rule(left,441,edge)
   (answer if solved else question)(p,g,121+329*t)
  if len(gs)==1:
   rule(left,441,edge)
   label(left,469,'合上讲义，回答这一问',13.6,ink,'B')
   label(left,507,p['prompt'],11.1,deep,'B',limit=width)
   if solved:
    h=para(p['answer'],left,536,width,11,18)
    label(left,610,'再写一句建议，明确由谁在何时拿什么记录复核。',10.3,blue)
    pencil(left,653,width,4,25)
   else:
    pencil(left,559,width,6,25)
    textlink('核对本节复述　'+at('w'+p['id']),'!!w'+p['id'],left,729,10,font='B')
   textlink('下一节' if p['num']<26 else '再算练习','!!'+(guide(lessons[p['num']])if p['num']<26 else 'chart'),edge,729,10,'right')
def orals():
 for j,grp in enumerate(chunks(lessons,7)):
  newpage('oral-'+str(j),'课后复述'if j==0 else '',0,'口头检查',str(j+1)+' / 4')
  cap('核对口头复述',65,'每节用一句话说清决策依据，再对照要点。各题前提按所在章节单独判断。')
  for i,p in enumerate(grp):
   y=135+92*i
   bookmark('w'+p['id'])
   rule(left,y-11,edge)
   textlink(p['id']+'　'+p['name'],'!!'+guide(p),left,y,10.4,font='B')
   textlink('回看本节',course(p),edge,y,9.6,'right')
   label(left,y+21,p['prompt'],10.9,ink,'B',limit=width)
   para(p['answer'],left,y+42,width,10.5,16.6,slate)


palette={'x':pale,'c':white,'d':slate,'b':blue,'i':ink,'l':line,'a':vivid,'u':muted,'m':mist,'y':'#adc6ee','r':white,'':None}
def diagram(g,top):
 op=graphs[g['anchor']]
 sc=.495
 X=lambda u:left+sc*u
 Y=lambda v:top+v*sc
 for v in op:
  t=v[0]
  if t=='r':
   _,x,y,w,h,f,l,r,b=v
   rect(X(x),Y(y),w*sc,h*sc,palette[f],palette[l],r*sc,b*sc)
  elif t=='t':
   _,x,y,s,z,f,a,b,w=v
   al={'middle':'center','start':'left','end':'right'}[a]
   label(X(x),Y(y-z*.486),s,z*sc,palette[f],'B'if b>=600 else 'CN',al,limit=w*sc if w else None)
  elif t=='l':
   _,ps,f,z,d,_=v
   if recording:continue
   c.saveState()
   if d:c.setDash(d*sc,d*sc)
   c.setLineJoin(1)
   for a,b in zip(ps,ps[1:]):rule(X(a[0]),Y(a[1]),X(b[0]),Y(b[1]),palette[f],z*sc)
   c.restoreState()
  elif t=='c':
   _,x,y,r,f,l,z=v
   if recording:continue
   c.setFillColor(col(palette[f]))
   if l:c.setStrokeColor(col(palette[l]));c.setLineWidth(z*sc)
   c.circle(X(x),H-Y(y),r*sc,fill=1,stroke=int(bool(l)))
  else:assert False,v
def maths():
 for j,grp in enumerate(chunks(list(extra),3)):
  newpage('chart-'+str(j),'看图再算'if j==0 else '',0,'看图再算',str(j+1)+' / 15')
  if not j:bookmark('chart')
  cap('读图，再改一个条件',64,'图示是原题数据，右侧末段才是新问题。除明确改变的条件外，其他设定与各自原题相同。','独立重算')
  for r,t in enumerate(grp):
   y=132+r*218
   p,g=byId[t]
   bookmark(chart(g),g['anchor']+'　'+g['name'],1)
   rule(left,y-11,edge)
   textlink(g['anchor']+'　'+g['name'],'!!'+q(g),left,y,11.5,font='B')
   textlink('原题　'+at(q(g)),'!!'+q(g),edge-165,y+1,9.6,'right')
   textlink('重算核对　'+at('j'+t),'!!j'+t,edge-68,y+1,9.6,'right')
   textlink('原讲解',vid(p,t+'a'),edge,y+1,9.6,'right')
   y+=25
   diagram(g,y)
   x=left+243
   z=para(g['setup'],x,y+1,edge-x,10.1,15.9,slate)
   z=para(extra[t][0],x,z+8,edge-x,10.9,17.1,ink,'B')
   triple_gaps(z,'chart',g,y+131)
   pencil(left,y+150,width,2,22)
 for j,grp in enumerate(chunks(list(extra),6)):
  newpage('calc-'+str(j),'看图再算 · 核对'if j==0 else '',0,'看图再算 · 核对',str(j+1)+' / 8')
  if not j:bookmark('chart-a')
  cap('核对条件和推导',64,'按新问题重算。优先检查时点、单位、分母、合同条件与可行性，再看最后一个数值。')
  for i,t in enumerate(grp):
   p,g=byId[t];y=135+i*108
   bookmark('j'+t)
   rule(left,y-12,edge)
   textlink(g['anchor']+'　'+g['name'],'!!'+chart(g),left,y,11,font='B')
   textlink('图题　'+at(chart(g)),'!!'+chart(g),edge-87,y,9.5,'right')
   textlink('原讲评　'+at(ans(g)),'!!'+ans(g),edge,y,9.5,'right')
   pos=para(extra[t][0],left,y+22,width,10.4,15.6,slate)
   pos=para(extra[t][1],left,pos+4,width,11.1,17.4)
   triple_gaps(pos,'math',g,y+98)
def logbook():
 newpage('log','复习记录',running='复习记录')
 cap('每次分开记三笔',65,'判断、证据分别计正确题数，追问由自己按参考理由核对。只看过答案的题请留空。','共 271 组')
 rect(left,124,width,26,mist,r=4)
 heads=[(7,'单元与考点数'),(200,'判断对'),(254,'证据对'),(308,'两项对'),(362,'追问过'),(417,'复习日'),(479,'再做日')]
 for x,s in heads:label(left+x,132,s,9.2,deep,'B','center'if x>7 else 'left')
 for j,p in enumerate(lessons):
  y=160+22.2*j
  textlink(n2(p['num'])+'　'+p['name'],'!!'+p['id'],left+7,y,9.9,w=141)
  label(left+162,y,rangeN(p),9.8,muted,'S','right')
  rule(left,y+16,edge)
 for x in [173,227,281,335,389,448]:
  rule(left+x,151,left+x,731)
 textlink('查看站内记录',base+'/report',left,754,10,font='B')
 label(edge,754,'电子记录存放在当前浏览器，纸质记录可另行保存。',9.6,slate,'CN','right')
 newpage('mine','错因复盘',running='复习记录',sub='错因复盘')
 cap('错在哪一步',65,'每格只改一处。圈出原题里被忽略的词，写下可核对的依据，过两天遮住讲评重做。','可复印')
 for j in range(5):
  y=137+j*130
  rule(left,y-9,edge)
  label(left,y+3,'题号',10.2,deep,'B')
  rule(left+32,y+16,left+98)
  for h,(x,s)in enumerate([(115,'判断'),(180,'证据'),(245,'追问'),(310,'再算')]):
   marks(left+x,y+3)
   label(left+x+17,y+3,s,9.9,slate)
  label(edge-125,y+3,'复查日',10,slate)
  rule(edge-80,y+16,edge)
  for z,s in enumerate(['漏读了什么','如何核实','再答一次']):
   label(left,y+35+z*27,s,9.8,blue)
   rule(left+72,y+47+z*27,edge)
def body():
 front()
 for p in lessons:guidepage(p)
 for p in lessons:pairs(p)
 for p in lessons:pairs(p,True)
 orals();maths();logbook()
if __name__=='__main__':compileBook(name,body)
