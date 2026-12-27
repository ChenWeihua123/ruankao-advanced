from pathlib import Path
import json,math,re,wave,subprocess as sp,sys,numpy as np
d=Path('deep')
out=Path('/workspace/sites/ke-du/dist/deep')
out.mkdir(exist_ok=True)
a=d/'audio'
M=4000
R=48000
scripts=[json.loads(s) for s in open('deep/jobs.jsonl')]
titles=json.load(open(d/'titles.json'))
res=[];size=0;low=1
for n,j in enumerate(scripts,1):
 src=a/f'n{n}.wav';z=json.load(open(a/f'z90.{n}.json'))
 assert src.stat().st_mtime<= (a/f'z90.{n}.json').stat().st_mtime
 with wave.open(str(src),'rb')as w:
  assert w.getframerate()==R and w.getnchannels()==1 and w.getsampwidth()==2
  m=w.getnframes();x=np.frombuffer(w.readframes(m),dtype='<i2')
 frames=math.ceil(m/M)+5
 y=np.pad(x,(M,M*frames-M-m))
 path=a/f'i{n}.wav'
 with wave.open(str(path),'wb')as f:
  f.setparams((1,2,R,len(y),'NONE','not compressed'));f.writeframes(y.tobytes())
 file=out/f'n{n}.m4a'
 sp.run(['ffmpeg','-loglevel','error','-y','-i',str(path),'-map','0:a','-map_metadata','-1','-c:a','aac','-ar','24000','-ac','1','-b:a',(sys.argv[1]if len(sys.argv)>1 else '24k'),'-movflags','+faststart',str(file)],check=True)
 size+=file.stat().st_size
 raw=sp.check_output(['ffmpeg','-v','error','-i',str(file),'-af','aresample=48000','-f','f32le','pipe:1'])
 waveback=np.frombuffer(raw,dtype='<f4')
 assert abs(len(waveback)-len(y))<2304
 common=min(len(y),len(waveback))
 cor=np.corrcoef(y[:common],waveback[:common])[0,1];low=min(cor,low)
 assert cor>.85,(n,cor)
 assert float(np.max(np.abs(waveback)))<1,(n,np.max(np.abs(waveback)))
 text=z["target"].replace("它们怎样互相","它们怎么样互相")
 assert len(re.sub('[^一-鿿]','',text))==len(z["ts"]),(n,text,z['text'])
 rows=[];idx=0
 for r in j['rows']:
  t=r['text'].replace("它们怎样互相","它们怎么样互相")
  # split only overly wide cues by the clearest clause boundary
  if len(t)>20:
   k=min([i+1 for i,c in enumerate(t[:-1]) if c in '，？！。']or [0],key=lambda i:abs(i-len(t)/2))
   parts=[t[:k],t[k:]]if k>=6 and len(t)-k>=6 else[t]
  else:parts=[t]
  for r0 in parts:
   rows.append([0 if idx==0 else round(z["ts"][idx]*12),r0])
   idx+=len(re.sub('[^一-鿿]','',r0))
 for ab,tt in zip(rows,rows[1:]+[[frames]]):
  assert tt[0]-ab[0]>=13, (n,ab,tt)
 res.append([titles[n-1],frames,rows])
(d/'intro.json').write_text(json.dumps(res,ensure_ascii=False,separators=(',',':')))
print('Introductions',len(res),sum(z[1] for z in res)/12,'s,',sum(len(z[2]) for z in res),'CC,',size,'bytes, min decoded correlation',round(low,4))
