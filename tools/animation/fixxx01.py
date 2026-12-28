from tune76 import *
keys='x18.5.3e1 x18.7.3e1 x4.2.1e3 x1.2.2e1 x1.2.2e2 x3.1.4e1 x6.2.6e1 x19.1.4e1 x22.2.4e2'.split()
r=read('adv-recipe.json')
for k in keys:
 if k not in read('manual.json'):fixdata(k,r[k])
updateEdit(keys[0],[(0,{2:'@6.4.5',3:14.30,4:15.051})])
updateEdit(keys[1],[(1,{3:1.824,4:1.985})])
wordset(keys[2],[[15.243,15.532,'@x16.6.3e8',21.047,21.289]])
wordset(keys[3],[[9.686,10.128,'z97.12.10',1.452,2.03],[20.392,21.38,'z99.1.2.2',6.584,7.5]])
updateEdit(keys[4],[(1,{3:8.35,4:8.726,1:11.287})])
wordset(keys[5],[[9.248,9.886,'@z211.1.1e1',7.028,7.448]])
wordset(keys[6],[[16.097,16.658,'z95.94',1.062,1.469]])
wordset(keys[7],[[6.811,7.57,'@b19.1.1a',8.959,9.698],[7.612,8.455,'@x7.2.3e5',2.51,3.228],[18.008,18.45,'@x20.4.2e4',20.489,20.943],[20.186,21.011,'z94.22',3.504,3.992]])
wordset(keys[8],[[20.117,20.557,'@b23.2.4',3.709,4.17]])
for k in keys:
 r[k]=manual(k);sc,df,tx=verify(k,r[k]);print(k,sc,','.join(df), flush=True)
write('adv-recipe.json',r)
review(keys,'xx01',True)
