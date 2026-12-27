"""Check decoded on-site Mandarin sections, with leading/trailing ambience and all joins."""
from pathlib import Path
import subprocess as sp, json, sys, base64, io, wave
import numpy as np
R=16000;F=12
for k in map(int,sys.argv[4:]):
 base=Path('exercise')
 name='e'+str(k)
 size,speed,v=sys.argv[1:4]
 a=json.loads((base/'work'/(name+'.json')).read_text())
 x=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-nostdin','-i',str(base/v/(name+'.mp4')),'-map','0:a:0','-ar',str(R),'-ac','1','-f','s16le','-']),dtype='<i2')
 # Use MP4, listening from just before answer to after last caption.
 import os
 ts=a['items'][int(os.getenv('smlo','0')):int(os.getenv('smhi','0'))or None]
 for j in range(0,len(ts),int(size)):
  subset=ts[j:j+int(size)];buf=[]
  for q in subset:
   p=q['caption'][0][0];t=q['caption'][-1][1]
   begin=int((p-.24)*R)
   end=int((t+.27)*R)
   buf.append(x[begin:end])
  b=sp.check_output(['ffmpeg','-v','error','-f','s16le','-ac','1','-ar',str(R),'-i','pipe:0','-af','atempo='+speed+',aresample=12000','-f','s16le','pipe:1'],input=np.concatenate(buf).tobytes())
  f=io.BytesIO()
  with wave.open(f,'wb')as w:
   w.setparams((1,2,12000,len(b)//2,'NONE','not compressed'));w.writeframes(b)
  if 'small'in __import__('os').environ:
   body=sp.check_output(['ffmpeg','-v','error','-i','pipe:','-c:a','libmp3lame','-b:a','40k','-f','mp3','pipe:'],input=f.getvalue())
  else:body=f.getvalue()
  print(subset[0]['code']+'–'+subset[-1]['code'],len(b)/24000,base64.b64encode(body).decode('utf-8'))
