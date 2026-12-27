"""Render high-contrast synchronized Simplified Chinese captions with original vector motion and AAC narration."""
import json,os,sys,subprocess as sp,math,shutil
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import assemble
os.chdir(Path(__file__).parent.resolve())
import multiprocessing as mp
sys.path.insert(0,'../video')
import make
exp=assemble.export
meta=json.load(open('captions.json'))
vv={v['id']:v for v in meta}
narr=json.load(open('narr.json'))
done=Path('rendered');done.mkdir(exist_ok=True)
make.media=done
def srtstamp(t):
 ms=round(t*1000);return '00:%02d:%02d,%03d'%(ms//60000,(ms//1000)%60,ms%1000)
def renderNew(id):
 v=vv[id]
 srt=[]
 detail=json.load(open('tracks/'+id+'.json'))
 for i,s in enumerate(v['scenes']):
  k=id+'-s'+str(i)
  line=narr[k].strip()
  assert line and len(line)<70,(id,k,line)
  s['caption']=line
  t=s['fromSec'];duration=s['seconds']
  lines=make.captions(line)
  if detail[i]['secs'] and detail[i]['secs'] < duration-2.3:
   span=detail[i]['time']+detail[i]['secs']+.95
   end=min(span,t+duration)
  else:end=t+duration
  srt.append(str(i+1)+'\n'+srtstamp(t)+' --> '+srtstamp(end)+'\n'+'\n'.join(lines))
 Path('rendered/'+id+'.srt').write_text('\n\n'.join(srt)+'\n',encoding='utf-8-sig')
 make.render(v)
 dest='rendered/'+id+'-final.mp4'
 cmd=assemble.cmd
 cmd(['ffmpeg','-loglevel','error','-y','-i','rendered/'+id+'.mp4','-i','tracks/'+id+'.wav','-map','0:v:0','-map','1:a:0','-map_metadata','-1','-metadata','title=知序 · '+v['title'],'-metadata:s:a:0','language=zho','-metadata:s:a:0','handler_name=普通话讲解','-c:v','copy','-c:a','aac','-b:a','96k','-movflags','+faststart',dest])
 data=json.loads(cmd(['ffprobe','-v','error','-show_entries','stream=codec_name,codec_type,duration,width,height','-of','json',dest]))
 assert [s['codec_name']for s in data['streams']]==['h264','aac']
 for stream in data['streams']:assert abs(float(stream['duration'])-v['seconds'])<.03,(id,stream)
 dec=cmd(['ffmpeg','-v','error','-xerror','-i',dest,'-map','0:a','-ac','1','-ar','48000','-f','f32le','pipe:1'])
 # AAC samples in final MP4 must be identical to reviewed take mix.
 original=cmd(['ffmpeg','-v','error','-xerror','-i','tracks/'+id+'.mp4','-map','0:a','-ac','1','-ar','48000','-f','f32le','pipe:1'])
 assert dec==original
 cmd(['ffmpeg','-v','error','-xerror','-threads','2','-i',dest,'-map','0:v','-f','null','-'])
 os.replace(dest,exp/(id+'.mp4'))
 (exp/'subtitles').mkdir(exist_ok=True)
 shutil.copyfile('rendered/'+id+'.srt',exp/'subtitles'/(id+'.srt'))
 print('✓',id)
def updateData():
 captions={}
 for v in meta:
  key=v['id']
  if not (exp/'subtitles'/(key+'.srt')).exists():continue
  v['voice']=True
  captions[key]=[]
  for i,s in enumerate(v['scenes']):
   k=key+'-s'+str(i)
   s['spoken']=narr[k].strip()
   captions[key].append(s['spoken'])
 (exp.parent/'data/videos.js').write_text('const videos='+json.dumps(meta,ensure_ascii=False,separators=(',',':'))+';\n')
 print(len(captions),'complete')
if __name__=='__main__':
 ids=[s for s in sys.argv[1:]if s in vv]
 if ids:
  with mp.Pool(2) as pool:pool.map(renderNew,ids,chunksize=1)
 updateData()
