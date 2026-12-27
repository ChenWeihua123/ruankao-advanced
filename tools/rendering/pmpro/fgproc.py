from aud import *
root=Path('charts')
work=root/'work'
picks=read(root/'picks.json')
plans={p['key']:p for p in lines(root/'jobs.jsonl')}
match=read(root/'list.json')
work.mkdir(exist_ok=True)
def std(s):return re.sub('[^一-鿿A-Za-z0-9]','',s)
def locate(info,txt,src):
 target=norm(info['target'])
 ts=info['ts']
 text=info['text']
 ss=norm(text)
 if len(ts)!=len(ss):
  ts=[t for tok,t in zip(info['tokens'],ts)for k in norm(tok)]
  assert len(ts)==len(ss),(text,len(ts),len(ss))
 transcript=std(info['target'])
 words=std(txt)
 if '怎么样判断' in words:words=words.replace('怎么样判断','怎样判断')
 lo=transcript.index(words);hi=lo+len(words)
 seq=dl.SequenceMatcher(None,target,ss,autojunk=False)
 m={i+k:j+k for i,j,n in seq.get_matching_blocks() for k in range(n)}
 x=sorted(m)
 if 0 not in m:m[0]=max(0,m[x[0]]-x[0])
 m[len(target)]=len(ss)
 x=sorted(m)
 b=np.interp(np.arange(len(target)+1),x,[m[i] for i in x]).round().astype(int)
 def edge(i):
  if i>=len(ts):return None
  if i<=0:return info.get('trim',0)
  p=ts[i-1];q=ts[i];x=(p+q)*.5
  a=max(p+.060,q-.31);b=q-.015
  if b<=a:return x
  env=fetch(src)[1];idx=np.arange(round(a*1000),round(b*1000)+1)
  mid=max(x,q-.17)
  cost=10*np.log10(2e-9+env[idx])+((idx/1000-mid)/.18)**2*4.2
  return int(idx[cost.argmin()])/1000
 l=info.get('trim',0)if lo==0 else edge(b[lo])
 h=None if hi==len(target)else edge(b[hi])
 return l,h
def items(num,report=False):
 k=f'z95.{num}';val=picks[str(num)];pieces=[]
 if val=='':return []
 for n,item in enumerate(val.split('|')):
  suff,txt=item.split('@',1);tag=k+suff
  info=read(qa/(tag+'.json'));src=pack/(tag+'.wav')
  assert tag in plans and src.is_file()and src.with_suffix('.dat').stat().st_size>15000
  focus=plans[tag].get("focus")
  assert info['target']==''.join(t['text']for t in plans[tag]['rows']if not focus or t["start"]<focus)
  if '~'in txt:
   txt,override=txt.split('~');a,b=override.split('-');a=float(a)if a else info.get('trim',0);b=float(b)if b else None
  else:a,b=locate(info,txt,src)
  if focus:b=min(b or focus,focus)
  if b and b-a<.6:raise ValueError((tag,txt,a,b))
  v,start=raw(src,a,b)
  assert len(v)>R*.29
  labels=subtitles(txt,start,len(v)/R,info)
  pieces.append((v,txt,labels,tag,start))
  if report:
   l,h=start,start+len(v)/R
   print(tag,round(l,3),round(h,3),txt)
   if any(t-s<.52 for s,t,c in labels):print('Short',labels)
 return pieces
def prep(num,report=False):
 blocks=[];spoken=''
 for j,(v,txt,labels,tag,start)in enumerate(items(num,report)):
  if j:blocks.append(np.zeros(round(.218*R)))
  blocks.append(v);spoken+=txt
 if not blocks:return
 x=np.concatenate(blocks);fn=work/f'p{num}.wav'
 with wave.open(str(fn),'wb')as f:
  f.setparams((1,2,R,len(x),'NONE','not compressed'))
  f.writeframes(np.round(x*32767).astype('<i2').tobytes())
if __name__=='__main__':
 ids=[int(k) for k in picks]
 if len(sys.argv)>1:ids=[int(s)for s in sys.argv[1:] if s.isdigit()]
 for i in ids:prep(i,True)
