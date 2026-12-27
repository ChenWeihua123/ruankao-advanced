from reme import *
import os,multiprocessing
import voice as sr
from functools import lru_cache
def mainchap(k):return k.split('.')[0]
def zkey(part):
 return Path('qa')/(part+'.json')
def verified(k,d='v1'):return loadif(Path('qa')/d/(k+'.json'),[])
def master(k):
 qa0=read(zkey(k))
 return [dict(use=k,edits=[]),qa0['score'],qa0['diff'],qa0['text']]
def fastverify(x,expected,ts=False):
 tx,asr,tok=sr.recognize(resample_poly(x.astype(np.float32),1,3))
 sc,df=sr.ratio(sr.norm(expected),sr.norm(tx))
 result=[sc,df,tx]
 if ts:return result+[asr,tok]
 return result
def scored(k,spec):
 x,t=splitdata(k,spec)
 return [spec,*fastverify(x,''.join(a[-1]for a in t))]
def cost(x):
 s=x[0];return 1-x[1]+len(s.get('edits',[]))*.0017+(1 if s['use'].endswith('r') else 0)*.00023
def best(k,dirs=['v1','v2','fix']):
 a=[]
 for h in (k,k+'r'):
  if zkey(h).exists():
   a.append(master(h))
   for d in dirs:
    r=verified(h,d)
    if r:a.append(r)
 return min(a,key=cost)
def onset(w,pre=.1,post=.146):
 v=np.sqrt((w[:len(w)//96*96].reshape(-1,96)**2).mean(1))
 i=np.flatnonzero(v>max(.00065,np.percentile(v,84)*.031))
 return (max(0,i[0]*.002-pre),min(len(w)/R,i[-1]*.002+post))if len(i)else(0,len(w)/R)
def choicesbyword(k,sel,base):
 p='@'+k;out=[]
 for n in sel:
  if len(n)==0:continue
  if isinstance(n[0],str):
   if len(n)>1 and n[1]=='*':
    a,b=findrange(p,n[0],n[2]if len(n)>2 else 0)
    ts=targets(p,a,b)[:6]
    changes=[[a,b,x[1],x[2],x[3]]for x in ts]
   else:changes=[pick(p,*n)]
  else:changes=[n]
  for q in changes:
   if not isinstance(q[0],int):x=q
   else:x=cutbound(p,q)
   out.append(x)
 return out
def adj(s,i,rep=None,delta=(0,0,0,0)):
 s=copy.deepcopy(s)
 if rep is not None:s['edits'][i]=list(rep)
 a,b,src,st,en,*rest=s['edits'][i]
 m,n,p,q=delta;a=max(.003,a+m);b=min(len(take('@'+s['use']))/R-.002,b+n)
 st=max(0,st+p);en=min(len(take(src))/R-.002,en+q)
 if min(en-st,b-a)<.068:return None
 for j,v in enumerate(s['edits']):
  if j==i:continue
  if j<i:
   if b>v[0]+.085:return None
   b=min(b,v[0])
  if j>i:
   if a<v[1]-.085:return None
   a=max(a,v[1])
 s['edits'][i]=[round(a,4),round(b,4),src,round(st,4),round(en,4)]+rest
 return s
def evals(k,s,idx,component,groupid,tag,short=True):
 if not s:return None
 try:y,j=splitdata(k,s)
 except (ValueError,IndexError):return None
 tx=s['edits'][idx][0]
 # Verify the phrase using the same local context and the following boundary.
 i=min(range(len(j)),key=lambda l:min(abs((j[l][0]+j[l][1])*.5-tx),200) if not j[l][0]-.16<=tx<=j[l][1]+.07 else 0)
 lo=hi=i
 while j[hi][1]-j[lo][0]<4.1 and (lo>0 or hi<len(j)-1):
  if (lo and i-lo<=hi-i)or hi==len(j)-1:lo-=1
  else:hi+=1
 t0=0 if not lo else (j[lo][0]+j[lo-1][1])*.5
 t1=len(y)/R if hi==len(j)-1 else (j[hi][1]+j[hi+1][0])*.5
 cut=y[rc(t0):rc(t1)]
 expected=''.join(t for a,b,t in j[lo:hi+1])
 res=fastverify(cut,expected)
 return [s,*res]
def sign(k,spec,v):
 y,j=splitdata(k,spec);target=''.join(z[-1]for z in j)
 _,bad=stats(target,v[-1])
 spans=trans('@'+k);where=[]
 for a,b,m,n,x,z in bad:
  near=(spans[min(len(spans)-1,a)]+spans[min(len(spans)-1,b)])*.5
  if spec['edits']:where.append(min(range(len(spec['edits'])),key=lambda x:abs((spec['edits'][x][0]+spec['edits'][x][1])*.5-near)))
 return sorted(set(where))
def newOptions(k,s,idx,maxAlternatives=3):
 a,b,key,st,en,*rest=s['edits'][idx]
 p='@'+k;time=trans(p)
 lo=min(range(len(time)),key=lambda i:abs(time[i]-a))
 hi=min(range(len(time)),key=lambda i:abs(time[i]-b))
 base=s['edits'][idx]
 yield s
 # boundaries tuned to spare stop consonants and voiced initials
 tweaks=[(-.055,0,-.03,0),(-.071,-.018,-.040,.016),(-.058,-.079,0,-.085),(-.029,.049,-.041,.043),(.014,.026,-.057,.027),(0,-.041,-.012,-.065),(-.096,0,-.04,0),(.012,.06,.024,.014)]
 for d in tweaks:
  t=adj(s,idx,None,d)
  if t:yield t
 if hi>lo:
  options=targets(p,lo,hi)
  for _,src,i,j,_,_,desc in [o for o in options if o[1]!=key][:maxAlternatives]:
   q=cutbound(p,[lo,hi,src,i,j])
   for d in [(0,0,0,0),(-.047,-.029,-.027,-.031),(-.055,0,0,.025)]:
    t=adj(s,idx,q,d)
    if t:yield t
def optimize(k,v,count=13,mode=2):
 b=v;cycs=0
 while cycs<mode and b[1]<.9999:
  cycs+=1; spec=copy.deepcopy(b[0])
  ids=sign(k,spec,b)
  if not ids:break
  candidate=spec
  for idx in ids:
   last=-1
   for il,option in enumerate(newOptions(k,candidate,idx)):
    if il>count:break
    test=evals(k,option,idx,None,None,None)
    if not test:continue
    if test[1]>last:
     last=test[1];candidate=option
    if last>=.9999 and il>0:break
  one=scored(k,candidate)
  if one[1]>b[1]:b=one
  else:break
 return b
def resolve(k,force=False):
 v=best(k,dirs=['v1']);key=v[0]['use']
 dest=Path('qa/v2')/(key+'.json')
 if dest.exists()and not force:return
 if v[1]>=.9999 or not v[0]['edits']:return
 fixed=optimize(key,v);write(dest,fixed)
 print(key,round(v[1],3),round(fixed[1],3),';'.join(fixed[2]),flush=True)
def listen(keys,name='fix',snip=True,limit=58,doption='v'):
 clips=[];dur=0;parts=[]
 def saveblock():
  if not clips:return
  out='draft/'+name+str(len(parts))+'.wav'
  lines={}
  t=0;arr=[]
  for k,y in clips:
   arr.extend((y,np.zeros(rc(.26))))
   lines[k]=round(t,1);t+=len(y)/R+.26
  save(out,np.concatenate(arr));parts.append([out,t,lines]);print(out,round(t,1),','.join(k+'='+str(v)for k,v in lines.items()))
 for k in keys:
  if not zkey(k).exists():continue
  if doption=='recipe':
   setting=loadif('recipe.json').get(k)
   if not setting:continue
   spec=setting
  else:
   a=best(k);spec,score,dif,txt=a
   if snip and not spec['edits']and not spec['use'].endswith('r')and score>.9999:continue
  y,j=splitdata(k,spec);spans=[]
  if snip and spec.get('edits') and not spec.get('rows') and not spec.get('trim'):
   acc=0
   for a,b,src,x,z,*r in reversed(spec['edits']):
    lo=a+acc-1.144;hi=a+acc+z-x+1.26
    if spans and spans[-1][1]+.59>lo:spans[-1][1]=hi
    else:spans.append([lo,hi])
    acc+=z-x-(b-a)
  if not spans:spans=[(0,len(y)/R)]
  wave0=np.concatenate([a for lo,hi in spans for a in [y[max(rc(lo),0):rc(hi)],np.zeros(rc(.124))]])
  if dur+len(wave0)/R>limit and clips:
   saveblock();dur=0;clips=[]
  clips.append((k,wave0));dur+=len(wave0)/R+.26
 saveblock()
 write('qa/'+name+'.json',parts)
if __name__=='__main__':
 Path('qa/v2').mkdir(exist_ok=True)
 mode=sys.argv[1];keys=[c for k in sys.argv[2:]for c in (chapter(int(k))if k.isdigit()else [k])if zkey(c).exists() and c!='10.7.2']
 if mode=='go':
  for k in keys:resolve(k)
 if mode=='status':
  for k in keys:
   spec,sc,x,tx=best(k)
   if sc<1:print(k,spec['use'],sc,x)
 if mode.startswith('listen'):listen(keys,mode.split('-')[1],True,65)
 if mode.startswith('new'):listen(keys,mode.split('-')[1],False,69,'recipe')

