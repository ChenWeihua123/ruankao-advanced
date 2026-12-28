from tune76 import *
keys='x4.2.1e2 x4.2.1e3'.split()
r=read('adv-recipe.json')
for k in keys:
 if k not in read('manual.json'):fixdata(k,r[k])
k=keys[0]
updateEdit(k,[(1,{0:16.735,1:17.239,3:12.015,4:12.523}),(2,{0:13.213,3:14.357,4:14.759}),(0,{0:17.57,1:18.025,3:12.513,4:12.986})])
k=keys[1]
updateEdit(k,[(2,{3:15.798,4:16.300}),(1,{3:7.037,4:7.264})])
for k in keys:
 r[k]=manual(k);sc,df,tx=verify(k,r[k]);print(k,sc,','.join(df), flush=True)
write('adv-recipe.json',r)
review(keys,'ax02',True)
