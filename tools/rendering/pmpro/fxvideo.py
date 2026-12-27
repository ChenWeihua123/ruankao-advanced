"""Textbook practice companions, in-place film reveal and Mandarin narration."""
from animate import *
import animate as art
from fractions import Fraction
from av.video.reformatter import VideoReformatter
from concurrent.futures import ThreadPoolExecutor
import av,random
root=Path('exercise')
work=root/'work';pout=root/'proof'
for f in [root,work,pout,root/'web',root/'hq']:f.mkdir(exist_ok=True)
questions=read(root/'source.json')
quizzes={str(o['n'])+'.'+str(o['i']):o for o in questions}
sections={n:[o for o in questions if o['n']==n]for n in range(1,25)}
cfg=read(root/'edits.json')
scripts={p['key']:p for p in lines(root/'scripts.jsonl')}
edits=cfg['edits'];reject=cfg.get('skip',[]);off_days=[]
if cfg.get('splices'):
 from clean import edits as joins
 joins.update(cfg['splices'])
def digest(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def items(code):
 q=quizzes[code]
 k='z97.'+code;rule=edits.get(code,'')
 if k in reject or code in off_days:return []
 if rule=='r':rule='r@0- '+q['script']
 if rule=='':rule='@0- '+q['script']
 pieces=[]
 for row in rule.split('|'):
  keys,caption=row.split(' ',1)
  where,keys=keys.split('@')if '@' in keys else('',keys)
  tag=k+where if where in ['','r']else where
  start,end=keys.split('-');info=read(qa/(tag+'.json'))
  begin=float(start or 0)
  if not begin:begin=info.get('trim',0)
  stop=float(end) if end else scripts.get(tag,{}).get('focus')
  path=pack/(tag+'.wav')
  assert path.exists() and path.with_suffix('.dat').stat().st_size>15000 and tag not in reject
  buf,loc=raw(path,begin,stop)
  assert len(buf)>R*.3
  ss=subtitles(caption,loc,len(buf)/R,info)
  pieces.append((buf,caption,ss,tag,loc))
 return pieces

def plan(n):
 rows=[];subs=[];samples=[];ve=[];t=0
 for i,source in enumerate(sections[n],1):
  c=f'{n}.{i}';u=quizzes[c];assert source==u and u['i']==i
  assert u['unit'] in bycode and u['ex']==chapters[n][-1]['code']
  entry={k:v for k,v in u.items() if k not in ['key','script']}
  entry['code']=c
  # Read without revealing the associated unit name or the printed solution.
  wait=max(7,min(12,round(2+len(u['q'])/5.55)))
  t0=t;hit=t+wait*F;labels=[];cliplist=[];spoken=items(c)
  if 'z97.'+c not in reject:assert spoken,c
  blocks=[]
  def insert(x):blocks.append(x)
  insert(np.zeros(round(R*(wait+.48))))
  for j,(v,txt,ss,tag,loc)in enumerate(spoken):
   if j:insert(np.zeros(round(.155*R)))
   at=t0/F+sum(len(x)for x in blocks)/R
   for start,stop,label in ss:
    assert stop>start and start>-.001,(tag,ss)
    labels.append([round(start+at,3),round(stop+at,3),label])
   assert ''.join(l[2]for l in ss)==txt
   cliplist.append(dict(k=tag,fromTime=round(at,4),duration=round(len(v)/R,4),label=txt,wavtrim=round(loc,4)))
   insert(v)
  k=sum(len(x)for x in blocks)
  # A rare unavailable recording gets a second board with a written explanation.
  if not spoken:
   intro=u['script']
   seconds=max(8,math.ceil(len(intro)/5.7))
   first=hit+6
   ss=re.findall('[^，。？！]+[，。？！]?',intro)
   parts=[]
   for p in ss:
    if parts and len(parts[-1])+len(p)<=22:parts[-1]+=p
    else:parts.append(p)
   a=first/F
   for s in parts:
    b=a+seconds*len(s)/len(intro);labels.append([round(a,3),round(b,3),s]);a=b
   k=max(k,round((a-t0/F)*R));insert(np.zeros(k-sum(len(x)for x in blocks)))
  board_length=max(7.0,2.6+(len(entry['why'])+len(entry['how']))/6)
  frames=max(round((wait+board_length)*F),math.ceil(k/FR+F*1.12))
  summary=t0+frames
  second=hit+min(round((summary-hit)*.43),3*F+3)
  read=max(7,math.ceil(1.55+len(entry['ans'])/6.5))
  frames+=read*F
  insert(np.zeros(frames*FR-k))
  samples+=blocks
  t+=frames
  subs+=labels;ve+=cliplist
  assert labels and labels[0][0]>(hit/F+.35)and labels[-1][1]<(summary/F-1.045)
  assert second>hit+F*2 and t-summary>=7*F
  entry.update(start=t0,reveal=hit,nextstep=second,review=summary,stop=t,caption=labels,silent=not bool(spoken))
  rows.append(entry)
 assert len(rows)==len(sections[n]) and len(rows)
 meta=dict(n=n,title=titles[n],length=t,seconds=round(t/F,4),parts=ve,items=rows,subs=subs)
 x=np.concatenate(samples)
 assert len(x)==t*FR and np.max(abs(x))<.933
 with wave.open(str(work/f'e{n}.wav'),'wb')as w:
  w.setparams((1,2,R,len(x),'NONE','not compressed'))
  w.writeframes(np.round(x*32767).astype('<i2').tobytes())
 write(work/f'e{n}.json',meta)
 (work/f'e{n}.srt').write_text(srtstr(subs),encoding='utf-8-sig')
 return meta

INKX='#101A2A'; FAINT='#283852'; HI='#8EB9FF'; CARE='#A6BDE0'
@lru_cache(8)
def stage(n):
 begin(Image.new('RGB',(WIDTH,HEIGHT),INKX))
 logo(75,49,[BLUE,HI,FG])
 tx(113,49,'知序',27,FG,80,'l')
 stroke([(193,36),(193,62)],EDGE,2)
 tx(220,49,'章末讲评',25,SUB,206,'l')
 tx(398,49,('第 '+str(n)+' 章  ' if n<=24 else '大纲补充  ')+titles[n],25,FG,564,'l')
 stroke([(54,90),(1226,90)],EDGE,2)
 stroke([(54,573),(1226,573)],EDGE,2)
 return art.im.copy()
@lru_cache(8)
def split_fit(text,px,space,lines=2):
 # Split on natural clauses. Preserve numerical units, quotation marks and Latin abbreviations.
 for size in range(px,19,-1):
  ft=face(size,1);w=ft.getlength(text)
  if w<space:return size,[text]
  if w>=2*space-4:continue
  arr=[]
  for j in range(max(2,len(text)//2-10),min(len(text)-1,len(text)//2+11)):
   a=text[:j].strip();b=text[j:].strip()
   if not a or not b or a[-1]in'“《（【(·、' or b[0]in'％%。、”）》】？？，,！·/-：…' or re.search('[0-9A-Za-z.]+$',a)and re.match('[0-9A-Za-z._%]+',b):continue
   if re.search('[0-9]$',a)and re.match('[个套种条元百千万页度种家次岁所项天万年分台比位名小时笔]',b):continue
   w1=ft.getlength(a);w2=ft.getlength(b)
   if max(w1,w2)>space-3:continue
   penalty=abs(w2-w1*.95)/size+(0 if a[-1]in'。，？！；'else 11)+(0 if a[-1]!='的' else 4)
   if len(b)<5:penalty+=10
   arr.append((penalty,[a,b]))
  if arr:return size,min(arr)[1]
 raise ValueError(text)

@lru_cache(18)
def prototype(n,c):
 u=quizzes[c]
 begin(stage(n).copy())
 tx(1226,49,f"{u['i']:02d}   /   {len(sections[n]):02d}",25,CARE,208,'r')
 return art.im.copy()
def top(n,c,j,mode):
 u=quizzes[c]
 begin(prototype(n,c).copy())
 if mode!=2:
  box(55,121,136,46,DEEP,None,9,2)
  tx(123,144,'换境追问' if not mode else ('文字讲解' if 'z97.'+c in reject else '拆解思路'),23,HI,128)
  tx(220,144,'第 '+str(u['pg'])+' 页   /   '+u['title'].split(' · ')[0],24,SUB,500,'l',0)
  tx(1226,144,'先作答'if not mode else '回到教材  '+u['unit'],24,CARE,412,'r',0)
  size,lines=split_fit(u['q'],43,1165)
  for k,s in enumerate(lines):tx(55,252+(k-(len(lines)-1)/2)*size*1.42,s,size,FG,1167,'l',1)
 else:
  box(55,123,137,46,DEEP,None,9,2)
  tx(123,146,'原题对照',23,HI,127)
  tx(219,146,f'教材第 {u["pg"]} 页',25,SUB,285,'l',0)
  tx(1226,146,'回到教材  '+u['unit'],24,CARE,480,'r',0)
def bar(a,b,y,p):
 stroke([(a,y),(b,y)],FAINT,5)
 at=round(a+(b-a)*clip(p))
 if at>a:stroke([(a,y),(at,y)],BLUE,5)
 circle(at,y,5,HI)
@lru_cache(36)
def lesson(n,c,j,phase):
 u=quizzes[c]
 top(n,c,j,phase)
 if phase==2:
  tx(55,228,u['title'],38,FG,1170,'l')
  para(55,409,u['ans'],33,1168,243,SUB,0,1.48,'l',26)
  ico('bookmark',69,639,31,HI)
  tx(103,639,'题号与选项对应教材章末原题',27,CARE,617,'l',0)
 elif phase==0:
  ico('timer',72,393,36,HI)
  tx(114,393,'圈出条件，试着用一句话回答',30,SUB,999,'l',0)
  tx(56,500,'思考时间',24,CARE,190,'l',0)
  tx(641,637,'可以暂停画面，写完再看两步讲解',31,CARE,1142,'m',0)
 else:
  for k,y in enumerate([386,496]):
   enabled=k==0 or phase==3
   box(55,y-44,1170,88,('#182940' if enabled else '#142035'),('#355581' if enabled else '#25334B'),12,2)
   circle(106,y,23,HI if enabled else FAINT)
   tx(106,y,str(k+1),26,INKX if enabled else CARE,34)
   tx(159,y,('看条件' if k==0 else '下判断') if enabled else '再想一步',25,HI if enabled else CARE,133,'l')
   stroke([(297,y-18),(297,y+18)],EDGE,2)
   if enabled:
    tx(339,y,u['why']if not k else u['how'],34,FG,855,'l')
 return art.im.copy()
def board(n,j,u,f,cap=''):
 m,reveal,nextstep,review,stop=[u[k]for k in('start','reveal','nextstep','review','stop')]
 flag=0 if f<reveal else 1 if f<nextstep else 3 if f<review else 2
 begin(lesson(n,u['code'],j,flag).copy())
 if flag==0:bar(213,1226,500,(f-m)/(reveal-m))
 elif flag==2:bar(717,1222,641,(f-review)/(stop-review))
 elif cap:
  assert len(cap)<=28,(u['code'],cap)
  tx(640,640,cap,35,FG,1160,'m',0)
 return art.im.copy()
def frames(m,hq):
 n=m['n']
 for j,u in enumerate(m['items'],1):
  fi,a,b,r,last=[u[k]for k in ('start','reveal','nextstep','review','stop')]
  pts=set(range(fi,a,(2 if hq else 6)))|{fi,a,b,r,last-1}
  pts|=set(range(a,r,21))
  pts|=set(range(r,last,(5 if hq else 12)))
  pts|={int(math.ceil(t*F-1e-7))for tup in u['caption']for t in tup[:2]if t*F<r}
  for f in sorted(pts):
   assert fi<=f<last
   cap=next((s for x,y,s in u['caption'] if x-1e-9<=f/F<y-1e-9),'')
   yield f,board(n,j,u,f,cap),f==fi
def picture(m):
 n=m['n']
 for j,u in enumerate(m['items'],1):
  for suffix,f,c in [('q',u['start']+15,''),('a',u['nextstep']+1,max([x[2]for x in u['caption']]or[''],key=len)),('b',u['review']+12,'')]:
   im=board(n,j,u,f,c)
   im.resize((800,450),Image.Resampling.LANCZOS).save(pout/(u['code']+suffix+'.png'))

def video(n,hq=False,size=960,crf=32,rate=26.5):
 m=plan(n);stem=f'e{n}';folder=root/('hq'if hq else 'web')
 tmp=folder/(stem+'.tmp.mp4');dest=folder/(stem+'.mp4')
 out=av.open(str(tmp),'w')
 stream=out.add_stream('libx264',rate=F)
 cc=stream.codec_context;cc.width=size;cc.height=size*9//16;cc.pix_fmt='yuv420p'
 cc.time_base=Fraction(1,F);cc.colorspace=1;cc.color_primaries=1;cc.color_trc=1
 cc.thread_count=1
 cc.options={'preset':'slow','crf':str(crf),'x264-params':'threads=1:lookahead-threads=1:bframes=0:scenecut=0:aq-mode=2:aq-strength=0.42:deblock=-1,-1:rc-lookahead=16:ref=4'}
 if not hq:
  cc.options={'preset':'medium','qp':str(crf),'x264-params':'threads=1:lookahead-threads=1:bframes=0:scenecut=0:aq-mode=0:ipratio=1.0:deblock=-1,-1:ref=4'}
 cc.gop_size=2300
 cv=VideoReformatter();count=0;last=-1;lastKey=-10000
 for i,pic,k in frames(m,hq):
  if size!=1280:pic=pic.resize((size,size*9//16),Image.Resampling.LANCZOS)
  frame=av.VideoFrame.from_ndarray(np.asarray(pic),format='rgb24')
  frame=cv.reformat(frame,format='yuv420p',dst_colorspace='ITU709',src_color_range='JPEG',dst_color_range='MPEG',threads=1)
  frame.pts=i;frame.time_base=Fraction(1,F)
  if k and (hq or i-lastKey>F*41):frame.pict_type=av.video.frame.PictureType.I;lastKey=i
  count+=1
  assert last<i<=last+24;last=i
  for packet in stream.encode(frame):out.mux(packet)
 for packet in stream.encode():out.mux(packet)
 out.close()
 assert last==m['length']-1
 sp.run(['ffmpeg','-nostdin','-v','error','-y','-i',str(tmp),'-i',str(work/(stem+'.wav')),'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-ar','32000'if hq else '24000','-b:a',str(rate)+'k','-metadata','title=高项章末讲评 · '+m['title'],'-metadata','artist=知序 · 软考高级研习室','-metadata','comment=原创练习 · 普通话合成讲解 · 请在揭晓前作答','-metadata:s:a:0','language=zho','-metadata:s:a:0','handler_name=普通话讲解','-movflags','+faststart',str(dest)],check=True)
 k=len(m['items']);a=round(sum(s['duration']for s in m['parts']),2);b=dest.stat().st_size;d=tmp.stat().st_size
 print(n,'offline'if hq else 'web',count,m['seconds'],a,k,d,b,round(d/k),round(b/k),'x238',round(b*238/k/1e6,2),flush=True)
 tmp.unlink()
def episode(n):
 if 'probe'in sys.argv:return picture(plan(n))
 if 'audio'in sys.argv:return plan(n)['seconds']
 if 'web' in sys.argv:video(n,False,int(os.environ.get('WIDTHX',960)),int(os.environ.get('QPX',30)),float(os.environ.get('AACX',29)))
 if 'hq' in sys.argv:video(n,True,1280,23,64)
if __name__=='__main__':
 from multiprocessing import get_context
 gs=list(map(int,[s for s in sys.argv if s.isdigit()]))
 with get_context('fork').Pool(3,maxtasksperchild=4)as pool:pool.map(episode,gs,chunksize=1)
