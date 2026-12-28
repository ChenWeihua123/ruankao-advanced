from tune76 import *
keys='x19.1.4e1 x1.2.2e1 x6.2.6e2 x19.1.4e2 x4.2.1e3 x18.5.3e1'.split()
r=read('adv-recipe.json')
for k in keys:
 if k not in read('manual.json'):fixdata(k,r[k])
updateEdit(keys[0],[(1,{3:20.566,4:20.941}),(5,{4:3.257}),(2,{0:15.84,3:18.55})])
updateEdit(keys[1],[(0,{3:6.666,4:7.485})])
wordset(keys[2],[[9.596,9.995,'@6.2.1',2.86,3.288]])
updateEdit(keys[3],[(2,{2:'@z25.2.5e1',3:17.076,4:17.641}),(4,{2:'@z25.2.5e1',3:17.076,4:17.641})])
updateEdit(keys[4],[(2,{0:15.23,3:21.112,4:21.3})])
updateEdit(keys[5],[(0,{3:14.313,4:15.051}),(1,{4:11.985})])
for k in keys:
 r[k]=manual(k);sc,df,tx=verify(k,r[k]);print(k,sc,','.join(df), flush=True)
write('adv-recipe.json',r)
review(keys,'xx02',True)
