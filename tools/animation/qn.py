from pathlib import Path
import shutil
import os
import numpy as np
import sys,json
import wave
from prep import *
sys.path.insert(0,'speech-tools')
import parselmouth as pm
def med(x,rate=48000):
 y=pm.Sound(x,sampling_frequency=rate).to_pitch(time_step=.02,pitch_floor=75,pitch_ceiling=445).selected_array["frequency"]
 valid=y[y>0]
 if len(valid)<5:return [0]*4
 return [int(np.percentile(valid,q))for q in [15,50,85]]+[round((valid<151).mean(),2)]
def mem():
 # Only my derived, temporary listening copies from this assembly. Preserve the voice assets.
 dr=Path('/dev/shm/checks-mg')
 dr.mkdir(mode=0o700,exist_ok=True)
 count=total=0
 for fn in Path('draft').glob('*.wav'):
  if fn.stem.startswith(('test','x','zz','t38','t39','t4')) or fn.stat().st_nlink>1:continue
  to=dr/fn.name
  if to.exists():continue
  shutil.move(fn,to)
  count+=1;total+=to.stat().st_size
 print('listening copies in memory',count,total)
def pcm(file):
 with wave.open(str(file))as w:
  return np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,w.getnchannels()).mean(1)/32768
def run():
 from words import take
 ff=Path('qa/frequency.json');d=read(ff)if ff.exists()else {}
 for file in Path('takes').glob('*.wav'):
  k=file.stem
  if k not in d:d[k]=med(take('@'+k))
 write(ff,d)
 print('samples',len(d),'median',np.median([r[1]for r in d.values()]),'tails',sorted(d.items(),key=lambda v:v[1][1])[:30])
if __name__=='__main__':
 if 'mem'in sys.argv:mem()
 if 'pitch'in sys.argv:run()

