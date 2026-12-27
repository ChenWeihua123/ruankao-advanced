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
root=Path('/workspace/scratch/print')
work=Path('/workspace/ruankao-advanced')
out=Path('/workspace/sites/ke-du/dist/print')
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
def start(sub='',bookmark=None,web='',title=None):
 global page,pagecontent
 page+=1;pagecontent=[key,sub]
 if recording:refs[page]=list(pagecontent)
 if not recording:
  c.bookmarkPage('p'+str(page))
  if page==toc[key]['page']:
   c.bookmarkPage(key);c.addOutlineEntry(group,key,level=0,closed=True)
  if bookmark:
   c.bookmarkPage(bookmark)
   if title:c.addOutlineEntry(title,bookmark,level=1,closed=False)
 if page==1:return
 art('brand',left,25,17)
 label(left+23,27,'知序',10,ink,'B');rule(left+52,26,left+52,38)
 label(left+62,28,info['name'],8.8,slate)
 label(edge,28,group+('   /   '+sub if sub else ''),8.8,slate,'CN','right',245)
 rule(left,50,edge)
 if not recording:
  if web:
   href(web,left,792,190,31)
   label(left,802,'在线练习  ↗',8.8,blue,'B')
  else:
   label(left,802,'知序  /  软考高级研习室',8.8,muted)
  rule(left,790,edge)
  label(W/2,802,'返回目录',8.7,blue,'CN','center')
  jump('toc',W/2-32,793,64,27)
  label(edge,802,f'{page:03}  /  {total:03}',9.6,slate,'SB','right')
def finish(y=0):
 if y>finalY+.5:overflows.append((page,round(y-finalY,2),group,pagecontent[1]))
 if not recording:c.showPage()
def heading(tag,title,desc='',links=None):
 y=69
 label(left,y,tag,9.7,blue,'B')
 if links:
  txt,path=links
  label(edge,y+1,txt,9,blue,'CN','right',150);href(path,edge-150,y-3,150,18)
 label(left,90,title,21,ink,'B',limit=width)
 y=127
 if desc:y=para(desc,left,y,width,10.25,16.9,muted)+9
 return y
def band(title,y,note=None):
 rect(left,y+1,2.8,12,blue);label(left+11,y-1,title,12.1,ink,'B',limit=width-115)
 if note:label(edge,y+1,note,8.9,muted,'CN','right',195)
 return y+23
def box(s,y,title='',w=width,x=left,sz=10.4,lead=17.6,bg=mist):
 h=len(lines(s,w-28,sz))*lead+19+(22 if title else 0)
 rect(x,y,w,h,bg,r=5)
 yy=y+12
 if title:
  label(x+14,yy,title,10.5,deep,'B',limit=w-27);yy+=22
 para(s,x+14,yy,w-28,sz,lead,ink)
 return y+h
def table(rows,y,ws=None,sz=9.6,lead=14.8,padx=9,pady=6,header=True,first=False,x=left,w=width):
 n=len(rows[0]);arr=ws or [1/n]*n
 assert abs(sum(arr)-1)<.001
 for i,row in enumerate(rows):
  assert len(row)==n,(group,row)
  def font(j):return 'B' if header and i==0 or first and j==0 else 'CN'
  cells=[lines(v,w*arr[j]-2*padx,sz,font(j)) for j,v in enumerate(row)]
  h=max(map(len,cells))*lead+2*pady-1
  rect(x,y,w,h,mist if i==0 and header else pale if i%2==0 else white)
  xx=x
  for j,cell in enumerate(cells):
   if j:rule(xx,y,xx,y+h,line,.35)
   for nn,s in enumerate(cell):
    label(xx+padx,y+(h-len(cell)*lead)*.5+1.5+nn*lead,s,sz,deep if header and i==0 else ink,font(j),limit=arr[j]*w-2*padx+.05,shrink=False)
   xx+=arr[j]*w
  rule(x,y+h,x+w);y+=h
 return y
def guide(s,y):return para(s,left,y,width,9.6,15.6,muted)
def dots(s,y,n):
 rect(left,y+1,18,17,mist,r=3);label(left+9,y+4,n,9,blue,'SB','center')
 return para(s,left+27,y,width-27,10.5,17.6)+9
def writeZone(y,h=80,rows=None,x=left,w=width):
 n=rows or int(h/25)
 if n<1:return y
 for i in range(n):rule(x,y+h*(i+1)/n,x+w,color=line,lw=.55)
 return y+h
def bullet(x,y,text,sz=10.3,w=width-16):
 rect(x,y+3.5,6.5,6.5,None,muted,1)
 return para(text,x+16,y,w,sz,17.5)+4
def load(n):return json.loads((root/(n+'.json')).read_text())
def cover():
 newgroup('cover','封面');start()
 rect(0,0,W,262,white)
 art('brand',left,46,28);label(left+37,51,'知序',15,ink,'B')
 label(edge,54,'软考高级研习室   /   个人学习版',9.6,slate,'CN','right')
 rule(left,94,edge)
 label(left,125,info['name'],31,ink,'B')
 label(left,179,'核心讲义与实战练习册',19.5,deep,'B')
 label(left,227,shortstr,11.4,slate)
 art(k,19,255,W-38,365)
 rule(left,631,edge)
 for j,(num,name) in enumerate([(len(a['lectures']),'章节与专题讲义'),(12,'多问案例'),(len(a['calc']),'计算题型'),(75,'综合自测题')]):
  x=left+width*j/4
  if j:rule(x-14,652,x-14,693)
  label(x,650,num,21,blue,'SB');label(x,682,name,9.6,muted)
 rule(left,716,edge)
 label(left,739,f"配套《{info['book']}》第 {info['edition']} 版",10.1,ink,'B')
 label(left,763,'原创备考资料   ·   含 30 天计划、审题练习与分步答案',9.9,slate)
 label(left,786,'点这里查看目录。扫描右侧二维码进入个人网课。',9.2,muted)
 qr(site+k,edge-79,727,77);href('',edge-79,727,77,77)
 if not recording:jump('toc',left,767,312,32)
 finish()
def contents():
 newgroup('toc','目录');start('分章打印')
 y=heading('阅读指引','本册怎么用','先按学习日选题，遇到卡点再查前面的讲义。书末附答案。点击页脚「返回目录」可回到本页。')
 y+=4
 if not recording:
  vals=list(toc.items())[2:];dh=min(42.5,487/len(vals))
  for j,(ref,title) in enumerate(vals):
   end=(vals[j+1][1]['page']-1 if j<len(vals)-1 else total)
   label(left+3,y+7,n2(j+1),10,blue,'SB')
   label(left+31,y+5,title['title'],11.2,ink,'B',limit=135)
   label(left+177,y+7,title['desc'],9.3,slate,limit=239)
   pages=f"{title['page']}–{end}" if end>title['page'] else str(end)
   label(edge-3,y+7,pages,10.3,blue,'SB','right')
   rule(left,y+dh-7,edge)
   jump(ref,left,y-3,width,dh-3)
   y+=dh
 rect(left,671,width,98,pale,r=5)
 label(left+15,685,'版本与边界',10.2,deep,'B')
 s=info['note']+' 本册为个人学习整理，案例和计算均为原创练习，历年题意转述附来源。所有项目情境与指标均供推演。考试时间、题量与作答要求请核对当期官方通知。'
 para(s,left+15,706,width-30,9.35,14.5,slate)
 finish()
def planner():
 newgroup('plan','30 天学习计划','每日讲义、主任务、计算与复习目标')
 for i,groupdays in enumerate(chunks(a['route'],10)):
  start(f'第 {i*10+1}–{i*10+10} 天',web='plan/'+str(i*10+1))
  y=heading('学习进度   /   '+n2(i+1),['打好基础，开始独立作答','检查关键步骤和判断依据','跨章节应用与整卷复盘'][i],'按顺序自选学习日。每次先做 5 张默写卡，再完成本页列出的题目。点击任一行，打开该天的讲义和训练。')
  for d in groupdays:
   x=left+36
   label(left,y+4,n2(d['day']),14.2,blue,'SB')
   rect(left+3,y+28,9,9,None,muted,1)
   label(x,y+1,d['name'],11.1,ink,'B',limit=214)
   label(edge,y+3,'计算   /   '+d['calc'],9.1,blue,'CN','right',228)
   label(x,y+20,'阅读   '+ ' · '.join(d['study'])+'     /     '+d['practice'],9.35,slate,limit=width-36)
   label(x,y+36,d['goal'],9.05,muted,limit=width-36)
   href('plan/'+str(d['day']),left,y,width,54)
   rule(left,y+53,edge);y+=60
  finish(y)
def framework():
 newgroup('frame','全书框架','五个阶段与三科复习范围')
 start('先看全局',web='courses')
 y=heading('教材与大纲',info['short']+'的知识主线',a['guide']['purpose'])
 for i,(n,s,refs,goal) in enumerate(a['guide']['path']):
  label(left,y+1,n2(i+1),15.8,blue,'SB')
  label(left+35,y,n,12.4,ink,'B')
  label(edge,y+1,' · '.join(str(v) for v in refs),9,muted,'CN','right',221)
  yy=para(s,left+35,y+22,width-35,10.1,15.2)
  yy=para('闭卷检查　'+goal,left+35,yy+3,width-35,9.65,15.2,deep)
  rule(left,yy+7,edge);y=yy+17
 y=band('三科的复习边界',y+3,'配套教材第 '+str(info['edition'])+' 版')
 y=table([['科目','范围提示','复习动作']]+[v[:3] for v in a['guide']['scope']],y,[.145,.28,.575],9.4,14.2,7,5.2)
 y=guide('教材 ISBN '+a['guide']['isbn']+'。'+a['guide']['outline'],y+12)
 finish(y)
def lecture():
 newgroup('lesson','精炼讲义','每讲一页，带反例、提问与复习提示')
 for i,l in enumerate(a['lectures']):
  start(l['label'],l['id'],'notes/'+l['id'],l['name'])
  ref='教材第 '+str(l['page'])+' 页起' if l.get('page') else '大纲补充'
  tag='讲义   '+n2(i+1)+'   /   '+ref
  y=heading(tag,l['name'],l['intro'],('微课   /   '+l['movie']['title']+'  ↗','video/'+l['id']) if l['movie'] else None)
  y=band(l['lead'],y+3)
  for j,s in enumerate(l['core']):y=dots(s,y,j+1)
  y=box(l['eg'],y+2,'例子')+15
  y=band('容易混淆的地方',y)
  y=para(l['tip'],left,y,width,10.5,17.5)+14
  y=band('合上书，先说一遍',y,'在线默写  ↗')
  href('recall/r'+l['id'],edge-90,y-26,90,18)
  y=para(l['prompt'],left,y,width,10.5,17.6,deep,'B')
  ypos=finalY-16-len(lines(l['answer'],width-28,10.2))*16.2-39
  y=writeZone(y+1,max(24,ypos-15-y))
  y=box(l['answer'],y+16,'核对要点',sz=10.2,lead=16.2,bg=pale)
  finish(y)
def process():
 if not a['process']:return
 newgroup('process','49 个管理过程','五大过程组与十大知识领域的交叉表')
 start('过程矩阵',web='courses')
 y=heading('整合到干系人   /   按领域复述','同一个过程，放回两条坐标','先看知识领域，再沿启动、规划、执行、监控和收尾五个方向定位。过程组可在不同阶段重复，不能直接当作时间顺序的五个阶段。')
 groups=['启动','规划','执行','监控','收尾']
 tab=[['领域']+[g+' '+str(sum(p[1]==g for p in a['process'])) for g in groups]]
 for n in range(8,18):tab.append([a['indices']['pm'+str(n)].replace('项目','').replace('管理','')]+['\n'.join(p[2] for p in a['process'] if p[0]==str(n) and p[1]==g) or '—' for g in groups])
 y=table(tab,y,[.098,.151,.238,.202,.182,.129],8.55,12.55,5,6,first=True)
 y=guide('教材第 220–221 页。后十页按知识领域提供常用输入、工具与技术、输出及示例。只列代表项，完整清单请回到教材各过程。',y+13)
 finish(y)
 for n in range(8,18):
  ls=[p for p in a['process'] if p[0]==str(n)];name=a['indices']['pm'+str(n)]
  start(name,'process'+str(n),'notes/pm'+str(n),name)
  y=heading('过程定位   /   第 '+str(n)+' 章',name+'的 '+str(len(ls))+' 个过程')
  step=90.5 if len(ls)==7 else 98 if len(ls)==6 else 105
  for j,(chap,g,t,ins,tools,outs,eg) in enumerate(ls):
   rect(left,y,width,21,mist,r=3)
   label(left+9,y+5,n2(j+1)+'　'+t,10,deep,'B')
   label(edge-9,y+5,g+'过程组',9.35,blue,'CN','right')
   for h,(key,val) in enumerate([('输入',ins),('工具与技术',tools),('输出',outs),('应用',eg)]):
    yy=y+26+(step-29)*h/4
    label(left+8,yy,key,9.1,muted)
    label(left+75,yy,val,9.7,ink,limit=width-80)
   y+=step
  if finalY-y>60:
   y=band('闭卷复述',y+12,'顺序、归属、关键产物')
   y=writeZone(y,finalY-y-6)
  finish(y)
def worked():
 newgroup('figures','图表与推导','对照流程、边界和输入输出，按图复述')
 seen=set();blocks=[]
 for l in a['lectures']:
  for fig in l['figs']:
   if fig[0] in seen:continue
   seen.add(fig[0]);blocks.append((l,fig))
 for i,grouped in enumerate(chunks(blocks,2)):
  start('图表 '+n2(i+1),web='notes/'+grouped[0][0]['id'])
  y=72
  for j,(l,fig) in enumerate(grouped):
   title,obj,caption=fig[:3]
   label(left,y,'图表   '+n2(i*2+j+1)+'    /    '+l['name'],9.25,blue,'B')
   label(edge,y+1,'查看讲义  ↗',8.8,blue,'CN','right')
   href('notes/'+l['id'],edge-112,y-3,112,16)
   label(left,y+20,title,14.4,ink,'B',limit=width)
   y+=49
   if isinstance(obj,str):
    h=art(obj,left,y,width,194);y+=h
   else:
    ws={2:[.245,.755],3:[.23,.355,.415],4:[.3,.24,.23,.23],5:[.25,.19,.19,.185,.185]}[len(obj[0])]
    y=table(obj,y,ws,9.15,13.5,7,5)
   y=guide(caption,y+12)
   if len(grouped)>1 and j==0:
    if y>412:overflows.append((page,'figPair',y,title))
    rule(left,418,edge);y=438
   if len(grouped)==1:y=writeZone(band('用自己的例子再画一遍',y+25),max(30,finalY-y-55))
  finish(y)
def cross():
 newgroup('cross','项目串讲',a['structure'][0]+' · '+str(len(a['cross']))+' 个情境')
 for i,t in enumerate(a['cross']):
  start(a['indices'][t['ref']],'cross'+str(i),'cross/'+t['ref'],t['title'])
  y=heading('项目串讲   '+n2(i+1)+'   /   '+a['structure'][0],t['title'],t['story'],('同类案例训练  ↗','question/'+t['practice']+'/cases'))
  for j,s in enumerate(t['points']):y=dots(s,y,j+1)
  y=band(t['label'],y+6,'虚构教学情境')
  y=table([['观察点','应用与证据']]+t['rows'],y,[.236,.764],9.95,15.6,9,7.3,first=True)
  y=band('换个条件',y+21)
  y=para(t['question'],left,y,width,10.65,17,ink,'B')
  footer=finalY-39-len(lines(t['answer'],width-28,10.2))*16.4
  y=writeZone(y+1,max(23,footer-y-18))
  y=box(t['answer'],y+14,'核对思路',sz=10.2,lead=16.4,bg=pale)
  finish(y)
def focus():
 newgroup('focus','高频清单与审题','复习优先级依据本库样本，附题意来源')
 start('答题方法',web='cases')
 y=heading('案例分析   /   先拆要求','四种答法，分别练一句','先分辨问法。要写问题时找事实，要写原因时找机制，要写改进时交代行动与复核。以下例句用于示范答题粒度。')
 for i,(t,s,eg) in enumerate(a['tactics']):
  y=band(t,y+7)
  y=para(s,left,y,width,10.4,17.3)+5
  y=box(eg,y,sz=10,lead=16.5)+9
 y=band('审题用词',y+3)
 y=table([['题面要求','落笔顺序','避免']]+a['steps'],y,[.2,.49,.31],9.2,14.1,6,5)
 finish(y)
 for i,fives in enumerate(chunks(a['focus'],5)):
  start('考点清单 '+str(i+1),web='cases')
  y=heading('自查清单   /   '+n2(i+1),'考过什么，漏了什么','年份只指本库收录的相关案例考点。条目可以跨组，不代表完整试卷题频。点击每组标题即可打开一道相关变式。')
  for j,q in enumerate(fives):
   label(left,y+2,n2(1+i*5+j),13,blue,'SB')
   label(left+28,y+1,q['name'],11.8,ink,'B',limit=268)
   label(edge,y+2,'  ·  '.join(map(str,q['years'])),8.9,muted,'S','right')
   href('question/'+q['items'][0]['id']+'/cases/f'+str(q['index']),left,y,width,21)
   yy=para('复述　'+q['cue'],left+28,y+23,width-28,10.25,16.6,ink)
   yy=para('易错　'+q['pit'],left+28,yy+5,width-28,10.1,16.4,slate)
   if yy>y+100:overflows.append((page,'focus',yy-y,q['name']))
   label(left+28,y+93,'对照讲义　'+a['indices'][q['ref']],9,muted)
   label(edge,y+93,'□ 会答      □ 重做',9.1,slate,'CN','right')
   rule(left,y+109,edge);y+=119
  finish(y)
 for r in a['close']:
  q=r['q']
  start(str(q['year'])+' 年',web='reading/'+r['id'])
  y=heading(str(q['year'])+' 年'+q['season']+'   /   '+q['kind'],r['name'],q['summary'],(q['source']+' · 资料出处  ↗',q['url']))
  y=band('审题判断',y+5,'原创小题 · 数值另设')
  y=para(r['ask'],left,y,width,10.7,17.6,ink,'B')+9
  for j,s in enumerate(r['options']):y=para('ABC'[j]+'    '+s,left+8,y,width-8,10.5,17.5)+5
  y=writeZone(y,51,2)
  y=band('推理过程',y+23,'参考选项   '+'ABC'[r['correct']])
  for j,s in enumerate(r['steps']):y=dots(s,y,j+1)
  y=box(r['sample'],y+6,'示范落笔')+14
  y=guide('提醒　'+q['trap'],y)
  finish(y)
def answersGo(target,s='核对答案'):
 if recording:return
 pg=toc[target]['page']
 label(edge,758,s+'    /    第 '+str(pg)+' 页起',8.9,blue,'CN','right')
 jump(target,edge-147,750,147,25)
def mcq():
 newgroup('mcq','综合知识自测','75 道原创单选，每题 1 分')
 for j,tasks in enumerate(chunks(a['mock'],5)):
  start(f'第 {j*5+1}–{j*5+len(tasks)} 题',web='workbook/entry')
  y=heading('原创综合训练   /   '+n2(j+1)+'    ·    请在右侧方框中填写选项','综合知识　'+n2(j*5+1)+' – '+n2(j*5+len(tasks)))
  for i,q in enumerate(tasks):
   label(left,y,n2(j*5+i+1),12.2,blue,'SB')
   rect(edge-21,y-2,21,21,None,muted,3)
   yy=para(q['prompt'],left+28,y,width-60,10.45,17,ink,'B')+7
   opts=q['options'];w=(width-53)/2
   for h in range(2):
    maxy=yy
    for z in range(2):
     opt=2*h+z;x=left+28+z*(w+12)
     label(x,yy,'ABCD'[opt],9.3,blue,'SB')
     maxy=max(maxy,para(opts[opt],x+17,yy,w-17,9.85,15.2,slate))
    yy=maxy+4
   href('question/'+q['id']+'/test',left,y,20,24)
   if yy-y>117:overflows.append((page,'mcq',yy-y,q['id']))
   rule(left,y+109,edge);y+=124
  label(left,758,'转到答题卡',9.1,blue);jump('sheet',left,751,90,23)
  answersGo('mcqA');finish(y)
def sheet():
 newgroup('sheet','综合知识答题卡','可单独打印，扫码录入答案')
 target='workbook/entry'
 start('75 题',web=target)
 y=heading('综合自测    /    每题 1 分    ·    共 75 分','综合知识答题卡','从上到下填完每列的 15 题，再换下一列。每题圈选一个字母，可在题号旁标记需要复查的题。',('在线批改  ↗',target))
 label(left,166,'日期',10.3,slate,'B');rule(left+29,179,left+151)
 label(left+178,166,'用时',10.3,slate,'B');rule(left+206,179,left+270);label(left+278,166,'分钟',10.3,slate)
 label(left+345,166,'得分',10.3,slate,'B');rule(left+374,179,edge-45);label(edge-37,166,'/  75',10.5,blue,'SB')
 gap=6;w=(width-4*gap)/5
 for j in range(5):
  x=left+j*(w+gap)
  rect(x,200,w,25,mist,r=3)
  label(x+w/2,207,n2(j*15+1)+'  –  '+n2(j*15+15),10,deep,'SB','center')
  for i in range(15):
   yy=236+i*23+(i//5)*11
   if i in [5,10]:rule(x,yy-13,x+w,color=line,lw=1)
   label(x+2,yy,n2(15*j+i+1),9.5,blue,'SB')
   for z,s in enumerate('ABCD'):
    xx=x+30+z*18
    rect(xx-7.5,yy-3.15,15,15.5,None,line,3)
    label(xx,yy,s,9.25,ink,'S','center')
   jump('p'+str(toc['mcq']['page']+3*j+i//5),x,yy-5,20,19)
 rule(left,608,edge)
 label(left,626,'错题与疑问',10.5,ink,'B');rule(left+74,640,edge, color=muted)
 rect(left,664,width,105,pale,r=6)
 label(left+16,680,'扫码批改   /   录入纸质答题卡',11.2,deep,'B')
 para('按题号每 5 题录入一组字母，漏答用短横线 - 占位。提交后可查看每题解析，并回到对应讲义。请使用有权访问私人站点的账号打开。',left+16,705,width-132,10,16,slate)
 label(left+16,744,'离线使用时，在应用内进入「打印与批改」→「纸质答题卡」。',9.4,blue)
 qr(site+k+'/'+target,edge-95,674,83);href(target,left,664,width,105)
 finish(769)
def cases():
 newgroup('case','多问案例实战','12 组原创案例，36 个小问')
 for i,q in enumerate(a['cases']):
  start('案例 '+n2(i+1),'case'+str(i),'question/'+q['id']+'/cases',q['title'])
  y=heading('案例   '+n2(i+1)+'    /    '+q['type'],q['title'],links=('建议练习 15 分钟','question/'+q['id']+'/cases'))
  y=box(q['story'],y,sz=10.7,lead=18.3)+20
  stop=736
  for j,p in enumerate(q['parts']):
   height=(stop-y)/(3-j);top=y
   label(left,top,n2(j+1),12.8,blue,'SB')
   y=para(p['q'],left+28,y,width-28,10.6,17.6,ink,'B')
   y=writeZone(y,top+height-y-20)+20
  label(left,758,'自评　□ 已掌握　　□ 有遗漏　　□ 重做',9.25,slate)
  answersGo('caseA');finish(y)
def number():
 newgroup('num','计算专练',str(len(a['calc']))+' 类题型，可点击页脚核对同一组数据')
 for i,q in enumerate(a['calc']):
  start(q['category'],'calc'+str(i),'number/'+q['id'],q['name'])
  y=heading('计算   '+n2(i+1)+'    /    '+q['category'],q['name'],q['prompt'],('打开本题  ↗','number/'+q['id']))
  if 'diagram' in q or 'graph' in q:
   h=art(q['id'],left,y,width,162);y+=h+12
  elif 'table' in q:y=table(q['table'],y,sz=9.65,lead=15,padx=7,pady=6)+17
  y=band('填入结果',y+2,'中间结果不舍入')
  for p in q['fields']:
   label(left+3,y+3,p['label'],10.35,ink,limit=281)
   label(edge-141,y+4,'整数' if p['digits']==0 else f"保留 {p['digits']} 位小数",8.8,muted,'CN','right')
   rule(edge-135,y+17,edge-44)
   label(edge-38,y+4,p['unit'],9.6,slate,limit=41)
   y+=27
  y=band('公式、代入与判断',y+14)
  if y>695:overflows.append((page,'calc',y,q['name']))
  y=writeZone(y,733-y)
  label(left,758,'本题编号  '+q['id'].split('_')[-1]+'     /     百分比填写百分号前的数值。',9.15,muted)
  answersGo('numA');finish(y)
def recite():
 newgroup('word','理论默写纸',str(len(a['cards']))+' 题，按章与专题交叉复习')
 for i,qs in enumerate(chunks(a['cards'],5)):
  start(f'第 {i*5+1}–{i*5+len(qs)} 题',web='recall')
  y=heading('每日默写   /   '+n2(i+1),'闭卷写出关键词和逻辑关系')
  for j,q in enumerate(qs):
   n=i*5+j+1
   label(left,y+1,f'{n:03}',12.2,blue,'SB')
   label(left+34,y,q['prompt'],10.25,ink,'B',limit=width-34)
   href('recall/'+q['id'],left,y-5,width,20)
   label(left+34,y+21,q['label']+'  /  '+q['deck'],8.85,muted)
   label(edge,y+21,'□ 已掌握　　□ 有遗漏　　□ 再写一次',8.85,slate,'CN','right')
   y=writeZone(y+35,69,3)+21
  answersGo('wordA');finish(y)
def writing():
 newgroup('write','论文提纲与项目卡','通用结构、主题切入和本人项目证据')
 g=a['guideText'];start('框架',web='write')
 y=heading('写作训练   /   用真实经历填充',g['title'],'以下结构帮助准备素材。正式考试以题面中的子问题、字数、摘要和图表要求为准。先核实本人项目并去除敏感信息。')
 for j,step in enumerate(g['pattern']):
  title,desc=step.split('|')
  y=band(title,y+6,'段落 '+str(j+1))
  y=para(desc,left,y,width,10.25,17.3)+7
 y=box(g['example'],y+5,'示范段落')+15
 y=guide(g['critique'],y);finish(y)
 start('本人经历',web='write')
 y=heading('项目卡   /   脱敏后使用','我在项目里做过什么','公开报道可以帮助理解业务约束。写本人经历时，保留自己能解释和核实的事实、决定与结果。')
 for j,clue in enumerate(a['factKeys']):
  y=band(clue,y,'要点 '+str(j+1));y=writeZone(y,61,2)+16
 finish(y)
 for i,topics in enumerate(chunks(a['topics'],5)):
  start('主题方向 '+str(i+1),web='write')
  y=heading('主题素材   /   '+n2(i+1),'围绕一个子问题展开论证','每组任选一个方向，写策略、选择依据、过程、证据与反思。点击标题可打开写作编辑器。')
  for j,t in enumerate(topics):
   label(left,y+2,n2(i*5+j+1),12.4,blue,'SB')
   label(left+28,y+1,t['title'],11.35,ink,'B')
   label(edge,y+2,'展开提纲  ↗',8.7,blue,'CN','right');href('compose/'+t['id'],left,y-2,width,20)
   yy=para('要点　'+t['focus'],left+28,y+23,width-28,10.1,16.4,slate)
   yy=para(t['story'],left+28,yy+4,width-28,10.2,16.8,ink)
   yy=para('可附　'+t['artifacts'],left+28,yy+5,width-28,9.6,15.1,muted)
   if yy-y>114:overflows.append((page,'topic',yy-y,t['title']))
   rule(left,y+108,edge);y+=121
  if len(topics)<4:
   y=band('本次提纲',y+8)
   y=writeZone(y,finalY-y-5)
  finish(y)
 start('自检',web='sample')
 y=heading('成文后再检查','交卷前的七个问题','逐项打勾。每一项都要在自己的文章中找到对应句子、数据或图表。')
 for s in a['checks']:y=bullet(left,y,s,10.5)+8
 y=band('最需要重写的一段',y+19)
 y=writeZone(y,finalY-y-8)
 finish(y)
def mcAnswer():
 newgroup('mcqA','综合自测答案','按纸面题序，含解析和关联讲义')
 for j,ls in enumerate(chunks(a['mock'],10)):
  start('第 '+str(j*10+1)+'–'+str(j*10+len(ls))+' 题',web='test')
  y=heading('参考答案   /   自测 '+n2(j+1),'逐题核对判断依据')
  for i,q in enumerate(ls):
   label(left,y+1,n2(10*j+i+1),10,muted,'SB');rect(left+20,y-2,22,22,mist,r=4);label(left+31,y+2,'ABCD'[q['correct']],12,deep,'SB','center')
   yy=para(q['answer'],left+52,y,width-52,10,15.5,ink)
   label(left+52,y+34,q['topic']+'  ↗',8.9,blue);href('notes/'+q['refId'],left+43,y+30,230,16)
   if yy-y>33:overflows.append((page,'mcAnswer',yy-y,q['id']))
   rule(left,y+52,edge);y+=63
  finish(y)
def caseAnswer():
 newgroup('caseA','案例参考要点','逐问自评，记录漏答的证据和动作')
 for i,q in enumerate(a['cases']):
  start('案例 '+n2(i+1),web='question/'+q['id']+'/cases')
  y=heading('案例   '+n2(i+1)+'    /    参考要点',q['title'],'逐条对照题意检查。每个方框代表一条复盘提示，官方评分与分值请以考试方公布内容为准。')
  for j,p in enumerate(q['parts']):
   label(left,y+1,n2(j+1),11,blue,'SB')
   y=para(p['q'],left+23,y,width-23,10.25,17.3,ink,'B')+6
   for s in p['points']:y=bullet(left+23,y,s,9.9,width-39)
   y+=11
  if y<698:
   y=band('我漏掉了什么',y)
   y=writeZone(y,737-y)
  label(left,758,'回到案例题',9.1,blue);jump('case'+str(i),left,751,90,23)
  label(edge,758,'讲义　'+a['indices'][q['refId']]+'  ↗',9.1,blue,'CN','right')
  href('notes/'+q['refId'],edge-201,750,201,23)
  finish(y)
def numAnswer():
 newgroup('numA','计算分步解析','逐问给出代入、结果与单位')
 groups=[];g=[];size=0
 for i,t in enumerate(a['calc']):
  cn=sum(len(lines(f['steps'],width-8,9.75))*15+23 for f in t['fields']) + len(lines(t['formula'],width,9.25))*14 + (len(lines(t.get('tip',''),width,9.25))*14+7 if t.get('tip') else 0)+67
  if g and (size+cn>705 or len(g)>=3):groups.append(g);g=[];size=0
  g.append((i,t));size+=cn
 if g:groups.append(g)
 for j,g in enumerate(groups):
  start('解析 '+str(j+1),web='number/'+g[0][1]['id'])
  y=73
  for i,t in g:
   label(left,y+2,n2(i+1),13,blue,'SB')
   label(left+28,y,t['name'],14.3,ink,'B')
   label(edge,y+3,'回到题目',8.85,blue,'CN','right');jump('calc'+str(i),edge-70,y-4,70,21)
   y=para(t['formula'],left,y+26,width,9.25,14,blue)+10
   for p in t['fields']:
    label(left+6,y,p['label'],10.2,ink,'B',limit=width-170)
    label(edge-5,y,str(p['answer'])+' '+p['unit'],10.8,deep,'B','right',153)
    y=para(p['steps'],left+6,y+17,width-8,9.75,15,slate)+6.4
   if t.get('tip'):y=para(t['tip'],left,y+4,width,9.25,14,muted)+4
   rule(left,y+6,edge);y+=28
  if y<667:
   y=band('错因与重算',y+6);y=writeZone(y,finalY-y-6)
  finish(y-6)
def wordAnswer():
 newgroup('wordA','默写参考要点','逐条核对，用自己的话再复述一遍')
 for j,g in enumerate(chunks(a['cards'],8)):
  start('第 '+str(j*8+1)+'–'+str(j*8+len(g))+' 题',web='recall')
  y=70
  for i,t in enumerate(g):
   label(left,y+1,f'{j*8+i+1:03}',11,blue,'SB')
   label(left+34,y,t['label'],10.65,ink,'B',limit=width-148)
   label(edge,y+1,'在线复述  ↗',8.6,blue,'CN','right');href('recall/'+t['id'],left,y-4,width,21)
   yy=para(t['answer'],left+34,y+18,width-34,10.15,16.1,slate)
   if yy-y>73:overflows.append((page,'card',yy-y,t['id']))
   rule(left,y+75,edge);y+=87
  finish(y)
def generate(book):
 global a,k,info,shortstr,c,toc,recording,page,refs,overflows,total
 k=book;a=load(k);info=a['info'];toc={};refs={};overflows=[]
 shortstr={'pm':'十大管理   /   八大绩效域   /   挣值与网络计划','sa':'需求工程   /   系统建模   /   验证与追踪','arch':'软件架构   /   数据库   /   安全与可靠性'}[k]
 fname=out/(k+'.pdf')
 for recording in [True,False]:
  page=0
  if not recording:
   c=Canvas(str(fname),pagesize=A4,pageCompression=1,lang='zh-CN')
   c.setTitle(info['name']+' · 核心讲义与实战练习册');c.setAuthor('知序 · 软考高级研习室');c.setSubject('个人备考资料，依据配套教程与考试大纲编排')
  cover();contents();planner();framework();lecture();process();worked();cross();focus();mcq();sheet();cases();number();recite();writing();mcAnswer();caseAnswer();numAnswer();wordAnswer()
  if recording:total=page;overflows=[]
  else:c.save();assert total==page
 print(k,page,'pages',fname.stat().st_size,'overflows',len(overflows),flush=True)
 if overflows:print(overflows[:10])
 (root/(k+'-layout.json')).write_text(json.dumps(dict(toc=toc,refs=refs,issues=overflows,total=total),ensure_ascii=False))
if __name__=='__main__':
 for k in sys.argv[1:] or ['pm','arch','sa']:generate(k)
 print('missing',sorted(bad))
