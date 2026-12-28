from tune76 import *
keys='x16.6.3e7 x16.6.3e8 x16.6.3e5'.split()
r=read('adv-recipe.json')
for k in keys:
 if k not in read('manual.json'):fixdata(k,r[k])
k=keys[0];updateEdit(k,[(0,{0:23.18,1:23.532,3:19.557,4:19.966}),(3,{1:15.142,3:5.532,4:5.856})])
k=keys[1];updateEdit(k,[(2,{4:5.535,1:12.562}),(1,{4:16.824})])
k=keys[2];updateEdit(k,[(3,{4:3.404,3:2.859,1:6.615}),(2,{0:10.545})])
for k in keys:
 r[k]=manual(k);sc,df,tx=verify(k,r[k]);print(k,sc,','.join(df), flush=True)
write('adv-recipe.json',r)
review(keys,'ax03',True)
