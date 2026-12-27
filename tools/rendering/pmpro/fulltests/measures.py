import collections,pathlib,json,re
D=pathlib.Path('/workspace/sites/ke-du/dist/data')
def count(v,num,a):
 if isinstance(v,dict):
  a[tuple(v.keys())]+=1
  for x in v.values():count(x,num,a)
 elif isinstance(v,list):
  for x in v:count(x,num,a)
 elif isinstance(v,str):num[v]+=1
def one(f):
 r=f.read_text().strip()
 z=re.fullmatch(r"(?:'use strict';\s*)?const (\w+)\s*=\s*(.*?);?",r,re.S)
 if not z:return
 try:obj=json.loads(z[2])
 except:return
 a=collections.Counter();num=collections.Counter()
 count(obj,num,a)
 delta=sum((n-1)*(sum(len(k)+3 for k in keys)-5)for keys,n in a.items()if n>4 and len(keys)>=3)
 uniq=sum((len(x.encode())-4)*(n-1)-5 for x,n in num.items() if n>1 and (len(x.encode())-4)*(n-1)>5)
 print(f.name,str(f.stat().st_size),delta,uniq)
 if f.name=='major.js':
  print([(n,len(keys)) for keys,n in a.most_common(9)])
  print([(n,x[:21])for x,n in sorted(num.items(),key=lambda p:(len(p[0])-4)*(p[1]-1),reverse=True)[:5]])
if __name__=='__main__':
 for f in D.glob('*.js'):
  if f.stat().st_size>70000:one(f)
