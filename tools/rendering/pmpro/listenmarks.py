from aud import *
for request in sys.argv[1:]:
 k,a,b=request.split(':')
 p=pack/(k+'.wav')
 q=read(qa/(k+'.json'))
 print(k,[(t,w)for t,w in zip(q['ts'],q['tokens'])if float(a)-.2<=t<=float(b)+.2])
 x,e=fetch(p)
 frame=-np.round(10*np.log10(1e-12+e[::10])).astype(int)
 for i in range(int(float(a)*100),int(float(b)*100),20):
  print('%.2f'% (i/100),''.join('%3d'%v for v in frame[i:i+20]))
