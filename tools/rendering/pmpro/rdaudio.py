"""One timebase drives the classroom, its animated board, offline film and subtitle files."""
from rdproc import *
import subprocess as sp,hashlib
from fractions import Fraction
import random,shutil
video=root/'hq'
online=root/'web'
audio=root/'mix'
for d in (audio,online,video):d.mkdir(exist_ok=True)
refs=read(root/'lessons.json')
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

def plan(n):
 p=refs[n-1];code=p['id']
 assert p['num']==n and code=='D'+str(n)
 out=[];subs=[];captions=[];clips=[];f=0
 tgap=round(.245*R)
 chunks=[np.zeros(tgap)]
 def step(key,name,base,voice=None,others=None):
  nonlocal f
  take=items(voice) if voice else []
  num=voice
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
  assert length>=R or voice==None
  v=round(offset/R,5)if length else 0
  for x,y,c in local:
   subs.append([round((start+rel)/F+x,3),round((start+rel)/F+y,3),c])
   captions.append([round(v+x,3),round(v+y,3),c])
  duration=rel+math.ceil(length/FR)+13
  t=[start,start+max(base,duration)]
  for v2 in others or []:t.append(t[-1]+v2)
  out.append(dict(key=key,t=t,name=name,index=len(out),v=v,length=round(length/R,5),subs=local))
  assert not local or local[-1][1]+1.54<=(t[1]-start)/F+.001
  f=t[-1]
 step('intro','开场    '+p['title'],need(p['lead'],1.25),n)
 step('map','观察方法',need(p['entry']+p['remember'],1.03))
 for g in p['goals']:
  i=int(g['id'][1:]);ident=g['id'];c=g['calc'];name=ident+'    '+g['title']
  assert g['letters'][g['index']]==0
  step(ident,name,need(c['desc']+g['ask']+g['limit'],1.045),i*2+7)
  step(ident+'q',ident+'    选处置',need(''.join(a[0] for a in g['options']),1.09),None,[F*6])
  step(ident+'a',ident+'    算数据',max(16*F,need(''.join(c['steps']),1.065)),i*2+8)
  step(ident+'v',ident+'    查证据',need(g['fallacy']+g['action']+g['options'][0][0],1.015))
 step('end','回顾与追问',need(p['prompt']+p['connect'],1.06)+F*4,None,[need(p['answer']+p['frame'],1.05)])
 info=dict(n=n,name=p['name'],items=out,lesson=p,seconds=round(f/F,4),frames=f,voice=round(sum(o['length']for o in out),4),
           offsetStart=.5,clips=clips,subs=subs,captions=captions,parts=sum(bool(o['length'])for o in out))
 assert out and info['parts']>=2 and len(subs)>=info['parts']
 speech=np.concatenate(chunks);info['samples']=len(speech)
 savewav(audio/f'd{n}.wav',speech)
 write(audio/f'd{n}.json',info)
 (audio/f'd{n}.srt').write_text(srtstr(captions),encoding='utf-8-sig')
 (video/f'd{n}.srt').write_text(srtstr(subs),encoding='utf-8-sig')
 return info
def muxtrack(info,rate=26,folder=online):
 n=info['n'];folder.mkdir(exist_ok=True,parents=True)
 src=audio/f'd{n}.wav';m4a=folder/f'd{n}.m4a'
 sp.run(['ffmpeg','-nostdin','-loglevel','error','-y','-i',str(src),'-c:a','aac','-ar','24000','-ac','1','-b:a',str(rate)+'k','-metadata','title=绩效推演 · '+str(n)+' '+info["name"],'-metadata','artist=知序 · 软考高级研习室','-metadata','comment=普通话合成讲解 · 配套教师提示音轨','-metadata:s:a:0','language=zho','-metadata:s:a:0','handler_name=普通话讲解','-movflags','+faststart',str(m4a)],check=True)
 return m4a.stat().st_size
def share(info):
 return [info['lesson'],info['frames'],info['voice'],[[o['key'],o['t'],o['v'],o['length'],o['subs']]for o in info['items']]]
def publish(site=False):
 full=[read(audio/f'd{n}.json')for n in range(1,9)]
 assert sum(len(i["lesson"]["goals"])for i in full)==39
 assert sum(len(i["items"])for i in full)==180
 data=[share(i)for i in full]
 js((DIST/'data' if site else root)/'board.js','pmBoardSource',data)
 if site:
  dest=DIST/'board'
  dest.mkdir(exist_ok=True)
  for info in full:
   n=info['n'];assert info['parts']>=2
   for a in [online/f'd{n}.m4a',audio/f'd{n}.srt']:shutil.copyfile(a,dest/a.name)
 print({k:round(sum(o[k]for o in full),4) for k in ('parts','voice','frames','seconds')},'subs',sum(len(o['subs'])for o in full),'js',len(encode(data).encode()),'audio',sum(p.stat().st_size for p in online.glob('*.m4a')))
def build(n):
 m=plan(n);b=muxtrack(m,float(os.getenv('ARATE','30')))
 print(n,len(m['items']),m['parts'],len(m['subs']),m['voice'],m['seconds'],b,flush=True)
if __name__=='__main__':
 if 'share'in sys.argv:publish('site'in sys.argv)
 else:
  from multiprocessing import get_context
  ns=[int(c)for c in sys.argv if c.isdigit()]
  if 'all'in sys.argv:ns=list(range(1,9))
  with get_context('fork').Pool(2,maxtasksperchild=4)as pool:pool.map(build,ns,chunksize=1)
