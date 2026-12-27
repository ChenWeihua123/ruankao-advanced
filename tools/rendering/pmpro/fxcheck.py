from quality import *
for s in open('exercise/scripts.jsonl'):
 p=json.loads(s);k=p['key'];src=Path('sound/takes/'+k+'.wav');dest=Path('sound/qa/'+k+'.json')
 if not src.exists()or not src.with_suffix('.dat').exists():continue
 if len(sys.argv)>1 and not any(k.startswith(v)for v in sys.argv[1:]):continue
 if dest.exists()and dest.stat().st_mtime>max(src.stat().st_mtime,src.stat().st_mtime):r=json.load(open(dest))
 else:
  x=data(src)
  if 'focus' in p:
   x=x[:round(p['focus']*16000)];p['rows']=p['rows'][:1]
  r=review(src,p,x)
  tags=r['tokens'];t=r['ts'];target=norm(r['target']);trans=norm(r['text'])
  begin=0;stop=len(x);offset=0
  for i in range(min(23,len(trans))):
   if i>len(t)-1:break
   a=ratio(target,trans[i:]);b=ratio(target,trans[offset:]);
   if a[0]>b[0]:offset=i
  if offset>1 and offset<len(t):
   left=max(0,int((t[offset-1]+.04)*16000));right=max(left+1,int((t[offset]-.01)*16000))
   if right-left>400:
    rms=np.mean(x[left:left+(right-left)//160*160].reshape(-1,160)**2,axis=1)**.5
    window=max(1,min(10,len(rms)//2));start=np.convolve(rms,np.ones(window)/window,'valid').argmin();begin=left+(start+window//2)*160
    if t[offset]-begin/16000>.25:begin=int(16000*(t[offset]-.2))
  if begin:
   r['score0']=r['score'];r['score'],r['diff']=ratio(target,trans[offset:])
  r['trim']=round(begin/16000,3)
  dest.write_text(json.dumps(r,ensure_ascii=False));print(k,r['score'],r['trim'],r['diff'],r['text'],flush=True)
