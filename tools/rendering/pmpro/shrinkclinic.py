from clinicqa import *
import os,shutil
stem=sys.argv[1]
rate=float(stem)
web=root/'web'
out=root/('test-aac'+stem)
out.mkdir(exist_ok=True)
def repack(n):
 file=f'c{n}.mp4';p=web/file;new=out/file;wav=work/f'c{n}.wav'
 sp.run(['ffmpeg','-v','error','-nostdin','-y','-i',str(p),'-i',str(wav),'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a',f'{rate}k','-ar','24000','-metadata:s:a:0','language=zho','-metadata:s:a:0','handler_name=普通话讲解','-movflags','+faststart',str(new)],check=True)
 x=audd(new);y=audd(wav);data=read(work/f'c{n}.json')
 cor=[]
 for row in data['parts']:
  t=round(row['fromTime']*16000);end=t+round(row['duration']*16000)
  l=x[t:end];r=y[t:end]
  val=float((l*r).sum()/np.sqrt((l*l).sum()*(r*r).sum()))
  cor.append((val,row['k']))
 rec=dict(n=n,file=file,mn=min(cor)[0],name=min(cor)[1],avg=sum(a for a,k in cor)/len(cor),count=len(cor),old=p.stat().st_size,new=new.stat().st_size,peak=float(np.max(np.abs(x))))
 print(n,rec['old']-rec['new'],round(rec['mn'],5),round(rec['avg'],5),rec['name'],flush=True)
 return rec
if __name__=='__main__':
 rows=[int(a)for a in sys.argv[2:]if a.isdigit()]or list(range(1,27))
 with ThreadPoolExecutor(max_workers=3)as pool:rs=list(pool.map(repack,rows))
 write(out/'qa.json',rs)
 print('total',sum(p['new']for p in rs),'saved',sum(p['old']-p['new']for p in rs),'mincorr',min(p['mn']for p in rs),'maxpeak',max(p['peak']for p in rs))
