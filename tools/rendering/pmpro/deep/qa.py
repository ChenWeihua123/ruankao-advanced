from film import *
from hashlib import sha256
from scipy.signal import resample_poly
def verify(n):
 p=load(n);src=out/f'j{n}.mp4';sub=out/f'j{n}.srt';file=site/'deep'/f'n{n}.m4a'
 assert sub.read_bytes()==(plans/f'{n}.srt').read_bytes()
 frames=verif(p,src)
 # Test timed source audio after mux with 1/12 second accuracy and check all scene boundaries.
 cmd=['ffmpeg','-threads','1','-v','error','-nostdin','-i',str(src),'-map','0:a','-ac','1','-ar','24000','-f','s16le','pipe:1']
 stats=[]
 with sp.Popen(cmd,stdout=sp.PIPE)as h:
  for o in p['items']:
   buf=h.stdout.read(4000*o['len'])
   assert len(buf)==o['len']*4000,(n,o['key'],len(buf),o['len'])
   dat=np.frombuffer(buf,'<i2').astype('f4')
   if o['kind']=='intro':
    j=D/'audio'/f'j{n}.wav'
    sp.run(['ffmpeg','-threads','1','-v','error','-y','-i',str(src),'-t',str(o['len']/12+2.8),'-map','0:a','-ac','1','-ar','48000',str(j)],check=True)
   if o['kind']in ('end','card')or o['key']=='q11-3-1':
    assert abs(dat[1800:-1800]).max()<4,(n,o['key'],abs(dat[1800:-1800]).max())
    continue
   raw=np.frombuffer(pcm(o),'<i2').astype('f4')
   ref=resample_poly(raw,1,2);r=np.linalg.norm(ref);test=np.linalg.norm(dat)
   assert r>0 and test>0
   sim=np.dot(dat,ref)/(r*test)
   assert sim>.935 and .89<test/r<1.12,(n,o['key'],sim,test/r)
   peak=float(abs(dat).max()/32768.0)
   stats.append([o['key'],round(float(sim),5),round(float(test/r),4),round(peak,4)])
  size=len(h.stdout.read());assert not h.wait() and size<4000,size
 with av.open(str(src))as f:
  v=f.streams.video[0];v.cctx.thread_count=1
  wanted={o['start']:o['key'] for o in p['items']}
  selected={};pic_count=0
  for frame in f.decode(video=0):
   tick=frame.pts*v.time_base*12;pic_count+=1
   assert tick.denominator==1
   if tick in wanted:
    k=wanted.pop(tick)
    if k in ['intro','end','p348','u1-1-1','q11-3-1','u10-7-2','q10-9','u26-1','u18-3-2']:
     frame.to_image().resize((768,432),Image.Resampling.LANCZOS).save(still/f'v{n}-{k}.png')
  assert pic_count==frames and not wanted,(pic_count,frames,wanted)
 digest=lambda f:sha256(f.read_bytes()).hexdigest()
 data={'n':n,'frames':frames,'ticks':p['ticks'],'stats':stats,'cc':len(p['cues']),'secs':p['ticks']/12,'size':src.stat().st_size,'mp4':digest(src),'srt':digest(sub),'intro':digest(file)}
 (D/f'qa{n}.json').write_text(json.dumps(data))
 print(n,len(stats),min(t[1]for t in stats),max(t[3]for t in stats),frames,'OK',flush=True)
def aggregate():
 rows=[json.loads((D/f'qa{n}.json').read_text())for n in range(1,27)];stats=[x for r in rows for x in r['stats']]
 assert len(stats)==883 and sum(r['cc']for r in rows)==4153
 assert sum(r['ticks']for r in rows)==774674
 print('total secs',sum(r['secs']for r in rows),'frames',sum(r['frames']for r in rows),'bytes',sum(r['size']for r in rows),'min similarity',min(t[1]for t in stats),'max peak',max(t[3]for t in stats))
 (D/'qa.json').write_text(json.dumps(rows))
if __name__=='__main__':
 for s in sys.argv[1:]:
  if s.isdigit():verify(int(s))
  if s=='all':aggregate()
