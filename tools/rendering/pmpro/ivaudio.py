"""One timebase drives the classroom, its animated board, offline film and subtitle files."""
from ivproc import *
import ilproc
import subprocess as sp,hashlib
from fractions import Fraction
import random,shutil
video=root/'hq'
online=root/'web'
audio=root/'mix'
for d in (audio,online,video):d.mkdir(exist_ok=True)
refs=read(root/'target.json')
stories=read(root/'bridges.json')
figures=read(root/'figures.json')
units={u['code']:u for u in leaves}
answers=[0]*25+[1]*24
random.Random(3255).shuffle(answers)
labels=['输入','工具与技术','输出']
def tag(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def savewav(dest,data):
 assert np.max(abs(data))<.95
 with wave.open(str(dest),'wb')as f:
  f.setparams((1,2,R,len(data),'NONE','not compressed'))
  f.writeframes(np.round(data*32767).astype('<i2').tobytes())
def clean(s):return re.sub('[【】]','',s)
def need(s,slow=1):
 width=sum(1 if '\u4e00'<=c<='\u9fff' else .6 if c.isdigit() or c.isalpha() else .25 if c==' ' else .83 for c in s)
 return round(max(5.45,.92+slow*width/5.65)*F)

def cols(p):
 return [[l for l in p['lines']if l['id'].split('.')[1]==str(j+1)]for j in range(3)]
def stage(k):
 return ['情境判断','参考选择','案例推演','过程路线'][k]if k<4 else ['输入','工具与技术','输出'][k-4] if k<7 else '回顾'
def plan(n):
 m=refs[n-1];code=m['id'];p=read(root/'data'/(code+'.json'))
 # Only edited, verified transcripts are exported.
 p.pop('voices')
 p.update(name=m['title'],chapter=m['n'],section=m['section'],ref=m['ref'],table=m['table'],tablePage=m['tablePage'],idx=answers[n-1],**stories[code])
 p['figure']=figures[code]
 assert code==p['id']and p['num']==n and p['decision'][-1]=='？'
 assert len(m['items'])==3 and len(m['codes'])==3
 for j,col in enumerate(cols(p)):
  u=units[m['codes'][j]]
  assert [l['title']for l in col]==m['items'][j]==u['items'],code
  for i,l in enumerate(col):
   assert l['id']==f"{code}.{j+1}.{i+1}"and l['p']>=u['page']and l['p']<=l['q']<=u['end'],(code,l,u['end'])
   assert l['answer'].count('【')==l['answer'].count('】')==1 and l['hint'] and l['title'] not in l['hint']
  assert 1<=p['anchors'][j][0]<=len(col)
 out=[];subs=[];captions=[];clips=[];f=0
 tgap=round(.245*R)
 chunks=[np.zeros(tgap)]
 for ix,(num,read_items) in enumerate([(n*2-1,items),(n*2,items),(n,ilproc.items)]):
  take=read_items(num)
  start=f;offset=sum(map(len,chunks));local=[];blocks=[]
  for j,(samples,txt,ss,t,loc) in enumerate(take):
   if j:blocks.append(np.zeros(round(.134*R)))
   now=sum(map(len,blocks))
   for x,y,c in ss:
    assert -.0001<=x<y and y-x>=.48 and y<=len(samples)/R+.001 and c and len(c)<=26,(code,x,y,c)
    local.append([round(x+now/R,3),round(y+now/R,3),c])
   assert ''.join(r[2] for r in ss)==txt
   clips.append(dict(num=num,code=code,offset=round((offset+now)/R,5),clip=t,start=round(loc,5),label=txt,sec=round(len(samples)/R,5)))
   blocks.append(samples)
  length=sum(map(len,blocks))
  if blocks:chunks.extend([*blocks,np.zeros(tgap*2)])
  rel=6
  assert length>=R or ix==2
  v=round(offset/R,5)if length else 0
  for x,y,c in local:
   subs.append([round((start+rel)/F+x,3),round((start+rel)/F+y,3),c])
   captions.append([round(v+x,3),round(v+y,3),c])
  duration=rel+math.ceil(length/FR)+13
  if ix==0:
   first=start+max(duration-5,need(p['decision'],1.05))
   second=first+need(p['yes']+p['no'],1.01)
   stop=second+5*F
   ticks=[start,first,second,stop]
  elif ix==1:
   stop=start+max(duration,need(p['why']+p['yes'],1.1))
   ticks=[start,stop]
  else:
   stop=start+max(duration,need(p['figure'][1]+''.join(l+v for l,v,a in p['figure'][2]),1.07),10*F)
   ticks=[start,stop]
  out.append(dict(key=['case','answer','view'][ix],t=ticks,index=ix,name=stage(ix),v=v,length=round(length/R,5),subs=local))
  assert not local or local[-1][1]+1.54<=(stop-start)/F+.001
  f=stop
 def board(key,ix,name,t,j=None):
  out.append(dict(key=key,t=t,index=len(out),name=name,v=0,length=0,subs=[],cm=ix,row=j))
 sec=need(''.join(s for k,s in p['anchors'])+''.join(col[k-1]['title']for col,(k,s)in zip(cols(p),p['anchors'])),1.09)
 d=max(sec,11*F)
 board('chain',3,stage(3),[f,f+d]);f+=d
 for j,l in enumerate(p["lines"]):
  cat=int(l["id"].split('.')[1]);hint=need(l['hint'],1.04)+F;show=need(l['title']+clean(l['answer']),1.05)
  tags=need('、'.join(l['tags']),.87) if l['tags'] else 0
  delay=show+max(0,tags-32)
  t=[f,f+hint,f+hint+delay]
  board(l['id'][4:].replace('.','-'),3+cat,labels[cat-1]+'    '+l["title"],t,j)
  f=t[-1]
 sec=need(''.join(s for k,s in p['anchors']),1.06)
 board('test',7,'回顾与复述',[f,f+sec+4*F,f+sec+12*F]);f+=sec+12*F
 info=dict(n=n,name=p['name'],items=out,lesson=p,seconds=round(f/F,4),frames=f,voice=round(sum(o['length']for o in out),4),
           offsetStart=.5,clips=clips,subs=subs,captions=captions,parts=sum(bool(o['length'])for o in out))
 assert out and info['parts']>=2 and len(subs)>=info['parts']
 speech=np.concatenate(chunks);info['samples']=len(speech)
 savewav(audio/f'p{n}.wav',speech)
 write(audio/f'p{n}.json',info)
 (audio/f'p{n}.srt').write_text(srtstr(captions),encoding='utf-8-sig')
 (video/f'p{n}.srt').write_text(srtstr(subs),encoding='utf-8-sig')
 return info
def muxtrack(info,rate=26,folder=online):
 n=info['n'];folder.mkdir(exist_ok=True,parents=True)
 src=audio/f'p{n}.wav';m4a=folder/f'p{n}.m4a'
 sp.run(['ffmpeg','-nostdin','-loglevel','error','-y','-i',str(src),'-c:a','aac','-ar','24000','-ac','1','-b:a',str(rate)+'k','-metadata','title=过程拆解 · '+str(n)+' '+info["name"],'-metadata','artist=知序 · 软考高级研习室','-metadata','comment=普通话合成讲解 · 配套教师提示音轨','-metadata:s:a:0','language=zho','-metadata:s:a:0','handler_name=普通话讲解','-movflags','+faststart',str(m4a)],check=True)
 return m4a.stat().st_size
def share(info):
 return [info['lesson'],info['frames'],info['voice'],[[o['key'],o['t'],o['v'],o['length'],o['subs']]for o in info['items']]]
def publish(site=False):
 full=[read(audio/f'p{n}.json')for n in range(1,50)]
 assert sum(len(i["lesson"]["lines"])for i in full)==667
 assert sum(len(i["items"])for i in full)==912
 data=[share(i)for i in full]
 js((DIST/'data' if site else root)/'weave.js','pmWeaveSource',data)
 if site:
  dest=DIST/'weave'
  dest.mkdir(exist_ok=True)
  for info in full:
   n=info['n'];assert info['parts']>=2
   for a in [online/f'p{n}.m4a',audio/f'p{n}.srt']:shutil.copyfile(a,dest/a.name)
 print({k:round(sum(o[k]for o in full),4) for k in ('parts','voice','frames','seconds')},'subs',sum(len(o['subs'])for o in full),'js',len(encode(data).encode()),'audio',sum(p.stat().st_size for p in online.glob('*.m4a')))
def build(n):
 m=plan(n);b=muxtrack(m,float(os.getenv('ARATE','26')))
 print(n,len(m['items']),m['parts'],len(m['subs']),m['voice'],m['seconds'],b,flush=True)
if __name__=='__main__':
 if 'share'in sys.argv:publish('site'in sys.argv)
 else:
  from multiprocessing import get_context
  ns=[int(c)for c in sys.argv if c.isdigit()]
  if 'all'in sys.argv:ns=list(range(1,50))
  with get_context('fork').Pool(2,maxtasksperchild=4)as pool:pool.map(build,ns,chunksize=1)
