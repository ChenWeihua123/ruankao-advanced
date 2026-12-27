from build import *
import subprocess as sp, sys, wave, numpy as np, os, io, math,hashlib
from quality import recognize, norm, ratio
import time
root=Path('work/checked');root.mkdir(exist_ok=True)
wav=Path('work/listen');wav.mkdir(exist_ok=True)
freq=16000
def qa(g,force=False):
 src=LESSONS/(g.replace('.','-')+'.mp4')
 data=Path('work/'+g+'.json');f=read(data)
 meta=root/(g+'.json')
 target=wav/g;target.mkdir(exist_ok=True)
 a=hashlib.sha256(src.read_bytes()).hexdigest();b=hashlib.sha256(data.read_bytes()).hexdigest()
 if meta.exists()and not force and read(meta)['hash']==[a,b]:return read(meta)
 assert src.is_file()
 args=['ffmpeg','-nostdin','-hide_banner','-v','error','-xerror','-threads','2','-i',str(src),'-vn','-ac','1','-ar',str(freq),'-f','f32le','pipe:1','-map','0:v','-an','-f','null','-']
 buf=sp.check_output(args)
 x=np.frombuffer(buf,dtype='<f4')
 assert abs(len(x)/freq-f['length']/f['fps'])<.045,(g,len(x))
 assert f['subs'] and all(s[1]-s[0]>.35 and len(s[2])<=29 and s[0]>=0 and s[1]<=len(x)/freq+.01 for s in f['subs']),g
 block=[];secs=0;units=[];runs=[];stats=[];weak=[]
 silent=np.ones(len(x),dtype=bool)
 for u in f['units']:
  start=u['start']/f['fps'];end=u['end']/f['fps']
  lo=u['parts'][0]['fromTime']-.22;hi=u['parts'][-1]['fromTime']+u['parts'][-1]['duration']+.24
  assert lo>=start-.002 and hi<end
  L=round(lo*freq);H=round(hi*freq)
  y=x[L:H];units.append((u['code'],secs,len(y)/freq));secs+=len(y)/freq;block.append(y)
  record=''.join(p['label']for p in u['parts']);merged=''.join(s[2]for s in f['subs']if start<=s[0]<end)
  assert merged==record,(u['code'],merged,record)
  speech=recognize(y)
  sim,dist=ratio(norm(record),norm(speech[0]))
  if sim<.98:weak.append([u['code'],round(sim,3),dist,speech[0],record])
  for p in u['parts']:
   at1=round(p['fromTime']*freq);at2=at1+round(p['duration']*freq)
   silent[at1-850:at2+850]=False
   active=x[at1:at2];pk=float(max(abs(active)));rm=float(np.sqrt((active*active).mean()))
   assert .012<rm<.28 and pk<1 and np.isfinite(rm),(g,p['k'],pk,rm)
   stats.append([p['k'],round(pk,4),round(rm,4)])
  runs.append([u['code'],round(sim,4),len(norm(record)),round((hi-lo)-.46,3)])
 quiet=float(max(abs(x[silent])))
 assert quiet<.003,(g,quiet)
 x2=sp.check_output(['ffmpeg','-nostdin','-v','error','-f','f32le','-ar','16000','-ac','1','-i','pipe:0','-af','atempo=1.34','-ar','12000','-ac','1','-f','s16le','pipe:1'],input=np.concatenate(block).tobytes())
 # Use overlapping listening copies to check through to the last join. No copy is included in the site.
 cuts=[];t=0
 while t<len(x2):
  m=target/('%03d.wav'%len(cuts));z=x2[t:t+round(9.84*24000)]
  with wave.open(str(m),'wb') as out:
   out.setnchannels(1);out.setsampwidth(2);out.setframerate(12000);out.writeframes(z)
  ids=[k for k,s,d in units if s<(t+len(z))/24000*1.34 and s+d>=t/24000*1.34]
  cuts.append([m.as_posix(),ids]);t+=len(z)
  if t<len(x2):t-=9600
 info=dict(g=g,hash=[a,b],weak=weak,stats=stats,quiet=round(quiet,7),runs=runs,cuts=cuts,length=len(x)/freq,lines=len(f['subs']))
 write(meta,info);print('CHECK',g,len(runs),'clips',len(weak),'check text',len(cuts),'windows',flush=True)
 return info
if __name__=='__main__':
 gs=[g for g in groups if g in sys.argv or g.split('.')[0]in sys.argv or 'all'in sys.argv]
 reports=[qa(g,'--force'in sys.argv) for g in gs]
 print('Films',len(gs),'shots',sum(len(x['runs'])for x in reports),'parts',sum(len(x['stats']) for x in reports),'captions',sum(x['lines'] for x in reports),'time',sum(x['length']for x in reports))
 print('Mean speech match',np.mean([u[1] for x in reports for u in x['runs']]))
 print('Max quiet signal',max(x['quiet'] for x in reports),'peak',max(y[1]for x in reports for y in x['stats']))
 print('duration of speech',sum(u[3]for x in reports for u in x['runs']))
