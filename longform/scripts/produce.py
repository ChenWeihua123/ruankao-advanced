"""Render an independent 24 fps master with crash-safe 3 minute reels, then losslessly join."""
import sys,subprocess as sp,time,json,os,shutil,hashlib,traceback
from pathlib import Path
os.chdir(Path(__file__).resolve().parents[1])
D=Path('delivery')
ART=D/'章节'
CAP=D/'字幕'
META=D/'目录'
TEMP=Path('work/reels')
LOG=Path('work/production')
for folder in (ART,CAP,TEMP,LOG,META):folder.mkdir(exist_ok=True,parents=True)
def j(path):return json.loads(Path(path).read_text())
def probe(path):return json.loads(sp.check_output(['ffprobe','-v','error','-show_format','-show_streams','-show_chapters','-of','json',str(path)]))
def ident(plan):
 if plan['id']=='Promo':return '知序-找回那一分'
 return f"{plan['n']:02}-{plan['title']}"
def titlepath(plan):
 return (D if plan['id']=='Promo' else ART)/(ident(plan)+'.mp4')
def inspect(path,plan,frames=None,final=False):
 a=probe(path)
 v=next(s for s in a['streams'] if s['codec_type']=='video')
 rate=plan['fps']
 n=frames or plan['frames']
 assert v['codec_name']=='h264' and v['pix_fmt']=='yuv420p' and v['width']==plan['width'] and v['height']==plan['height'],path
 assert int(v['nb_frames'])==n,(path,n,v['nb_frames'])
 assert abs(float(v['duration'])-n/rate)<.007,(path,v['duration'],n/rate)
 assert float(v['start_time'])<.005,path
 if final:
  voice=next(s for s in a['streams'] if s['codec_type']=='audio')
  assert voice['codec_name']=='aac' and int(voice['sample_rate'])==48000,voice
  assert abs(float(voice['duration'])-n/rate)<.035,(voice,n/rate)
  assert abs(float(voice['start_time']))<.03,voice
  assert len(a['chapters'])==plan['markerCount'],(len(a['chapters']),plan['markerCount'])
  for chapter,(frm,t) in zip(a['chapters'],j('work/plans/'+plan['id']+'.markers.json')):
   assert abs(float(chapter['start_time'])-frm/rate)<=.01 and chapter['tags']['title']==t,(chapter,t)
 return a
def stamp(*x):print(time.strftime('%H:%M:%S',time.gmtime()),*x,flush=True)
def sync(plan,src,concat=False):
 id=plan['id']
 audio=Path('public/mix')/(id+'.m4a')
 if not audio.exists():
  stamp(id,'waiting for its approved mix, saved all completed reels')
  return False
 dest=titlepath(plan);tmp=TEMP/(id+'-mux.mp4')
 sp.run(['ffmpeg','-v','error','-nostdin','-y']+(['-f','concat','-safe','0'] if concat else [])+['-i',str(src),'-i',str(audio),'-f','ffmetadata','-i','work/plans/'+id+'.meta.txt',
  '-map','0:v:0','-map','1:a:0','-c','copy','-map_metadata','2','-map_chapters','2','-metadata:s:a:0','language=zho',
  '-metadata:s:v:0','language=zho','-video_track_timescale',str(plan['fps']*1000),'-movflags','+faststart',str(tmp)],check=True)
 audit=inspect(tmp,plan,final=True)
 # Only after all streams and chapter cues validate, atomically promote the new master.
 tmp.replace(dest)
 shutil.copyfile('work/plans/'+id+'.srt',CAP/(ident(plan)+'.srt'))
 (LOG/(id+'.probe.json')).write_text(json.dumps(audit,ensure_ascii=False,indent=1))
 stamp(id,'MASTER',dest,round(dest.stat().st_size/1e6,2),'MB')
 return True
def remux(id):
 plan=j('work/plans/'+id+'.json');dest=titlepath(plan)
 assert dest.exists()
 return sync(plan,dest)
def run_one(id):
 plan=j('work/plans/'+id+'.json');dest=titlepath(plan)
 if dest.exists() and not os.getenv('FORCE_NEW'):
  inspect(dest,plan,final=True)
  stamp(id,'already validated');return
 d=TEMP/id;d.mkdir(exist_ok=True)
 fps=plan['fps'];frames=plan['frames'];at=time.monotonic()
 step=fps*180;files=[]
 # Pin visuals, plan and render engine for this title even when the next title is being edited.
 lock=d/'timeline.cjs';snap=d/'snapshot.json';origin=Path('work/plans')/(id+'.json')
 if not snap.exists():
  shutil.copyfile(origin,snap);shutil.copyfile('work/timeline.cjs',lock)
 assert snap.read_bytes()==origin.read_bytes(), 'Timeline changed for '+id
 for f in range(0,frames,step):
  end=min(f+step,frames)
  filename=d/f'{f:07}-{end:07}.mp4'
  if filename.exists():
   inspect(filename,plan,end-f)
  else:
   tmp=d/'next.part.mp4'
   assert shutil.disk_usage('.').free>2.2e9,'Running low on render workspace'
   stamp(id,'start',f,end,plan['title'])
   sp.run(['node','--expose-gc','scripts/slice.cjs',id,str(tmp),str(f),str(end),str(plan['width']),'veryfast','19','3'],check=True,env={**os.environ,'PINNED':str(d.resolve())})
   inspect(tmp,plan,end-f);tmp.replace(filename)
  files.append(filename);stamp(id,'saved',end,frames,round(100*end/frames,1),'%')
 concat=d/'concat.txt'
 concat.write_text(''.join("file '"+x.name+"'\n"for x in files))
 if sync(plan,concat,True):
  record={'id':id,'frames':frames,'seconds':round(time.monotonic()-at,2),'renderer':hashlib.sha256(lock.read_bytes()).hexdigest(),'plan':hashlib.sha256(snap.read_bytes()).hexdigest()}
  (LOG/(id+'.done.json')).write_text(json.dumps(record))
  if not os.getenv('KEEP_REELS'):
   for f in files:f.unlink()
def main():
 args=sys.argv[1:] or [a['id'] for a in j('work/plans/catalog.json')]
 if args[0]=='sync':
  for id in args[1:]:remux(id)
  return
 failed=[]
 for id in args:
  try:run_one(id)
  except Exception as e:
   stamp(id,'ERROR',str(e));traceback.print_exc();failed.append(id)
   if len(failed)>=2:break
 if failed:raise SystemExit(', '.join(failed))
if __name__=='__main__':main()
