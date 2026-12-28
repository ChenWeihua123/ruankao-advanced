from tune76 import *
keys='x23.3.4e2 x2.1.3e2 x2.1.3e4 x24.2.2e6 x20.4.2e7'.split()
r=read('adv-recipe.json')
for k in keys:
 if k not in read('manual.json'):fixdata(k,r[k])
k=keys[0]
wordset(k,[[12.75,13.154,'@b23.3.3',5.21,5.646]])
k=keys[1]
wordset(k,[[11.352,12.089,'z95.37r',2.982,3.605]])
k=keys[2]
wordset(k,[[16.48,17.343,'@z22.1.3e2',14.117,15.045],[5.993,6.634,'@z26.3.2e1',1.414,1.976],[10.621,11.294,'@z26.3.2e1',1.406,1.984],[10.252,10.621,'@z22.1.3e2',15.482,15.806]])
k=keys[3];wordset(k,[[4.394,4.572,'@x5.1.2e4',21.003,21.181],[4.239,4.394,'@15.6.1',2.835,3.008]])
k=keys[4];wordset(k,[[3.874,4.081,'@19.3.2',15.841,16.019],[4.081,4.426,'@x20.4.2e7r',4.798,5.283]])
for k in keys:
 r[k]=manual(k);sc,df,tx=verify(k,r[k]);print(k,sc,','.join(df), flush=True)
write('adv-recipe.json',r)
review(keys,'ax11',True)
