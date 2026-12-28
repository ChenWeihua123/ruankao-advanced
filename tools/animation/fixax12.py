from tune76 import *
keys='x10.8.3e1 x13.8.3e1 x16.5.3e1 x20.4.2e7 x24.2.2e6'.split()
r=read('adv-recipe.json')
for k in keys:
 if k not in read('manual.json'):fixdata(k,r[k])
k=keys[0];wordset(k,[[17.18,17.563,'z10.7.3',5.934,6.341]])
k=keys[1];wordset(k,[[14.795,15.812,'@13.8.1',4.956,5.66]])
k=keys[2];wordset(k,[[16.793,17.219,'z96.66',.499,.85],[14.779,15.338,'z91.191',8.896,9.453],[14.536,14.779,'@16.2.1',14.991,15.191]])
k=keys[3];updateEdit(k,[(1,{3:13.787,4:14.006}),(2,{4:5.314})])
k=keys[4];updateEdit(k,[(1,{3:21.044,4:21.26}),(2,{4:2.993})])
for k in keys:
 r[k]=manual(k);sc,df,tx=verify(k,r[k]);print(k,sc,','.join(df), flush=True)
write('adv-recipe.json',r)
review(keys,'ax12',True)
