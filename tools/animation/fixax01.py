from tune76 import *
keys='x4.2.1e1 x4.2.1e2 x4.2.1e3 x4.2.1e5'.split()
r=read('adv-recipe.json')
for k in keys:
 if k not in read('manual.json'):fixdata(k,r[k])
k=keys[0]
wordset(k,[[4.396,4.574,'@'+k,4.545,4.574]])
k=keys[1]
wordset(k,[[10.606,11.471,'@5.2.2r',14.691,15.590],[16.718,17.239,'z97.1.8',12.059,12.56],[13.227,13.527,'@23.1.2',14.339,14.760],[17.59,18.039,'@23.1.5',12.479,12.942]])
k=keys[2]
updateEdit(k,[(2,{3:15.798,4:16.298}),(1,{0:15.534,3:6.951,4:7.29})])
k=keys[3]
updateEdit(k,[(0,{3:3.897,4:4.435})])
for k in keys:
 r[k]=manual(k);sc,df,tx=verify(k,r[k]);print(k,sc,','.join(df), flush=True)
write('adv-recipe.json',r)
review(keys,'ax01',True)
