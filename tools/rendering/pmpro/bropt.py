from pathlib import Path
import json,hashlib,subprocess as sp,numpy as np,os,sys,av
from concurrent.futures import ThreadPoolExecutor
old=Path('/workspace/sites/ke-du/dist/series')
new=Path('bridge/test')
read=lambda p:json.loads(Path(p).read_text())
digest=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
def scan(p):
 with av.open(str(p))as a:
  video,track=a.streams
  assert video.codec_context.name=='h264'and track.codec_context.name=='aac'and track.metadata['language']=='zho'
  assert video.start_time==0==track.start_time
  vi=[];hv=hashlib.sha256();ha=hashlib.sha256()
  for k in a.demux():
   if k.pts==None:continue
   if k.stream==video:
    hv.update(bytes(k));vi.append((k.pts*video.time_base,k.is_keyframe))
   else:ha.update(bytes(k))
  assert len(vi)==video.frames and len(vi)>1
  return ([video.duration*video.time_base,vi,hv.hexdigest()],ha.hexdigest(),float(track.duration*track.time_base))
def decode(p,rate):
 return np.frombuffer(sp.check_output(['ffmpeg','-v','error','-xerror','-nostdin','-threads','1','-i',str(p),'-vn','-ac','1','-ar',str(rate),'-f','f32le','pipe:1']),dtype='<f4')
def score(a,b,lines,r):
 assert len(a)>=len(b)-r*.025 and max(np.max(a),-np.min(a))<1
 vals=[]
 for t in lines:
  i,j=[round(w*r) for w in (t['fromTime'],t['fromTime']+t['duration'])]
  x=a[i:j];y=b[i:j]
  vals.append(float((x*y).sum()/np.sqrt((x*x).sum()*(y*y).sum())))
 return vals
def prep(task):
 v,rows=task
 g=v['g'];fname=g.replace('.','-')+'.mp4';p=old/fname
 src=Path('work')/(g+'.wav')
 assert v['hash']==digest(p)
 data=read(src.with_suffix('.json'))
 vchk,atag,dur=scan(p)
 assert atag==v['sound'] and abs(dur-v['duration'])<=.023 and abs(float(vchk[0])-v['duration'])<.0005
 parts=[t for o in data['units']for t in o['parts']]
 assert len(parts)==v['parts']
 y=decode(src,16000)
 base=score(decode(p,16000),y,parts,16000)
 assert abs(min(base)-v['correlation'])<.0001,(g,base,v['correlation'])
 ret=[]
 for sr,kb in rows:
  d=new/f'{sr}-{kb}';d.mkdir(exist_ok=True,parents=True);dest=d/fname
  out=dest.with_suffix('.json')
  if out.exists()and digest(dest)==read(out)['hash']:
   ret.append(read(out));continue
  sp.run(['ffmpeg','-nostdin','-loglevel','error','-xerror','-y','-threads','1','-i',str(p),'-i',str(src),'-map','0:v:0','-map','1:a:0','-map_metadata','0','-map_chapters','0','-c:v','copy','-c:a','aac','-ar',str(sr*1000),'-b:a',str(kb)+'k','-metadata:s:a:0','language=zho','-metadata:s:a:0','handler_name=普通话讲解','-movflags','+faststart',str(dest)],check=True)
  vi,a,duration=scan(dest)
  assert vi==vchk and abs(duration-v['duration'])<.023
  z=score(decode(dest,16000),y,parts,16000)
  r=dict(v,origin=v['hash'],sound=a,hash=digest(dest),size=dest.stat().st_size,saving=v['size']-dest.stat().st_size,sr=sr,kb=kb,correlation=min(z),mean=float(np.mean(z)),loss=float(np.mean(np.array(base)-z)),worst=float(max(x-y0 for x,y0 in zip(base,z))))
  out.write_text(json.dumps(r));ret.append(r)
 print(g,len(parts),round(min(base),5),[(v['sr'],v['kb'],round(v['saving']/1e3),round(v['correlation'],4),round(v['loss'],4))for v in ret],flush=True)
 return ret
if __name__=='__main__':
 prev=read('board/merged.json')
 test='test'in sys.argv
 rows=[(24,40),(24,36),(32,36),(24,32)]if test else[(24,36)]
 if len(sys.argv)>2:rows=[tuple(map(int,x.split('-')))for x in sys.argv[2:]]
 choices=[(t,rows)for t in prev if not test or t['g']in ['1.1','2.1','6.4','8.4','10.7','14.5','18.6','19.1','21.2','24.1','26.1']]
 with ThreadPoolExecutor(3)as pool:result=list(pool.map(prep,choices))
 for j,p in enumerate(rows):
  data=[r[j]for r in result]
  print('SUMMARY',p,{key:round(float(f([o[key]for o in data])),5)for key,f in [('size',sum),('saving',sum),('correlation',min),('loss',np.mean),('worst',max)]},flush=True)
