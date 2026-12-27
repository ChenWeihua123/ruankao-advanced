import json,os,subprocess as sp,re
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import wave,hashlib
from PIL import Image
os.chdir('/workspace/sites/ke-du/dist')
eps=json.loads(Path('data/videos.js').read_text().removeprefix('const videos=').strip().rstrip(';'))
target=[4,2,2,1,1,2,3,4,1,2,1,1,0,3,1,1,0,1,2,2,0,1,0,1,3,1,0,2,0,3,2,2,2,1,3,2,2]
assert len(target)==len(eps)==37
media=Path('media');os.makedirs('media/posters',exist_ok=True)
scratch=Path('/workspace/scratch/audio')
def secs(t):
 h,m,s,ms=[int(i)for i in re.split('[:,]',t)]
 return h*3600+m*60+s+ms/1000
def check(p):
 idx,v=p
 id=v['id']
 f=media/(id+'.mp4')
 assert v['voice']
 sub=(media/'subtitles'/(id+'.srt')).read_text(encoding='utf-8-sig').strip().split('\n\n')
 assert len(sub)==len(v['scenes'])
 for i,s in enumerate(v['scenes']):
  lines=sub[i].splitlines()
  assert str(i+1)==lines[0]
  assert ''.join(lines[2:]).replace(' ','')==s['spoken'].replace(' ',''),(id,i,s['spoken'],lines[2:])
  start,end=map(secs,lines[1].split(' --> '))
  assert start==s['fromSec'] and start+1<end<=start+s['seconds']
 ff=lambda *a:sp.check_output(['ffmpeg','-v','error','-xerror','-threads','1',*a])
 probe=json.loads(sp.check_output(['ffprobe','-v','error','-show_format','-show_streams','-of','json',f]))
 a,b=probe['streams']; assert len(probe['streams'])==2
 assert a['codec_name']=='h264'and b['codec_name']=='aac'and b['tags']['language']=='zho' and (a['width'],a['height'])==(1280,720)
 assert all(abs(float(d['duration'])-v['seconds'])<.03 for d in (a,b,probe['format']))
 ha=lambda f:hashlib.sha256(ff('-i',f,'-vn','-c:a','copy','-f','adts','pipe:1')).hexdigest()
 assert ha(f)==ha(scratch/'tracks'/(id+'.mp4')),id
 s=v['scenes'][target[idx]]
 at=s['fromSec']+.91*s['seconds']
 poster=media/'posters'/(id+'.webp')
 ff('-y','-ss',str(at),'-i',f,'-an','-frames:v','1','-vf','crop=1280:480:0:84,scale=832:312:flags=lanczos','-quality','89',poster)
 assert poster.stat().st_size>1500
 return Image.open(poster).resize((320,120),Image.Resampling.LANCZOS)
with ThreadPoolExecutor(max_workers=3) as pool:imgs=list(pool.map(check,enumerate(eps)))
sheet=Image.new('RGB',(4*326,10*126),'#eee')
for j,im in enumerate(imgs):sheet.paste(im,(326*(j%4),126*(j//4)))
sheet.save('/workspace/scratch/frames.jpg',quality=93)
print('Verified',len(eps),'streams/subtitles/scene timings/audio integrity. Total',sum(e['seconds']for e in eps),'seconds',sum(len(v['scenes'])for v in eps),'scenes')
