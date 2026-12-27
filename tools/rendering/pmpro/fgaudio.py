"""Build the source-of-truth chapter timings, offline subtitles and a compact online narration track."""
from fgproc import *
import subprocess as sp, hashlib
from fractions import Fraction
from collections import Counter
video=root/'hq'
online=root/'web'
audio=root/'mix'
for d in (audio,online,video):d.mkdir(exist_ok=True)
endings=read(root/'end.json')
standard=read(root/'standard.json')
given=read(root/'given.json')
rows={r[0]:r for n in range(1,25)for r in read(root/f'{n}.json')}
assert len(match)==len(rows)==339 and len(standard)==71
units={u['code']:u for u in leaves}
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
def plan(n,preview=False):
 out=[];subs=[];captions=[];clips=[];f=0
 tgap=round(.245*R)
 chunks=[np.zeros(tgap)]
 for num,m in enumerate(match,1):
  if m['n']!=n:continue
  key=m['id'];row=rows[key];k,unit,title,kind,nodes,note,q,ans,trap=row
  p=m['p'];end=endings.get(key,p);a=clean(ans)
  u=units[unit]
  lo=main[u['section']]['page']if unit.endswith('.1') or unit==u['section'] else u['page']
  assert u['chapter']==n and lo<=p<=u['end'] and m['kind']==('图'if k[0]=='f'else '表') and k==key
  assert all('=' in s for s in nodes)and 2<=len(nodes)<=8 and re.findall(r'【.*?】',ans)
  take=items(num)if not preview else []
  start=f;offset=sum(map(len,chunks));local=[];blocks=[]
  for j,(samples,txt,ss,t,loc) in enumerate(take):
   if j:blocks.append(np.zeros(round(.218*R)))
   now=sum(map(len,blocks))
   for x,y,c in ss:
    assert -.0001<=x<y and y-x>=.48 and y<=len(samples)/R+.001 and c and len(c)<=26,(k,x,y,c)
    local.append([round(x+now/R,3),round(y+now/R,3),c])
   assert ''.join(r[2] for r in ss)==txt
   clips.append(dict(num=num,code=k,offset=round((offset+now)/R,5),clip=t,start=round(loc,5),label=txt,sec=round(len(samples)/R,5)))
   blocks.append(samples)
  length=sum(map(len,blocks))
  if blocks:chunks.extend([*blocks,np.zeros(tgap*2)])
  rel=6
  explain=start+max(round(F*max(8.9,len(nodes)*1.37+1.75)),rel+math.ceil(length/FR)+14)
  prompt=explain+need(note,1.01)
  feedback=prompt+need(q,1.18)+F*2+(need(given[k],1.01)if k in given else 0)
  caution=feedback+need(a,1.04)
  stop=caution+need(trap,1.06)
  f=stop
  v=round(offset/R,4)if length else 0
  for x,y,c in local:
   subs.append([round((start+rel)/F+x,3),round((start+rel)/F+y,3),c])
   captions.append([round(v+x,3),round(v+y,3),c])
  timings=[start,explain,prompt,feedback,caution,stop]
  out.append(dict(key=k,num=num,index=len(out),row=row,p=p,end=end,t=timings,v=v,length=round(length/R,4),subs=local))
  assert not local or local[-1][1]+1.55<=(explain-start)/F+.001
 info=dict(n=n,name=titles[n],items=out,seconds=round(f/F,4),frames=f,voice=round(sum(o['length']for o in out),3),
           offsetStart=.5,clips=clips,subs=subs,captions=captions,parts=sum(bool(o['length'])for o in out))
 if preview:return info
 assert out and info['parts'] and len(subs)>=info['parts']
 speech=np.concatenate(chunks)
 info['samples']=len(speech)
 savewav(audio/f'a{n}.wav',speech)
 write(audio/f'a{n}.json',info)
 (audio/f'a{n}.srt').write_text(srtstr(captions),encoding='utf-8-sig')
 (video/f'a{n}.srt').write_text(srtstr(subs),encoding='utf-8-sig')
 return info
def muxtrack(info,rate=26,folder=online):
 n=info['n'];folder.mkdir(exist_ok=True,parents=True)
 src=audio/f'a{n}.wav';m4a=folder/f'a{n}.m4a'
 sp.run(['ffmpeg','-nostdin','-loglevel','error','-y','-i',str(src),'-c:a','aac','-ar','24000','-ac','1','-b:a',str(rate)+'k','-metadata','title=读图课 · '+str(n)+' '+info["name"],'-metadata','artist=知序 · 软考高级研习室','-metadata','comment=普通话合成讲解 · 配套教师提示音轨','-metadata:s:a:0','language=zho','-metadata:s:a:0','handler_name=普通话讲解','-movflags','+faststart',str(m4a)],check=True)
 return m4a.stat().st_size
def share(info):
 return [info['n'],info['frames'],info['voice'],[[*o['row'],o['p'],o['end'],o['t'],o['v'],o['length'],o['subs']]for o in info['items']]]
def publish(preview=False):
 full=[plan(n,True)if preview else read(audio/f'a{n}.json')for n in titles if n<=24]
 assert sum(len(i['items'])for i in full)==339
 data={'films':[share(i)for i in full],'standards':standard,'given':given}
 js((root if preview else DIST/'data')/'atlas.js','pmAtlasSource',data)
 if not preview:
  dest=DIST/'atlas'
  dest.mkdir(exist_ok=True)
  import shutil
  for info in full:
   n=info['n'];assert info['parts']>0
   for a in [online/f'a{n}.m4a',audio/f'a{n}.srt']:shutil.copyfile(a,dest/a.name)
  print({k:round(sum(o[k]for o in full),3) for k in ('parts','voice','frames','seconds')},'subs',sum(len(o['subs'])for o in full),'bytes',sum(p.stat().st_size for p in dest.glob('*')))
def build(n):
 m=plan(n);b=muxtrack(m,float(os.getenv('ARATE','26')))
 print(n,len(m['items']),m['parts'],len(m['subs']),m['voice'],m['seconds'],b,flush=True)
if __name__=='__main__':
 if 'preview'in sys.argv:publish(True)
 elif 'site'in sys.argv:publish(False)
 else:
  from multiprocessing import get_context
  ns=[int(c)for c in sys.argv if c.isdigit()]
  with get_context('fork').Pool(2,maxtasksperchild=3)as pool:pool.map(build,ns,chunksize=1)
