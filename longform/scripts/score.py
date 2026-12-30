"""Frame-locked stereo score for 知序. One uninterrupted ten-minute master."""
from mix import *

def sec(n):
 return round(n*R)

# Each cue is an original recording. Position, take, in, out, entry and exit fades, level during speech.
# The first stop in tracks coincides with M being shortened on screen. The closing strings
# peak as the circled answer turns into the lost point.
cues=[
 (0,'flight',0,59.12,.007,1.13,-33.8),
 (56.07,'sunrise',66.72,76.27,1.11,1.36,-38.7),
 (63.94,'tracks',0,90.59,.22,1.67,-34.4),
 (151.10,'coins',0,82.5,1.17,1.67,-34.1),
 (231.55,'library',0,57.83,.19,2.08,-34.8),
 (285.31,'library',65.22,98.45,.49,1.16,-34.3),
 (318.97,'questions',0,99.92,.048,2.37,-35.0),
 (415.93,'ink',0,84.79,1.72,2.11,-35.1),
 (497.95,'tracks',49.03,91.04,.53,1.86,-35.6),
 (540.20,'sunrise',0,59.80,.18,.77,-33.0),
]

def voice_track(plan):
 track=np.zeros(sec(600),np.float32)
 cuts=j('work/plans/Promo.audio.json')
 prev=0
 assert len(cuts)==len(plan['cuts'])
 for shot,cut in zip(plan['cuts'],cuts):
  word=cut['track']
  start=cut['start']*(R//plan['fps'])
  x=get_take(word)
  assert start>=prev and start+len(x)<=shot['end']*R//plan['fps']+sec(.005)
  assert abs(len(x)-sec(cut['lengthMs']/1e3))<sec(.015)
  add(track,fade(x,.003,.008),start)
  prev=start+len(x)
 return track

def under(voice):
 # Low-rate control signal holds the level through consonants and gaps within sentences.
 n=round(R*.025)
 env=np.mean(voice.reshape(-1,n)**2,axis=1)
 spoken=np.clip((10*np.log10(1.e-9+env)+45)/13.,0,1)
 spoken=maximum_filter1d(spoken,17,origin=2,mode='nearest')
 spoken=uniform_filter1d(uniform_filter1d(spoken,13),13)
 # The last little flourish over the static access code is allowed to ring.
 lifts=[(0,3),(.2,0),(1,0),(9,0),(10,-1),(12,0),(15,1),(16,0),(19,0),
  (22,3),(45,3),(49.6,0),(64,0),(88,-.6),(121,-1.1),(126,-2.2),(128,0),
  (228,0),(232,1),(239,0),(327,0),(329,-1),(331,0),(358,0),
  (491,0),(514,0),(537,.35),(540,1.7),(546,1.4),(553,0),(577,0),
  (585,1.5),(590,1.4),(591.66,1.4),(594,0),(596.36,2),(597.24,5),(599.95,3)]
 t=np.arange(len(spoken))*.025
 lift=5.2*(1-spoken)+np.interp(t,*zip(*lifts))
 gain=10**(lift/20)
 return np.stack([gain,np.roll(gain,-1)],axis=1).astype(np.float32)

def score(voice):
 mix=np.zeros((len(voice),2),np.float32)
 for time,stem,start,end,head,tail,level in cues:
  x=pcm('work/takes/'+stem+'.wav',start,end-start,2)
  assert abs(len(x)-sec(end-start))<sec(.014)
  x=fade(normal(x,level),head,tail)
  add(mix,x,sec(time))
  print(stem,time,'→',round(time+len(x)/R,2),round(db(float(np.max(np.abs(x)))),1),'dBFS')
 env=under(voice)
 grain=np.arange(1200,dtype=np.float32)/1200
 # Work in blocks to keep memory bounded while production workers run.
 for i in range(0,len(env),480):
  g=env[i:i+480]
  wave=g[:,:1]*(1-grain)+g[:,1:]*grain
  mix[i*1200:i*1200+wave.size]*=wave.reshape(-1,1)
 return mix

# In, out, peak and ramp length of each live prop effect. The room floor is attenuated
# independently from the transients. None of these cues is derived from the spoken track.
fxs={'write':(9.738,11.441,-34.,.055,.119),'circle':(12.045,12.713,-34.,.07,.067),
     'tap':(7.971,8.312,-23.,.003,.067),'bell':(15.30,16.29,-26.8,.002,.27)}
def effects(mix,plan):
 sounds=pcm('work/takes/fx.wav',channels=2)
 slots={c['scene']:(c['fromFrame']+c['lead'])/plan['fps'] for c in plan['cuts']}
 def cue(scene,t,what,pan=0,dB=0,length=None):
  pos=sec(slots[scene]+t)
  a,b,level,head,tail=fxs[what]
  if length:b=min(b,a+length)
  sound=sounds[sec(a):sec(b)].copy()
  peak=np.max(abs(sound))
  sound*=10**((level+dB)/20)/peak
  sound*=np.array([np.sqrt(1-pan),np.sqrt(1+pan)],np.float32)
  assert 0<=pos<len(mix)-len(sound)
  add(mix,fade(sound,head,tail),pos)
 cue('hook',.54,'tap',.23,-3)
 cue('hook',3.13,'tap',-.33)
 cue('hook',5.26,'bell',.3,-1)
 cue('hook',6.85,'write',.04,0,.96)
 cue('hook',8.52,'tap',.15,1)
 cue('hook',13.068,'circle',.39,1.7)
 cue('desk',5.62,'circle',-.24,1)
 cue('desk',8.18,'write',.13,1)
 cue('welcome',13.32,'tap',-.42,-1)
 cue('lab',1.14,'tap',.08,-.5)
 cue('lab',11.91,'tap',.37,-1.6)
 cue('race',7.83,'tap',.18,-1.6)
 cue('cutOne',5.99,'tap',-.18)
 cue('cutTwo',4.49,'tap',-.18,.7)
 cue('common',4.73,'tap',.43,-1)
 cue('common',6.93,'circle',.07,-1)
 cue('save',.55,'tap',.46,-1)
 cue('save',1.2,'tap',.46,-1)
 cue('save',11.19,'bell',.32,-.8)
 cue('budget',1.2,'tap',.38,-2.3)
 cue('memo',2.96,'write',-.04)
 cue('memo',9.93,'write',.02)
 cue('reel',14.0,'tap',.25,-1.6)
 cue('bookmark',6.11,'tap',.43,-.3)
 cue('bookmark',7.76,'write',.24)
 cue('library',14.25,'bell',.25,-2.4)
 cue('course',12.38,'tap',.23,-1.5)
 cue('retry',13.99,'bell',.2,-2)
 cue('change',4.01,'tap',-.3,-.4)
 cue('evidence',4.69,'write',.02,1.1)
 cue('process',11.4,'bell',.37,-2.7)
 cue('paper',6.27,'write',-.08)
 cue('paper',14.16,'tap',.33,-1.6)
 cue('draft',7.39,'circle',-.28,1.4)
 cue('seat',7.75,'tap',0,-2)
 cue('flow',11.16,'tap',.36,-1.4)
 cue('print',10.98,'tap',.22,-1.3)
 cue('print',13.61,'tap',.22,-1.3)
 cue('plan',5.59,'tap',-.28,-2.5)
 cue('backup',10.07,'tap',.35,-2.2)
 cue('return',8.39,'circle',0,1.6)
 cue('return',11.35,'bell',.31,1.1)

if __name__=='__main__':
 plan=j('work/plans/Promo.json')
 assert plan['fps']==30 and plan['frames']==18000
 speech=voice_track(plan)
 mix=score(speech)
 effects(mix,plan)
 # Dual-mono speech is centred. The music and effects retain their stereo placement.
 mix+=speech[:,None]*.95
 fade(mix,.004,.128)
 save_mix('Promo',mix,2,'192k')
