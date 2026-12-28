from tune76 import *
keys='x20.4.2e7 x5.1.2e3 x5.1.2e6 x5.1.2e5 x7.2.3e2 x7.2.3e3 x7.2.3e5 x24.2.2e7 x24.2.2e6'.split()
r=read('adv-recipe.json')
for k in keys:
 if k not in read('manual.json'):fixdata(k,r[k])
k=keys[0];updateEdit(k,[(1,{0:4.572,1:5.135,3:13.781,4:13.978})],s=r[k])
k=keys[1];updateEdit(k,[(0,{3:3.339,4:3.552}),(2,{3:3.341,4:3.551})])
k=keys[2];updateEdit(k,[(3,{4:.437}),(2,{3:10.418})])
k=keys[3];updateEdit(k,[(6,{1:6.928,4:2.635})])
k=keys[4];updateEdit(k,[(0,{0:13.736,1:13.935,3:17.768,4:17.894})])
k=keys[5];updateEdit(k,[(0,{1:12.369,4:6.897})])
k=keys[6];updateEdit(k,[(0,{4:13.068,1:13.349})])
k=keys[7];updateEdit(k,[(2,{0:8.891})])
k=keys[8];updateEdit(k,[(1,{1:4.526,3:2.264,4:2.409}),(2,{4:3.024})])
for k in keys:
 r[k]=manual(k);sc,df,tx=verify(k,r[k]);print(k,sc,','.join(df), flush=True)
write('adv-recipe.json',r)
review(keys,'ax08',True)
