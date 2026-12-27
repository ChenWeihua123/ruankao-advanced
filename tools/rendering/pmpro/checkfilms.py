from casefilms import *
import hashlib
from concurrent.futures import ThreadPoolExecutor
import io,tempfile
def checksum(p):return hashlib.sha256(p.read_bytes()).hexdigest()
listen=root/'listen';listen.mkdir(exist_ok=True)
def analyse(n):
 m=read(store/f'{n}.json');sc=m['scenes'];secs=m['seconds'];subs=m['subs'];voices=m['speech'];length=m['length']
 assert abs(secs*F-length)<.01
 assert len(sc)==13 and len(m['questions'])==3
 srt=root/f'film{n}.srt';orig=root/f'film{n}.mp4';web=root/'web'/orig.name;wav=store/f'{n}.wav'
 assert srt.read_text(encoding='utf-8-sig').strip()==srtstr(subs).strip()
 assert all(0<=a<b<=secs and b-a>.33 and len(t)<32 for a,b,t in subs)
 assert all(b<=a for (_,b,t),(a,c,v)in zip(subs,subs[1:]))
 assert ''.join(t for a,b,t in subs)==''.join(s for k,s,a,b in voices)
 assert [s['kind'] for s in sc]==['story']+['ask','film','film','review']*3
 for j,q in enumerate(m['questions']):
  aa=[q['at']]+[p[0]for p in q['topics']]+[q['review']]
  assert len(aa)==4 and q['explain']==aa[1] and all(abs(a-sc[4*j+1+i]['start']/F)<1e-3 for i,a in enumerate(aa))
  assert sc[4*j+1]['plot']==setting(n)[1][j][0]and sc[4*j+4]['plot']==setting(n)[1][j][1]
 for k,s,a,duration in voices:
  assert any(ss['start']/F<=a<a+duration<=ss['stop']/F for ss in sc if ss['kind']=='film')
 # Check original and compressed copies, all frames and all audio samples.
 def decode(p,vid=True):
  b=sp.check_output(['ffmpeg','-nostdin','-v','error','-xerror','-threads','1','-i',str(p),'-map','0:a','-ac','1','-ar','16000','-f','f32le','pipe:1']+(['-map','0:v','-an','-threads','1','-fps_mode','vfr','-f','null','-']if vid else[]))
  return np.frombuffer(b,dtype='<f4')
 def verify(p):
  with av.open(str(p))as a:
   v,au=a.streams
   assert v.codec_context.name=='h264' and au.codec_context.name=='aac' and v.codec_context.width==1280 and v.codec_context.height==720 and au.metadata['language']=='zho'
   assert abs(v.duration*v.time_base-secs)<.001 and abs(au.duration*au.time_base-secs)<.006 and not au.start_time and not v.start_time
   key=set();indices=set();last=-1
   for pkt in a.demux(v):
    if pkt.pts is None:continue
    index=round(pkt.pts*v.time_base*F)
    assert last<index<=last+3*F
    last=index;indices.add(index)
    if pkt.is_keyframe:key.add(index)
   assert last==length-1 and len(indices)==v.frames
   for s in sc:
    assert s['start'] in indices
    if s['kind']in('story','ask'):assert s['start']in key
   for a,b,t in subs:
    assert math.ceil(a*F)in indices,(p,a,t)
  return decode(p)
 x=verify(web);y=verify(orig);z=decode(wav,False)
 assert np.array_equal(x,y) and abs(len(x)/16000-secs)<.04 and max(abs(x.max()),abs(x.min()))<1
 ratios=[];used=[];pad=4050
 for k,s,a,duration in voices:
  st=round(a*16000);en=round((a+duration)*16000)
  v=x[st:en];w=z[st:en];corr=float((v*w).sum()/np.sqrt((v*v).sum()*(w*w).sum()))
  assert corr>.958,(n,k,corr)
  ratios.append(corr)
 for ss in sc:
  lo=round(ss['start']/F*16000);hi=round(ss['stop']/F*16000)
  if ss['kind']=='film':used.extend([x[lo:hi]])
  else:
   silent=x[lo:hi];assert abs(silent).max()<.005
   used.append(silent[:pad])
 track=np.concatenate(used)
 audio=sp.check_output(['ffmpeg','-v','error','-f','f32le','-ar','16000','-i','pipe:0','-af','atempo=1.28','-ar','12000','-f','s16le','pipe:1'],input=track.astype('<f4').tobytes())
 paths=[]
 with tempfile.TemporaryDirectory()as td:
  for j,a in enumerate(range(0,len(audio),9*24000)):
   fn=f'{n}.{j}.wav'
   segment=audio[a:a+235200];dest=listen/fn
   with wave.open(str(Path(td)/fn),'wb')as f:
    f.setnchannels(1);f.setsampwidth(2);f.setframerate(12000);f.writeframes(segment)
   dest.write_bytes((Path(td)/fn).read_bytes())
   paths.append(fn)
   if a+235200>=len(audio):break
 qa=dict(n=n,hash=checksum(web),original=checksum(orig),srt=checksum(srt),wav=checksum(wav),timeline=checksum(store/f'{n}.json'),size=web.stat().st_size,seconds=secs,voiced=sum(d for _,_,a,d in voices),parts=len(voices),subs=len(subs),words=sum(len(t)for _,_,t in subs),chunks=paths,match=min(ratios))
 print(n,web.stat().st_size,round(qa['match'],4),len(paths),flush=True)
 write(store/f'{n}.qa.json',qa);return qa
if __name__=='__main__':
 cols=[int(s)for s in sys.argv[1:]]
 with ThreadPoolExecutor(max_workers=2)as pool:xs=list(pool.map(analyse,cols))
 print(len(xs),{k:sum(u[k]for u in xs)for k in ['size','seconds','voiced','parts','subs','words']})
