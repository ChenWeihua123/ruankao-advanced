from tune76 import *
keys='x10.8.3e1 x24.2.2e6'.split()
r=read('adv-recipe.json')
for k in keys:
 if k not in read('manual.json'):fixdata(k,r[k])
k=keys[0];updateEdit(k,[(1,{0:17.052,1:17.591,3:5.949})])
k=keys[1];updateEdit(k,[(1,{3:2.012,2:'@z216.2.3e1',4:2.237})])
for k in keys:
 r[k]=manual(k);sc,df,tx=verify(k,r[k]);print(k,sc,','.join(df), flush=True)
write('adv-recipe.json',r)
review(keys,'ax13',True)
