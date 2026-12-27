"""High-level exam questions, in-place film reveal and Mandarin narration."""
from animate import *
import animate as art
from fractions import Fraction
from av.video.reformatter import VideoReformatter
from concurrent.futures import ThreadPoolExecutor
import av,random
root=Path('clinic')
work=root/'work';pout=root/'proof'
for f in [root,work,pout,root/'web',root/'hq']:f.mkdir(exist_ok=True)
quizzes={o['code']:o for o in read(root/'source.json')}
settings=read(root/'edits.json')
scripts={p['key']:p for p in lines(root/'scripts.jsonl')}
edits=settings['cxCuts'];reject=settings.get('cxRejected',[])
off_days=settings.get('cxskip',[])
if settings.get('cxSplice'):
 from clean import edits as joins
 joins.update(settings['cxSplice'])
def digest(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def items(code):
 q=quizzes[code]
 k='z99.'+code;rule=edits.get(code,'')
 if k in reject or code in off_days:return []
 if rule=='r':rule='r@0- '+q['speech']
 if rule=='':rule='@0- '+q['speech']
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
def pick_order(n):
 # Keep distribution balanced inside each chapter without predictable answer runs.
 size=len(chapters[n]);rng=random.Random(811898+n*57)
 starts=list(range(3));rng.shuffle(starts)
 arr=(starts*(size//3+1))[:size]
 while True:
  rng.shuffle(arr)
  if not any(a==b==c==d for a,b,c,d in zip(arr,arr[1:],arr[2:],arr[3:])):break
 return [[i,1+rng.randrange(2)]for i in arr]
def plan(n):
 rows=[];subs=[];samples=[];ve=[];t=0
 order=pick_order(n)
 for i,u in enumerate(chapters[n]):
  c=u['code'];entry=quizzes[c].copy()
  assert len(entry['choices'])==3 and len(set(entry['choices']))==3
  key,j=order[i]
  opts=entry.pop('choices').copy();a=opts.pop(0)
  if j==2:opts.reverse()
  opts.insert(key,a);entry.update(options=opts,key=key)
  assert opts[key]==quizzes[c]['choices'][0]
  # Dwell time for a viewer who lets a full chapter run without answering.
  readtime=(len(entry['q'])+sum(len(s) for s in opts))/7.1
  wait=max(6,min(13,round(1.15+readtime)))
  t0=t;hit=t+wait*F;labels=[];cliplist=[];spoken=items(c)
  if c not in off_days and 'z99.'+c not in reject:assert spoken,c
  blocks=[]
  def insert(x):blocks.append(x)
  insert(np.zeros(round(R*(wait+.5))))
  for j,(v,txt,ss,tag,loc)in enumerate(spoken):
   if j:insert(np.zeros(round(.16*R)))
   at=t0/F+sum(len(x)for x in blocks)/R
   for start,stop,label in ss:
    assert stop>start and start>-.001,(tag,ss)
    labels.append([round(start+at,3),round(stop+at,3),label])
   assert ''.join(l[2]for l in ss)==txt
   cliplist.append(dict(k=tag,fromTime=round(at,4),duration=round(len(v)/R,4),label=txt,wavtrim=round(loc,4)))
   insert(v)
  k=sum(len(x)for x in blocks)
  frames=max((wait+6)*F,math.ceil(k/FR+F*1.29))
  insert(np.zeros(frames*FR-k))
  samples+=blocks
  t+=frames
  subs+=labels;ve+=cliplist
  assert not labels or labels[0][0]>(hit/F+.34)and labels[-1][1]<(t/F-1.12)
  name=u['title'];pname=u.get('parent')
  if name in ('输入','工具与技术','输出','绩效要点','与其他绩效域的相互作用','执行效果检查'):
   name=pname+' · '+('域间互动' if name=='与其他绩效域的相互作用' else name)
  if u.get('exercise'):name='章节迁移练习'
  entry.update(name=name,start=t0,reveal=hit,stop=t,caption=labels)
  entry.pop('speech')
  rows.append(entry)
 assert len(rows)==len(chapters[n])
 meta=dict(n=n,title=titles[n],length=t,seconds=round(t/F,4),parts=ve,items=rows,subs=subs)
 # Write one sample-accurate waveform and independently check its bounds.
 x=np.concatenate(samples)
 assert len(x)==t*FR and np.max(abs(x))<.933
 with wave.open(str(work/f'c{n}.wav'),'wb')as w:
  w.setparams((1,2,R,len(x),'NONE','not compressed'))
  w.writeframes(np.round(x*32767).astype('<i2').tobytes())
 write(work/f'c{n}.json',meta)
 (work/f'c{n}.srt').write_text(srtstr(subs),encoding='utf-8-sig')
 return meta

INKX='#101A2A'; FAINT='#283852'; HI='#8EB9FF'; CARE='#A6BDE0'
@lru_cache(8)
def stage(n):
 begin(Image.new('RGB',(WIDTH,HEIGHT),INKX))
 logo(75,49,[BLUE,HI,FG])
 tx(113,49,'知序',27,FG,80,'l')
 stroke([(193,36),(193,62)],EDGE,2)
 tx(220,49,'考点辨析课',25,SUB,206,'l')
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
def proto_text(s):
 size,ls=split_fit(s,43,1164)
 for i,row in enumerate(ls):tx(54,238+(i-(len(ls)-1)/2)*size*1.414,row,size,FG,1168,'l',1)
@lru_cache(8)
def prototype(n,c,idx):
 u=quizzes[c];l=bycode[c]
 begin(stage(n).copy())
 txt=f"{idx:02d}  /  {len(chapters[n]):02d}"
 tx(1225,49,txt,25,HI,240,'r')
 tx(52,140,c,26,HI,112,'l')
 name=l['title']
 if name in ('输入','工具与技术','输出','绩效要点','与其他绩效域的相互作用','执行效果检查'):
  name=l['parent']+' · '+('域间互动' if name=='与其他绩效域的相互作用' else name)
 if l.get('exercise'):name='章节迁移练习'
 stroke([(153,129),(153,151)],EDGE,2)
 tx(1226,140,'教材  '+str(u['page'])+' 页' if u['page'] else '考纲  '+str(n),24,CARE,279,'r',0)
 proto_text(u['q'])
 return art.im.copy()
boardnotes={'11.3.1':'先查能承受多大的风险，再确定要留多少储备、采用哪种方法来估算。'}
def board(n,j,u,t,cap='',phase=None):
 c=u['code'];idx=u['key'];seq=u['options'];length=(u['reveal']-u['start'])/F
 begin(prototype(n,c,j).copy())
 ans=t>=0
 tx(183,140,u['name'] if ans else '单项选择',26,SUB,742,'l')
 for k,b in enumerate(seq):
  sel=k==idx and ans
  x=54+398*k
  box(x,341,376,106,('#172F53' if sel else '#19263B'),HI if sel else '#344760',13,3 if sel else 2)
  if sel:
   circle(x+43,394,21,HI)
   ico('check',x+44,394,27,INKX)
  else:
   tx(x+44,394,'ABC'[k],26,CARE,45)
  para(x+213,394,b,32,291,83,FG if sel else (SUB if ans else FG),1,1.28,'m',22)
 if not ans:
  ico('timer',68,513,30,CARE);tx(96,513,'先选一项，再看解析',28,SUB,391,'l',0)
  x1=446;y=513
  stroke([(x1,y),(1225,y)],FAINT,6)
  perc=1+t/length
  trail=x1+int((1225-x1)*clip(perc))
  if perc>0:stroke([(x1,y),(trail,y)],BLUE,6)
  circle(trail,y,6,HI)
  tx(640,640,'想一想，哪条线索能排除其他选项？',31,CARE,1100,'m',0)
 else:
  ico('lightbulb',67,513,31,HI)
  tx(96,513,'选 '+'ABC'[idx],29,HI,96,'l')
  if t>=.166:
   stroke([(186,513),(230,513)],BLUE,3)
   if t>=.33:
    tx(257,513,u['clue'],32,FG,914,'l')
    ico('bookmark',1204,513,27,CARE)
  if cap:tx(640,641,cap,36,FG,1145,'m',0)
  if not u['caption'] and t>=.33:
   sz,lines=split_fit(boardnotes[u['code']],33,1145)
   assert 1<=len(lines)<=2
   for j,label in enumerate(lines):tx(640,641+((j-(len(lines)-1)*.5)*45),label,sz,FG,1149,'m',0)
 return art.im.copy()
def frames(m,hq):
 n=m['n']
 for j,u in enumerate(m['items'],1):
  fi,a,b=u['start'],u['reveal'],u['stop']
  pts=set(range(fi,a,(2 if hq else 6)))|{fi,a,a+2,a+4,b-1}
  pts|=set(range(a,b,24))
  pts|={int(math.ceil(t*F-1e-7))for tup in u['caption']for t in tup[:2]if t*F<b}
  for f in sorted(pts):
   assert fi<=f<b
   cap=next((s for x,y,s in u['caption'] if x-1e-9<=f/F<y-1e-9),'')
   yield f,board(n,j,u,(f-a)/F,cap),f==fi
def picture(m):
 n=m['n']
 for j,u in enumerate(m['items'],1):
  for suffix,t,c in [('q',-2.92,''),('a',2.2,max([x[2]for x in u['caption']]or[''],key=len))]:
   im=board(n,j,u,t,c)
   im.resize((800,450),Image.Resampling.LANCZOS).save(pout/(u['code']+suffix+'.png'))
def video(n,hq=False,size=960,crf=32,rate=26.5):
 m=plan(n);stem=f'c{n}';folder=root/('hq'if hq else 'web')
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
 sp.run(['ffmpeg','-nostdin','-v','error','-y','-i',str(tmp),'-i',str(work/(stem+'.wav')),'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-ar','32000'if hq else '24000','-b:a',str(rate)+'k','-metadata','title=高项考点辨析 · '+m['title'],'-metadata','artist=知序 · 软考高级研习室','-metadata','comment=原创练习 · 普通话合成讲解 · 请在揭晓前作答','-metadata:s:a:0','language=zho','-metadata:s:a:0','handler_name=普通话讲解','-movflags','+faststart',str(dest)],check=True)
 k=len(m['items']);a=round(sum(s['duration']for s in m['parts']),2);b=dest.stat().st_size;d=tmp.stat().st_size
 print(n,'offline'if hq else 'web',count,m['seconds'],a,k,d,b,round(d/k),round(b/k),'x429',round(b*429/k/1e6,2),flush=True)
 tmp.unlink()
def episode(n):
 if 'probe'in sys.argv:return picture(plan(n))
 if 'audio'in sys.argv:return plan(n)['seconds']
 if 'web' in sys.argv:video(n)
 if 'hq' in sys.argv:video(n,True,1280,23,64)
if __name__=='__main__':
 from multiprocessing import get_context
 gs=list(map(int,[s for s in sys.argv if s.isdigit()]))
 with get_context('fork').Pool(3,maxtasksperchild=4)as pool:pool.map(episode,gs,chunksize=1)
