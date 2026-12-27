import gxvideo as v
from pathlib import Path
import sys,subprocess as sp,numpy as np,json,shutil
from concurrent.futures import ThreadPoolExecutor
base=Path('terms');works=base/'work'
def test(n):
 m=v.read(base/f'plan/g{n}.json');o=next(o for o in m['items']if o['kind']=='talk')
 src=base/f'audio/n{n}.wav'
 ys={r:v.decode(src,r)for r in (16000,24000)}
 lines=[dict(fromTime=a,duration=b-a)for a,b,_ in o['subs']]
 scores=[]
 for br in [36,38,40,42,44,46,48,50,52,56,60,64]:
  dst=works/f'g{n}-{br}.m4a'
  if not dst.exists():
   sp.run(['ffmpeg','-loglevel','error','-nostdin','-y','-i',str(src),'-c:a','aac','-b:a',str(br)+'k','-ar','24000','-ac','1','-metadata:s:a:0','language=zho','-metadata','title=高项英语精读 · '+m['name'],'-movflags','+faststart',str(dst)],check=True)
  data=v.decode(dst,24000)
  a=data[:len(ys[24000])];b=ys[24000][:len(a)]
  if np.max(np.abs(a))>.94 or np.max(np.abs(a-b))>.2:continue
  peak=np.max(np.abs(a-b))
  s=v.score(v.decode(dst,16000),ys[16000],lines,16000)
  if min(s)<.991:continue
  scores.append((br,min(s),sum(s)/len(s),float(peak),dst.stat().st_size))
  if min(s)>=.9942 and br>=40 and peak<.13:break
  if len(scores)>=4:break
 assert scores,(n,br)
 good=[t for t in scores if t[1]>=.9934 and t[2]>=.9955 and t[3]<.16]
 win=good[0] if good else min(scores,key=lambda s:(s[3]*.016-s[1]+.00004*s[0]))
 print(n,*win,flush=True)
 shutil.copyfile(works/f'g{n}-{win[0]}.m4a',base/f'web/g{n}.m4a')
 return win
if __name__=='__main__':
 with ThreadPoolExecutor(3)as pool:ans=list(pool.map(test,[n for n in range(1,27)if n!=23]))
 print('TOTAL',sum(a[-1]for a in ans),min(a[1]for a in ans),max(a[3]for a in ans))
