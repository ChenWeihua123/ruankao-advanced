"""Estimate speaking pitch for quality checks using short-term autocorrelation."""
from aud import *
def getp(x):
 s=1920 # 40ms frames
 a=np.lib.stride_tricks.sliding_window_view(x[::4],s//4)[::180]
 a=a-a.mean(1)[:,None]
 a=a[(a*a).mean(1)>.00013]
 if not len(a):return [0,0,0]
 a=a*np.hanning(a.shape[1])
 z=np.fft.irfft(np.abs(np.fft.rfft(a,n=1024))**2)[:,:180]
 z/=z[:,0,None]
 # Mild correction for the autocorrelation window
 w=np.hanning(a.shape[1]);w=np.correlate(w,w,'full')[len(w)-1:len(w)-1+180];w/=w[0]
 z/=w[None,:]
 peaks=((z[:,1:-1]>z[:,:-2])&(z[:,1:-1]>z[:,2:]))
 peaks[:,:31]=False;peaks[:,136:]=False
 val=(z[:,1:-1])*peaks-0.14*np.log2(np.arange(1,179)[None,:]/32)
 val[~peaks]=-2
 loc=val.argmax(1)+1
 p=loc[z[np.arange(len(loc)),loc]>.6]
 if len(p)<=4:return [0,0,0]
 return list(np.percentile(12000/p,[10,50,90]).round().astype(int).tolist())
if __name__=='__main__':
 levels={}
 for g in groups:
  for u in read(track/(g+'.json'))['units']:
   for y in u['parts']:
    k=y['k']
    if k not in levels:levels[k]=getp(fetch(pack/(k+'.wav'))[0])
 write('work/pitch.json',levels)
 m=np.array([v[1]for v in levels.values()]);print('global pitch',len(m),np.percentile(m,[1,10,50,90,99]).round())
 print('outliers',[(k,p)for k,p in levels.items()if p[1]<182 or p[1]>287][:44])
