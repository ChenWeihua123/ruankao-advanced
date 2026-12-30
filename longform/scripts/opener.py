"""Cut the 450-frame cold open. Preserve the master, fade the sting for standalone playback."""
from produce import *
plan=j('work/plans/Promo.json')
fps=plan['fps']
assert plan['cuts'][0]['fromFrame']==0 and plan['cuts'][0]['end']==15*fps
src=titlepath(plan)
args=['-i',str(src)]
if not src.exists():
    args=['-i',str(TEMP/'Promo'/'0000000-0005400.mp4'),'-i','public/mix/Promo.m4a']
tmp=TEMP/'open-15.mp4'
dest=D/'开场15秒.mp4'
sp.run(['ffmpeg','-nostdin','-v','error','-y','-threads','1','-filter_threads','1',*args,
        '-map','0:v:0','-map',('0' if len(args)==2 else '1')+':a:0',
        '-map_metadata','-1','-map_chapters','-1','-t','15','-c:v','libx264','-crf','15',
        '-threads','2','-preset','veryfast','-pix_fmt','yuv420p','-af','afade=t=out:st=14.69:d=0.31',
        '-c:a','aac','-b:a','192k','-movflags','+faststart','-metadata','title=知序 · 失物招领',str(tmp)],check=True)
a=inspect(tmp,plan,frames=450)
assert len(a['streams'])==2 and abs(float(a['streams'][1]['duration'])-15)<.025
sp.run(['ffmpeg','-nostdin','-nostats','-v','error','-xerror','-threads','1','-i',str(tmp),'-f','null','-'],check=True)
tmp.replace(dest)
first=(CAP/'知序-找回那一分.srt').read_text().strip().split('\n\n')
assert first[4].startswith('5\n00:00:15,')
(CAP/'开场15秒.srt').write_text('\n\n'.join(first[:4])+'\n\n')
print(dest,dest.stat().st_size,'bytes • 450 frames')
