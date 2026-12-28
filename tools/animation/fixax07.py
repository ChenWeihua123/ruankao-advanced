from tune76 import *
keys='x5.1.2e3 x5.1.2e4 x5.1.2e6 x5.1.2e5 x20.4.2e7'.split()
r=read('adv-recipe.json')
for k in keys:
 if k not in read('manual.json'):fixdata(k,r[k])
k=keys[0];wordset(k,[[15.693,15.941,'@13.1.2',3.293,3.548],[19.95,20.213,'@13.1.2',3.298,3.543],[17.341,17.889,'@x24.2.2e11',5.461,6.019]])
k=keys[1];wordset(k,[[20.784,20.979,'@15.6.1',2.82,2.985]])
k=keys[2];updateEdit(k,[(0,{0:22.014}),(1,{0:16.807}),(4,{0:13.549,1:13.993}),(5,{0:8.594}),(6,{0:7.085}),(8,{0:3.37,3:18.963,4:19.355})])
k=keys[3];updateEdit(k,[(3,{4:9.752}),(6,{0:6.544,4:2.715})])
k=keys[4];wordset(k,[[4.8,5.126,'@24.1.5',13.788,14.074]])
for k in keys:
 r[k]=manual(k);sc,df,tx=verify(k,r[k]);print(k,sc,','.join(df), flush=True)
write('adv-recipe.json',r)
review(keys,'ax07',True)
