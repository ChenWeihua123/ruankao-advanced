from revise import *
d=Path('qa/fix');d.mkdir(exist_ok=True)
def first(k):return verified(k,'v1')[0]
def bestsofar(k):return best(k,dirs=['v1','v2'])[0]
def mark(k,spec,compare=True):
 if isinstance(spec,list):spec=dict(use=k,edits=spec)
 out=scored(k,spec) if compare else [spec,1,[],None]
 write(d/(k+'.json'),out)
 print(k,out[1],','.join(out[2]),flush=True)
 return spec
def step(k,idx,*args):
 y=bestsofar(k)
 for i,part in enumerate(args):
  if part is not None:y['edits'][idx+i]=part
 return mark(k,y)
def field(k,**upd):
 y=bestsofar(k);y.update(upd);return mark(k,y)
def fixdata(k,spec):
 y=loadif('manual.json')
 y[k]=spec;write('manual.json',y)
def apply1():
 for k in ['2.1.1','2.1.2','2.1.3','2.2.1','3.2.3','4.2.3','5.1.4','5.2.4','5.2.2','5.1.5']:fixdata(k,bestsofar(k))
 # Keep the new ending and the original start for the desk comparison.
 r=first('2.1.1')
 r['edits'][0]=[9.26,11.49,'@2.1.1r',9.694,12.392]
 r['edits'][1]=[5.344,6.31,'@2.1.1r',5.641,6.763]
 fixdata('2.1.1',mark('2.1.1',r))
 fixdata('2.1.4',mark('2.1.4',[[6.961,7.669,'18.8.1d',6.4,7.116]]))
 r=bestsofar('2.2.6')
 r['edits'][1]=[8.742,9.392,'1.5.2',3.379,3.76]
 fixdata('2.2.6',mark('2.2.6',r))
 r=bestsofar('3.1.4')
 r['edits']=[[10.74,11.342,'z1.6',6.345,6.531],[10.644,10.738,'@7.1',13.368,13.63],r['edits'][-1]]
 r['edits'][1][0]=10.675;r['edits'][1][1]=10.972;r['edits'][0][0]=10.973
 fixdata('3.1.4',mark('3.1.4',r))
 fixdata('3.2.4',step('3.2.4',0,[7.742,8.181,'3.2.4e',6.75,7.147]))
 fixdata('4.1.3',step('4.1.3',0,[12.573,13.294,'z94.47',2.546,3.111]))
 fixdata('4.2.1',step('4.2.1',0,[7.89,8.64,'z95.64',2.803,3.375]))
 fixdata('5.1.3',step('5.1.3',0,[13.812,14.329,'z96.84',3.44,3.91]))
 fixdata('5.2.5',mark('5.2.5',[[11.83,12.398,'22.2.1e',8.485,8.817]]))
 # Prefer integrated worked examples to isolated hard-to-hear words in the supplemental source.
 for k in ['5.3.4','5.3.5']:
  print(k,bestsofar(k))
 fixdata('5.3.4',dict(use='5.3.4',edits=first('5.3.4')['edits'][-3:],rows=[[0,2]]))
 fixdata('5.3.5',bestsofar('5.3.5'))
def review(keys,dst='checkx',snips=True):
 manual=loadif('manual.json');sigs=[];length=0;count=0
 def saveit():
  nonlocal sigs,length,count
  if not sigs:return
  y=np.concatenate([x[1]for x in sigs]);save(f'draft/{dst}{count}.wav',y)
  print(dst+str(count),round(len(y)/R,2),','.join(k for k,w in sigs),flush=True)
  count+=1;sigs=[];length=0
 for c in keys:
  if not Path('qa/'+c+'.json').exists():continue
  v=manual.get(c,best(c)[0])
  if v=='skip':continue
  a,b=splitdata(c,v)
  if snips:
   if not v.get('edits'):continue
   borders=[]
   acc=0
   for i,(t,u,k,y,z,*_)in enumerate(reversed(v['edits'])):
    lo=max(0,t+acc-1.37);hi=t+acc+(z-y)+1.49
    if borders and lo<=borders[-1][-1]+.5:borders[-1][-1]=hi
    else:borders.append([lo,hi])
    acc+=(z-y)-(u-t)
   a=np.concatenate([q for i,j in borders for q in (a[rc(i):rc(j)],np.zeros(rc(.155)))])
  if len(a)/R+length>57 and sigs:saveit()
  a=np.concatenate([a,np.zeros(rc(.26))]);sigs.append((c,a));length+=len(a)/R
 saveit()
if __name__=='__main__':
 apply1()
 review(['2.1.1','2.1.4','2.2.6','3.1.4','3.2.4','4.1.3','4.2.1','5.1.3','5.2.5','5.3.4','5.3.5'],'ed1')

