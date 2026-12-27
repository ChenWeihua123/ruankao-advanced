from words import *
changes={'1.1.1': [(17.818, 18.52, 'z91.27', 4.225, 4.865)], '1.1.2': [(10.147, 10.612, 'z1.1.3r', 5.599, 6.071), (5.931, 7.314, 'z95.1', 6.36, 7.68)], '1.1.3': [(1.695, 2.202, '1.1.3', 3.346, 3.8)], '10.7.2r': [(18.152, 19.4, 'z95.162', 4.02, 5.099), (10.41, 10.864, 'z96.18r', 12.682, 13.046), (2.265, 2.94, 'z96.18r', 12.68, 13.307)], '1.2.1': [(3.962, 4.57, '1.2.1', 7.236, 7.948)]}
def new(k,changes=changes):
 x=norm(take('@'+k))
 for sp in changes.get(k,[]):x=replace(x,*sp)
 return x
def make(keys):
 tracklist=[]
 for k in keys:
  y=new(k);save('draft/'+k+'.wav',y);print(k,round(len(y)/R,3),flush=True);tracklist.extend([y,np.zeros(rc(.34))])
 save('draft/check.wav',np.concatenate(tracklist))
if __name__=='__main__':make(sys.argv[1:] or list(changes))
