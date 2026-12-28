from tune76 import *
keys='x19.1.4e1 x6.2.6e2 x1.2.2e1 x24.2.2e6'.split()
r=read('adv-recipe.json')
for k in keys:
 if k not in read('manual.json'):fixdata(k,r[k])
updateEdit(keys[0],[(5,{4:3.21})])
updateEdit(keys[1],[(0,{0:9.533,3:2.883})])
updateEdit(keys[2],[(1,{3:1.46,4:1.926})])
updateEdit(keys[3],[(1,{3:21.014,4:21.247}),(2,{4:2.997})])
for k in keys:
 r[k]=manual(k);sc,df,tx=verify(k,r[k]);print(k,sc,','.join(df), flush=True)
write('adv-recipe.json',r)
review(keys,'xx03',True)
