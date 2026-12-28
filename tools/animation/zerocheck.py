from words import *
def check():
 for f in ['recipe.json','plus-recipe.json','term-recipe.json']:
  z=0
  for k,v in read(f).items():
   if type(v)!=dict:continue
   for i,e in enumerate(v.get('edits',[])):
    _,_,key,a,b,*rest=e;y=take(key)[rc(a):rc(b)]
    q=(y[:len(y)//480*480].reshape(-1,480)**2).mean(1)
    if len(q)==0 or q.max()<.00002:
     print(f, k,i,e,'quiet',round(q.max(),6)if len(q)else '-') 
    z+=1
  print(f,z)
if __name__=='__main__':check()
