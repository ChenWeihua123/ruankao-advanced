from clinicvideo import *
from concurrent.futures import ThreadPoolExecutor
def pf(n,kind):
 m=read(work/f'c{n}.json')
 filename=root/kind/f'c{n}.mp4'
 f=av.open(str(filename))
 stream=f.streams.video[0]; stream.codec_context.thread_count=1
 scale=stream.codec_context.width/1280
 qh=m['items'];h=0;captions=0;frames=0;samples=0;headers=0;qs=0
 # Check all points where the selected choice or lower-third text should change.
 fmt=len(qh)
 for frame in f.decode(stream):
  i=round(frame.pts*frame.time_base*F)
  if i>=qh[h]['stop']:h+=1
  u=qh[h];key=u['key'];ans=i>=u['reveal'];w=frame.width
  z=frame.planes[0]
  Y=np.frombuffer(z,dtype=np.uint8,count=frame.height*z.line_size).reshape(frame.height,z.line_size)[:,:w]
  box=lambda l,t,r,b:Y[round(t*scale):round(b*scale),round(l*scale):round(r*scale)]
  merit=[]
  for j in range(3):
   mid=97+398*j
   crop=box(mid-17,377,mid+17,411)
   merit.append(float(np.mean(crop>112)))
  assert all((v>.49 if ans and j==key else v<.32)for j,v in enumerate(merit)),(n,kind,u['code'],i,ans,merit)
  if i==u['start']:
   dark=box(304,118,911,161)
   assert np.max(dark)<100,(kind,u['code'],'spoiler',np.max(dark))
   qs+=1
  if i==u['reveal']+4:
   assert np.max(box(270,495,1150,531))>176
   assert np.max(box(178,112,325,166))>159
   headers+=1
  if ans and u['caption']:
   act=[c for a,b,c in u['caption']if a-1e-9<=i/F<b-1e-9]
   s=int(np.sum(box(38,608,1242,684)>130))
   expected=bool(act)
   assert (s>29)==expected,(kind,n,i,u['code'],s,expected,act)
   if expected:samples+=1
   if any(i==math.ceil(a*F-1e-7)for a,b,c in u['caption']):captions+=1
  if not ans:assert np.max(box(226,605,1015,684))>141
  if ans and not u['caption']and i>=u['reveal']+4:assert np.max(box(44,586,1233,707))>190
  frames+=1
 assert headers==qs==len(qh)
 assert captions==len(m['subs'])
 f.close()
 return [n,kind,frames,headers,captions,samples,digest(filename)]
if __name__=='__main__':
 opts=[int(x)for x in sys.argv[1:]if x.isdigit()]or list(range(1,27))
 with ThreadPoolExecutor(max_workers=2)as pool:verified=list(pool.map(lambda a:pf(*a),[(n,k) for n in opts for k in ['web','hq']]))
 if len(verified)==52:write(root/'frames.json',verified)
 print(len(verified),sum(x[2]for x in verified),sum(x[3]for x in verified),sum(x[4] for x in verified),sum(x[5]for x in verified),flush=True)
