"""Additional worked examples, keyed to their actual textbook unit and caption onset."""
from steady import *
import cut,steady,sys
from reme import splitdata
from webdata import jsfile
names[27]='难点加讲'
def use():
 entries=read('source/advanced.json')
 spec=read('adv-recipe.json')
 man=read('manual.json')
 return [(t,man.get(t['id'],spec[t['id']]))for t in entries if t['id'] in spec and man.get(t['id'],spec[t['id']])!='skip']
def ready():
 return [c for c in B if c in {r['key']for r,s in use()}]
def extra():
 return out/'加讲'
def vid(n):
 assert n==27
 return extra()/'难点加讲.mp4'
def state(v):
 t=v['ref'];return t.startswith('x')and len(v['marks'])==len(v['m'])and v['m']and len(v['q'])and 'tm'in v
def renderbase(key,entries,keep_pcm=True):
 g={r['id']:r for r,s in entries};cues={}
 v=cut.Collector(27)
 for c in ready():
  z=cut.chbits(c);v.cs.append(z)
  for r,s in entries:
   if r['key']!=c:continue
   ref=r['id']
   sig,pts=splitdata(ref,s)
   labels=r['notes']
   ii=[i for x,y in s.get('rows')or[[0,len(labels)]]for i in range(x,y)]
   assert len(pts)==len(ii)
   labels=[labels[i] for i in ii]
   seg=v.segment(c,'point',r['title'],cut.speak(sig,pts),tags=labels,pause=.218,ref=ref)
   seg['idx']=[sum(len(t[2])for t in pts[:j])for j in range(len(pts))]
   seg['storyboard']=[r['type'],''.join(r['icons'][i]for i in ii),[r['lines'][i]for i in ii],labels]
   cues[ref]=dict(label=r['title'],notes=labels,desc=seg['storyboard'][2],rows=[t[2]for t in pts])
 d=v.finish(key,writewaves=keep_pcm)
 for s in d['steps']:
  assert state(s),s['ref']
  assert all(a<b for a,b in zip(s['marks'],s['marks'][1:]))
  assert ''.join(p[2] for p in s['q'])==''.join(cues[s['ref']]['rows'])
  assert all(180<q[1]-q[0]<11300 and len(q[2])<=29 for q in s['q']),(s['ref'],s['q'])
 write(str(key)+'.cards',cues)
 return d,cues
def web(d,cues):
 units=[];lesson={};cc={};find={}
 for u in d['units']:
  c=u['c'];q='x'+c;plist=[s for s in d['steps']if s['c']==c];c0=plist[0];card=cues[c0['ref']]
  units.append(dict(**{i:j for i,j in u.items()if i not in ['n','c','type','group','key']},c=q,base=c,n=27,type='extraMG',group=names[u['n']],key='、'.join(s['h'] for s in plist[:2])))
  seq=[]
  for step in plist:
   m=cues[step['ref']]
   seq.append(dict(id=step['ref'],at=step['a']-u['start'],**m))
  lesson[q]=dict(plus=seq,source=c)
  cc[q]=[[s[0]-u['start'],s[2]]for p in plist for s in p['q']]
  find[q]=' '.join([t['label']+' '+' '.join(t['notes']+t['desc'])for t in seq])
 return dict(book=d,units=units,lesson=lesson,find=find,cc=cc)
def export(k,d,cues):
 extra().mkdir(parents=True,exist_ok=True)
 q=k.with_suffix('.m4a')
 afrate(27,k.with_suffix('.wav'),q,os.environ.get('AQ','49'))
 verify_plus(d,q)
 for ext in ['.srt','.cards','.json']:stablecopy(k.with_suffix(ext),Path('final')/('ch27'+ext))
 stablecopy(k.with_suffix('.srt'),extra()/'难点加讲.srt')
 stablecopy(q,wt(27))
 jsfile(site/'more.js','window.MGMore=',web(d,cues))
 print('MGMore',q.stat().st_size,(site/'more.js').stat().st_size,'site bytes',sum(x.stat().st_size for x in site.rglob('*')if x.is_file()))
def verify_plus(d,aud,video=False):
 import numpy as np
 dur=d['total']/1000;f=ffinfo(aud,video)
 assert abs(float(f['format']['duration'])-dur)<.075
 if video:
  v,a=f['streams'][:2];assert v['codec_name']=='h264' and v['avg_frame_rate']=='24/1'
  assert v['width']==1280 and v['height']==720 and a['codec_name']=='aac'
  assert abs(float(v['duration'])-dur)<.046 and abs(float(a['duration'])-dur)<.046
  assert int(v['nb_frames'])==math.ceil(dur*24)
  assert len(f['chapters'])==len(d['units'])
  for j,(m,u)in enumerate(zip(f['chapters'],d['units'])):
   assert abs(float(m['start_time'])*1000-(u['start'] if j else 0))<1.6
   assert m['tags']['title'].strip()==u['c']+'  '+u['h']
 else:assert f['streams'][0]['codec_name']=='aac'
 y=sh(['ffmpeg','-v','error','-nostdin','-i',aud,'-vn','-ar','16000','-ac','1','-f','f32le','pipe:1'],stdout=sp.PIPE)
 p=np.frombuffer(y.stdout,'<f4')
 assert abs(len(p)/16000-dur)<.078
 rms=np.mean(p[:len(p)//160*160].reshape(-1,160)**2,axis=1)
 x=np.flatnonzero(rms>.0025**2)
 gap=float(max(max(np.diff(x)-1),x[0],len(rms)-x[-1])*.01);peak=float(np.max(abs(p)))
 assert gap<1.12 and peak<.998,(gap,peak)
 assert [u['c']for u in d['units']]==ready()
 assert all(state(s)for s in d['steps'])
 r=dict(n=27,duration=d['total'],units=len(d['units']),parts=len(d['steps']),cues=sum(len(x['q'])for x in d['steps']),gap=round(gap,3),peak=round(peak,3),bytes=aud.stat().st_size)
 print('Verified',aud.name,r)
 write(Path('qa')/(('export'if video else 'online')+'ch27.json'),r)
def check27(n,d,vid,aud):
 assert n==27
 verify_plus(d,vid,True);verify_plus(d,aud)
def main():
 opt=sys.argv[1:]
 if 'check'in opt:return check27(27,read('final/ch27.json'),vid(27),wt(27))
 if 'web'in opt:return jsfile(site/'more.js','window.MGMore=',web(read('final/ch27.json'),read('final/ch27.cards')))
 with tempfile.TemporaryDirectory(prefix='shorts-',dir='/dev/shm')as t:
  k=Path(t)/'ch27';d,cues=renderbase(k,use())
  if 'dry' in opt:
   for suffix in ['.json','.cards','.srt']:stablecopy(k.with_suffix(suffix),Path('draft')/('ch27'+suffix))
   return
  if 'release'in opt:export(k,d,cues)
  if 'video'in opt:
   assert digest(k.with_suffix('.json'))==digest('final/ch27.json')
   steady.mp=vid;steady.check=check27
   steady.assembled(27,k,d)
if __name__=='__main__':main()
