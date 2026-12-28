from tune76 import *
keys='x24.2.2e6 x1.2.2e1 x19.1.4e1'.split()
r=read('adv-recipe.json')
for k in keys:
 if k not in read('manual.json'):fixdata(k,r[k])
updateEdit(keys[0],[(1,{2:'@16.2.3',3:4.135,4:4.392})])
updateEdit(keys[1],[(0,{0:20.315,3:6.628})])
updateEdit(keys[2],[(5,{2:'z91.145',3:0.074,4:.682,1:8.431})])
for k in keys:
 r[k]=manual(k);sc,df,tx=verify(k,r[k]);print(k,sc,','.join(df), flush=True)
write('adv-recipe.json',r)
review(keys,'xx04',True)
