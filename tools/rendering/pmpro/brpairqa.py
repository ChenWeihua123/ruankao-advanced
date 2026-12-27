import json,base64
from bropt import *
d=read('bridge/proposed.json')
groups=sorted(d,key=lambda e:e['correlation'])[:4]+sorted(d,key=lambda e:e['worst'])[-6:-3]
segments=[]
for t in groups:
 k=t['g']
 rows=[p for u in read('work/'+k+'.json')['units']for p in u['parts']]
 vid=new/('24-'+str(t['kb']))/(k.replace('.','-')+'.mp4')
 data=decode(vid,16000);orig=decode(Path('work')/(k+'.wav'),16000)
 co=score(data,orig,rows,16000);o=rows[np.argmin(co)]
 at=int(o['fromTime']*16000)
 print(k,round(min(co),5),o['label'][:40])
 segments.extend([orig[at:at+87100],np.zeros(4100,dtype="<f4"),data[at:at+87100],np.zeros(6200,dtype="<f4")])
x=np.concatenate(segments)
Path('bridge/check-codec.mp3').write_bytes(sp.check_output(['ffmpeg','-v','error','-f','f32le','-ac','1','-ar','16000','-i','pipe:0','-af','atempo=1.05','-b:a','60k','-f','mp3','-'],input=x.tobytes()))
