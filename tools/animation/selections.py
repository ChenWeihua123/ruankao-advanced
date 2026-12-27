from storychecks import *
fixes={
 '1.1.1':[(17.818,18.52,'z91.27',4.225,4.865)],
 '1.1.2':[(10.135,10.715,'z1.1.3r',5.601,6.037),(5.931,7.314,'z95.1',6.36,7.68)],
 '1.2.1':[(3.843,4.575,'z97.2.2',.52,1.124)],
 '1.2.2':[(5.716,6.803,'z99.1.2.2',6.58,7.38)],
 '1.2.3':[(8.744,9.31,'1.4.4',.176,.627)],
 '1.4.2':[(.33,.79,'z95.234r',4.65,5.133)],
 '1.4.3':[(9.194,9.564,'z97.1.5',5.942,6.33)],
 '1.4.4':[(9.361,9.93,'@1.5.1',4.609,5.037)],
 '1.5.1':[(1.372,1.791,'13.5.2d',3.2,3.65)],
 '1.5.2':[(13.736,14.258,'z95.20r',6.788,7.117),(6.564,7.19,'z99.1.6r',1.648,2.086)]
}
changes.update(fixes)
def splitcuts(k,overrides=None):
 x=norm(take('@'+k))
 rows=read(f'meta/{k}.json')['transcript']
 parts=[[v['start'],v['end'],v['text']]for v in rows]
 specs=changes.get(k,[]) if overrides==None else overrides
 for spec in specs:
  i,j,src,a,b,*etc=spec
  x=replace(x,*spec)
  dt=b-a-j+i
  for r in parts:
   if r[0]>i+.12:r[0]+=dt
   if r[1]>i+.07:r[1]+=dt
 return x,parts
if __name__=='__main__':
 render(['1.1.2','1.4.2','1.5.2'])
