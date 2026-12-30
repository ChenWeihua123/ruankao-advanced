"""Audit the delivery files, including the last frame, without changing the delivered streams."""
from produce import *
from compose import tc
from fractions import Fraction
from contextlib import contextmanager
import re
@contextmanager
def verification_lock(id):
 # Two verification queues may reach the same episode. Check its digest again
 # after acquiring the lock, so only one full decode is needed.
 try:import fcntl
 except ImportError:
  yield
  return
 with (LOG/(id+'.verify.lock')).open('a')as file:
  fcntl.flock(file,fcntl.LOCK_EX)
  yield
def sha(file):
 with Path(file).open('rb')as f:
  return hashlib.file_digest(f,'sha256').hexdigest()
def check_srt(plan):
 id=plan['id']
 expected=j('work/plans/'+id+'.captions.json')
 assert len(expected)==plan['captionCount']
 file=CAP/(ident(plan)+'.srt')
 srt=file.read_text(encoding='utf-8')
 end=0;count=0
 assert len(expected)==sum(len(c['q'])for c in plan['cuts'])
 for num,shot in enumerate(plan['cuts']):
  fps=plan['fps']
  offset=round((shot['fromFrame']+shot['lead'])*1000/fps)-shot.get('offset',0)
  assert shot['end']==(plan['cuts'][num+1]['fromFrame']if num+1<len(plan['cuts'])else plan['frames'])
  assert shot['end']>shot['fromFrame'] and shot['fromFrame']>=0
  for t,u,text in shot['q']:
   line=expected[count]
   count+=1
   assert line['text']==text and text.strip() and '\ufffd' not in text
   a,b=line['startMs'],line['endMs']
   assert 0<=end<=a<b<=plan['frames']*1000/fps+1,(id,a,b,text)
   assert abs(a-(t+offset))<=1 and abs(b-(u+offset))<55,(id,t,u,offset,a,b)
   assert a>=shot['fromFrame']*1000/fps-46 and b<=shot['end']*1000/fps+46
   end=b
 data=''.join(str(i+1)+'\n'+tc(r['startMs'])+' --> '+tc(r['endMs'])+'\n'+r['text']+'\n\n'for i,r in enumerate(expected))
 assert data==srt,(id,'srt differs from on-screen text')
 return {'count':len(expected),'sha256':sha(file)}
def stream_meta(plan):
 path=titlepath(plan);id=plan['id'];rate=plan['fps']
 a=inspect(path,plan,final=True)
 v=next(s for s in a['streams'] if s['codec_type']=='video')
 sound=next(s for s in a['streams'] if s['codec_type']=='audio')
 assert int(sound['channels'])==(2 if id=='Promo' else 1)
 assert Fraction(v['avg_frame_rate'])==rate and Fraction(v['r_frame_rate'])==rate,v['avg_frame_rate']
 assert 600<=plan['frames']/rate<=3600
 if id=='Promo':assert plan['frames']==600*rate
 for b,c in zip(a['chapters'],a['chapters'][1:]):
  assert abs(float(b['end_time'])-float(c['start_time']))<.002
 assert abs(float(a['chapters'][-1]['end_time'])-plan['frames']/rate)<.01
 # Long movies may have over a megabyte of time-to-sample tables in their moov atom.
 atoms=[]
 with path.open('rb')as f:
  while f.tell()<path.stat().st_size:
   pos=f.tell()
   size=int.from_bytes(f.read(4),'big');name=f.read(4)
   if size==1:size=int.from_bytes(f.read(8),'big')
   if size==0:size=path.stat().st_size-pos
   assert size>=8 and pos+size<=path.stat().st_size,(name,pos,size)
   atoms.append(name); f.seek(pos+size)
 assert atoms.index(b'moov')<atoms.index(b'mdat'),atoms
 return {'id':id,'name':path.name,'bytes':path.stat().st_size,'sha256':sha(path),
  'seconds':round(plan['frames']/rate,3),'frames':plan['frames'],'rate':rate,'chapters':len(a['chapters']),
  'sound':sound['codec_name'],'channels':sound['channels'],'AV_ms':round(1000*(float(sound['duration'])-float(v['duration'])),2),
  'captions':check_srt(plan)}
def decode(plan):
 path=titlepath(plan);id=plan['id']
 log=LOG/(id+'.watch.log')
 # Full H.264 and AAC decode. Downsampling happens only after decoding, in the motion detector.
 cmd=['ffmpeg','-nostdin','-nostats','-hide_banner','-loglevel','info','-xerror','-progress','pipe:1','-threads','1','-filter_threads','1',
  '-i',str(path),'-map','0:v:0','-map','0:a:0','-vf','scale=384:216:flags=fast_bilinear,blackdetect=d=0.25:pix_th=0.08,freezedetect=n=-70dB:d=4',
  '-af','silencedetect=n=-44dB:d=11,ebur128=peak=true:framelog=verbose','-fps_mode','passthrough','-f','null','-']
 with log.open('wb')as err:
  proc=sp.run(cmd,check=True,stderr=err,stdout=sp.PIPE)
 status=dict(line.split('=',1) for line in proc.stdout.decode().strip().splitlines() if '=' in line)
 assert status['progress']=='end' and int(status['frame'])==plan['frames'] and not int(status['drop_frames']) and not int(status['dup_frames']),status
 msg=log.read_text(errors='replace')
 num=lambda p:float(re.findall(p+r'\s+(-?[0-9.]+)',msg)[-1])
 vol,peak,ran=num('I:'),num('Peak:'),num('LRA:')
 motion=[tuple(map(float,b)) for b in re.findall(r'freeze_start:\s*([0-9.]+).*?freeze_duration:\s*([0-9.]+)',msg,re.S)]
 black=[float(b)for b in re.findall(r'black_start:\s*([0-9.]+)',msg)]
 quiet=[float(b)for b in re.findall(r'silence_start:\s*([0-9.]+)',msg)]
 assert not black and -21.5<=vol<=-14.0 and peak<-.35,(id,black,vol,peak)
 return dict(decoded=int(status['frame']),integratedLUFS=vol,peakDBTP=peak,rangeLU=ran,black=black,
  holds=motion,long_silences=quiet,mode='full_decode')
def verify(id,stream_only=False):
 with verification_lock(id):return verify_unlocked(id,stream_only)
def verify_unlocked(id,stream_only=False):
 plan=j('work/plans/'+id+'.json')
 if not titlepath(plan).exists():
  print('Waiting for master',id);return
 t=time.monotonic()
 record=stream_meta(plan)
 if stream_only:
  print(id,record['frames'],'frames',record['AV_ms'],'ms',record['captions']['count'],'subtitles')
  return
 dest=LOG/(id+'.checked.json')
 if dest.exists() and j(dest)['sha256']==record['sha256'] and j(dest).get('captions')==record['captions'] and not os.getenv('REDO_CHECK'):
  print(id,'already decoded and checksums match');return
 stamp(id,'checking',record['frames'],'frames')
 info=decode(plan)
 assert sha(titlepath(plan))==record['sha256'],'file edited during checks'
 record.update(info)
 dest.write_text(json.dumps(record,ensure_ascii=False,indent=1)+'\n')
 stamp(id,info['decoded'],'frames OK',info['integratedLUFS'],'LUFS',info['peakDBTP'],'dBTP',
  len(info['holds']),'holds',len(info['long_silences']),'long silences',round(time.monotonic()-t,1),'s')
if __name__=='__main__':
 args=sys.argv[1:];fast='--metadata' in args
 if fast:args.remove('--metadata')
 for id in args or [p['id'] for p in j('work/plans/catalog.json')]+(['Promo']if Path('work/plans/Promo.json').exists()else []):
  verify(id,fast)
