from words import *
from patch import changes
changes.update({
 '1.1.2':[(10.135,10.688,'z1.1.3r',5.583,6.052),(5.931,7.314,'z95.1',6.36,7.68)],
 '1.2.1':[(3.84,4.522,'z97.2.2',.484,1.121)],
 '1.2.2':[(5.716,6.796,'z99.1.2.2',6.568,7.38)],
 '1.2.3':[(8.744,9.31,'1.4.4',.176,.627)],
 '1.4.2':[(.346,.815,'z97.1.8',12.016,12.45)],
 '1.4.3':[(9.194,9.564,'z97.1.5',5.942,6.33)],
 '1.4.4':[(9.361,9.93,'@1.5.1',4.609,5.037)],
 '1.5.1':[(1.372,1.791,'13.5.2d',3.2,3.625)],
 '1.5.2':[(13.736,14.258,'z95.20r',6.738,7.218),(6.564,7.19,'z99.1.6r',1.648,2.086)]
})
def render(keys):
 tracks=[]
 for k in keys:
  y=norm(take('@'+k));times=[]
  for i in changes.get(k,[]):
   y=replace(y,*i)
   times.append((i[0],i[1],i[4]-i[3]-(i[1]-i[0])))
  save('draft/'+k+'.wav',y)
  v=sorted(times);ds=0
  for z,t in enumerate(v):
   a,b,dt=t;start=max(0,a-1.1+ds);e=min(len(y)/R,b+1.16+ds+dt)
   tracks.extend([np.zeros(rc(.23)),y[rc(start):rc(e)]])
   ds+=dt
 if tracks:save('draft/changes.wav',np.concatenate(tracks))
if __name__=='__main__':
 keys=sys.argv[1:] or list(changes);render(keys)
