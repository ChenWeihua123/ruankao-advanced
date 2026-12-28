from tune76 import *
keys='x18.1.3e1 x18.2.3e1 x18.5.3e1 x18.7.3e1 x24.2.2e6 x4.2.1e3'.split()
r=read('adv-recipe.json')
for k in keys:
 if k not in read('manual.json'):fixdata(k,r[k])
wordset(keys[0],[[18.276,19.16,'@6.4.5',14.301,15.039]])
updateEdit(keys[1],[('prune',[1])])
wordset(keys[2],[[18.658,19.717,'@18.5.2',11.139,11.968],[19.717,20.605,'@20.1.3',13.898,14.765]])
wordset(keys[3],[[8.625,8.854,'@7.2.3',1.842,2.081],[13.775,14.586,'@z224.2.3e1',.978,1.645]])
updateEdit(keys[4],[(1,{2:'@x5.1.2e4',3:21.004,4:21.214}),(2,{4:3.012})])
wordset(keys[5],[[15.116,15.527,'@x16.6.3e8',20.939,21.30],[15.527,15.764,'@b5.3.3',7.034,7.254]])
for k in keys:
 r[k]=manual(k);sc,df,tx=verify(k,r[k]);print(k,sc,','.join(df), flush=True)
write('adv-recipe.json',r)
review(keys,'test189',True)
