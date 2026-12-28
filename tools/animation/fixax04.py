from tune76 import *
keys='x16.6.3e7 x16.6.3e5 x4.2.1e3'.split()
r=read('adv-recipe.json')
for k in keys:
 if k not in read('manual.json'):fixdata(k,r[k])
k=keys[0];updateEdit(k,[(2,{4:6.127}),(0,{3:19.517,4:19.975})])
k=keys[1];updateEdit(k,[(3,{0:6.161,1:6.745,3:2.81,4:3.415}),(2,{0:10.545})])
k=keys[2];updateEdit(k,[(1,{0:15.534,3:7.043,4:7.258}),(0,{3:6.732,4:7.015})])
for k in keys:
 r[k]=manual(k);sc,df,tx=verify(k,r[k]);print(k,sc,','.join(df), flush=True)
write('adv-recipe.json',r)
review(keys,'ax04',True)
