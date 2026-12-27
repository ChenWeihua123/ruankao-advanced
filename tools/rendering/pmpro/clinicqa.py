from clinicvideo import *
from collections import Counter
import difflib
def dec(p):
 b=sp.check_output(['ffmpeg','-v','error','-xerror','-nostdin','-threads','1','-i',str(p),'-map','0:a','-ac','1','-ar','16000','-f','f32le','pipe:1','-threads','1','-map','0:v','-an','-fps_mode','vfr','-f','null','-'])
 return np.frombuffer(b,dtype='<f4')
def audd(p):
 return np.frombuffer(sp.check_output(['ffmpeg','-v','error','-nostdin','-i',str(p),'-map','0:a','-ac','1','-ar','16000','-f','f32le','pipe:1']),dtype='<f4')
def stats(x):return float(np.linalg.norm(x)/max(1,len(x))**.5)
def review(n):
 f='c'+str(n)
 src=work/(f+'.json');data=read(src)
 y=audd(work/(f+'.wav'))
 length=data['length'];sec=length/F
 record=dict(n=n,file=f+'.mp4',duration=data['seconds'],units=len(data['items']),parts=len(data['parts']),voice=round(sum(c['duration']for c in data['parts']),3),captions=len(data['subs']),json=digest(src),srt=digest(src.with_suffix('.srt')))
 assert abs(len(y)-round(sec*16000))<=1
 assert data['subs']==[s for u in data['items']for s in u['caption']]
 assert all(0<=a<b<=sec for a,b,t in data['subs'])
 assert srtstr(data['subs'])==src.with_suffix('.srt').read_text(encoding='utf-8-sig')
 assert ''.join(x['label']for x in data['parts'])==''.join(t for a,b,t in data['subs'])
 assert [u['code']for u in data['items']]==[u['code']for u in chapters[n]]
 assert sorted(x['key']for x in data['items'])==sorted(r[0]for r in pick_order(n))
 previous=0
 for i,u in enumerate(data['items']):
  c=u['code'];q=quizzes[c];unit=bycode[c]
  assert sorted(u['options'])==sorted(q['choices']) and u['options'][u['key']]==q['choices'][0]
  assert u['q']==q['q'] and u['clue']==q['clue'] and u['ex']==q['ex']
  assert u['start']==previous and u['stop']-u['reveal']>=5*F and u['reveal']-u['start']>=6*F
  previous=u['stop']
  assert (unit.get('page')or 0)<=u['page']==q['page']<=(unit.get('end')or 0)
  if c in off_days or 'z99.'+c in reject:assert not u['caption']
  else:assert u['caption'] and all(u['reveal']/F<t<z<u['stop']/F for t,z,s in u['caption'])
  for k,l in zip(u['caption'],u['caption'][1:]):assert k[1]<=l[0]
  t=stats(y[round(u['start']*16000/F):round(u['reveal']*16000/F)])
  assert t<.0001,(n,c,t)
  sz,parts=split_fit(u['q'],43,1164)
  assert sz>28 and max(len(t)for t in parts)<=50
 assert previous==length
 for hq in (True,False):
  subdir='hq'if hq else 'web'
  p=root/subdir/(f+'.mp4')
  assert p.read_bytes().find(b'moov')<p.read_bytes().find(b'mdat')
  with av.open(str(p))as fobj:
   v,a=fobj.streams
   assert v.codec_context.name=='h264'and a.codec_context.name=='aac' and v.codec_context.width==(1280 if hq else 960) and v.codec_context.height==(720 if hq else 540)
   assert a.metadata['language']=='zho' and not a.start_time and not v.start_time
   assert abs(float(v.duration*v.time_base)-sec)<.0001 and abs(float(a.duration*a.time_base)-sec)<.008
   key=set();idx=set();last=-1
   for pak in fobj.demux(v):
    if pak.pts is None:continue
    index=round(pak.pts*v.time_base*F)
    assert last<index<=last+24,(last,index)
    last=index;idx.add(index)
    if pak.is_keyframe:key.add(index)
   assert last==length-1 and len(idx)==v.frames
   for u in data['items']:
    assert u['start']in idx and u['reveal']in idx and u['reveal']+4 in idx
    assert u['start']-max(f for f in key if f<=u['start'])<42*F
    if hq:assert u['start']in key
    for start,end,txt in u['caption']:assert math.ceil(start*F-1e-7) in idx
  x=dec(p)
  assert abs(len(x)-len(y))<815 and np.max(np.abs(x))<1,(len(x),len(y),np.max(np.abs(x)))
  matches=[]
  for row in data['parts']:
   t=round(row['fromTime']*16000);end=t+round(row['duration']*16000)
   l=x[t:end];r=y[t:end]
   ratio=float((l*r).sum()/np.sqrt((l*l).sum()*(r*r).sum()))
   assert ratio>.941,(n,row['k'],ratio)
   matches.append(ratio)
  record[subdir]=dict(frames=len(idx),key=len(key),correlation=min(matches or [1]),peak=float(np.max(abs(x))))
  record['original'if hq else 'hash']=digest(p);record['origSize'if hq else 'size']=p.stat().st_size
 print(n,record['units'],record['duration'],record['size'],round(record['web']['correlation'],6),flush=True)
 write(work/f'c{n}-qa.json',record)
 return record
if __name__=='__main__':
 numbers=list(range(1,27))if 'all'in sys.argv else [int(k)for k in sys.argv[1:]if k.isdigit()]
 with ThreadPoolExecutor(max_workers=2)as pool:rs=list(pool.map(review,numbers))
 print({k:round(sum(z[k]for z in rs),3)for k in ['duration','units','parts','voice','captions','size','origSize']})
 if 'all'in sys.argv:write(root/'qa.json',rs)
