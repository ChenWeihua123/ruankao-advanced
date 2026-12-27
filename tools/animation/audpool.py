from tune29 import *
def printdb(words,n=8):
 for w in words:
  found=[]
  for k,v in index().items():
   if w not in v[0]:continue
   i,j=findrange(k,w)
   m=sum(max(0,min(j,b)-max(a,i))for a,b,x in badlist(k))
   p=trans(k)
   found.append((m-.028*k.startswith('@')-v[5],k,round(p[i],2),round(p[j],2)))
  print(w,' '.join('%s(%.2f-%.2f)'%(k,i,j)for _,k,i,j in sorted(found)[:n]))
def listenpool(words,n=8,suffix='a',pad=.42):
 keys=words.split(' ');count=0;all0=[]
 for w in keys:
  found=[]
  for k,v in index().items():
   if w not in v[0]:continue
   for hit in re.finditer(w,v[0]):
    i,j=hit.start(),hit.end();m=sum(max(0,min(j,b)-max(a,i))for a,b,x in badlist(k));p=trans(k)
    found.append((m-.01*k.startswith('@')-v[5],k,round(p[i],3),round(p[j],3),v[0][max(0,i-1):j+1]))
  all0.append((w,sorted(found)[:n]))
 write('qa/pool'+suffix+'.json',all0)
 length=0;samples=[];t=0
 def savebatch():
  nonlocal count,length,samples
  if not samples:return
  v=np.concatenate(samples)
  save(f'draft/p{suffix}{count}.wav',v);count+=1;length=0;samples=[]
 for word,options in all0:
  if not options:continue
  items=[];s=0
  for j,(_,k,a,b,ctx)in enumerate(options):
   x=take(k);y=norm(x[rc(max(0,a-pad)):rc(b+pad)]) if b>a else None
   if y is None:continue
   if not j:items.append(np.zeros(rc(.34)));s+=.34
   items.extend([y,np.zeros(rc(.233))]);s+=len(y)/R+.233
  if length+s>52:savebatch()
  print(suffix+str(count),word,round(length,1),' '.join(f'{k}:{n}'for n,(_,k,a,b,ctx)in enumerate(options)),flush=True)
  samples.extend(items);length+=s
 savebatch()
def word(k,w,index0):
 return read('qa/pool'+k+'.json')[index0]
def useword(s,k,arr):
 src=dict(read('qa/pool'+s+'.json'));v=deepcopy(manual(k))
 for w,num,i,j,dl,dr,*extra in arr:
  _,key,st,fn,txt=src[w][num]
  p=[i,j,key,round(st+dl,3),round(fn+dr,3),*extra]
  assert p[4]>p[3]and p[3]>=0,(w,p)
  v['edits']=[r for r in v['edits']if r[1]<=i+.012 or r[0]>=j-.012]
  v['edits'].append(p);v['edits'].sort(key=lambda x:-x[0])
 return v
if __name__=='__main__':
 listenpool('绩效 报告 注册 箭线 箭头 服务器 变更 请求 跟踪 矩阵 项目文件 文件 更新 结构 范围 业主 监督 委员会 申请 书面 提交 做决定 权限',6,'d',.30)

