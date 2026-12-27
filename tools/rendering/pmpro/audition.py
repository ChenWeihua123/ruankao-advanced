from aud import *
import tempfile,base64,subprocess as sp
def emit(x):
 with tempfile.TemporaryDirectory(dir='work') as d:
  tmp=Path(d)/'audition.wav'
  sp.run(['ffmpeg','-v','error','-n','-f','f32le','-ar','48000','-ac','1','-i','pipe:0','-ac','1','-ar','24000',str(tmp)],input=np.asarray(x,dtype='<f4').tobytes(),check=True)
  print(base64.b64encode(tmp.read_bytes()).decode())
if __name__=='__main__':
 for kw in sys.argv[1:]:
  clips=[];texts=[]
  for k,s in scripts.items():
   if kw not in s or not (pack/(k+'.wav')).exists() or k in drop:continue
   q=read(qa/(k+'.json'));ss=''.join(q['tokens'])
   i=ss.find(kw)
   if kw=='恢复'and i<0:i=ss.find('回复')
   if i<0:continue
   a=q['ts'][i];b=q['ts'][i+len(kw)-1];x,e=fetch(pack/(k+'.wav'))
   f=lambda t:np.round(t,3)
   def minima(aa,bb):
    m=int(aa*1000);M=int(bb*1000)
    return f((np.argmin(e[max(m,0):M])+max(0,m))/1000)
   lo=minima(a-.10,a+.065);hi=minima(b+.08,b+.29)
   y=x[round(max(0,lo-.21)*R):round((hi+.21)*R)]
   clips+=[y/np.maximum(.015,np.sqrt(np.mean(y**2)))*.085, np.zeros(round(.24*R))]
   texts.append(f'{k} {lo:.3f}-{hi:.3f} {a} {b}')
   if len(texts)==7:
    print(' / '.join(texts));emit(np.concatenate(clips));clips=[];texts=[]
  if clips:print(' / '.join(texts));emit(np.concatenate(clips))
