"""Compare every cold-open frame to the released promo. Validate the isolated audio fade."""
from produce import *
import re
import numpy as np
from verify import sha
plan=j('work/plans/Promo.json')
tv=titlepath(plan)
clip=D/'开场15秒.mp4'
ref=CAP/(ident(plan)+'.srt')
text=CAP/'开场15秒.srt'
cut=plan['cuts'][0]
assert plan['fps']==30 and cut['fromFrame']==0 and cut['end']==450
assert (ref.read_text().split('\n\n')[:4]==text.read_text().strip().split('\n\n'))
assert re.search(r'(?m)^5\n00:00:15,',ref.read_text())
for movie in (tv,clip):
    view=inspect(movie,plan,frames=450 if movie==clip else plan['frames'])
    v,a=view['streams'][:2]
    assert int(v['width'])==1920 and v['avg_frame_rate']=='30/1'
    assert int(a['sample_rate'])==48000 and a['channels']==2
    assert abs(float(a['duration'])-float(v['duration']))<.001
def opt(movie):
    return ['-threads','1','-t','15','-i',str(movie)]
ff=['ffmpeg','-nostdin','-hide_banner','-v','error','-xerror','-filter_threads','1','-filter_complex_threads','1']
stats=LOG/'opening-ssim.txt'
# Compare in full resolution, no conversion to proxies.
sp.run(ff+opt(tv)+opt(clip)+['-filter_complex','[0:v][1:v]ssim=stats_file='+str(stats)+':shortest=1[ss]',
       '-map','[ss]','-fps_mode','passthrough','-t','15','-f','null','-'],check=True)
rows=[(int(m[1]),float(m[2])) for m in re.finditer(r'(?m)^n:(\d+) .*All:([\d.]+)',stats.read_text())]
assert [r[0]for r in rows]==list(range(1,451)),len(rows)
mean=float(np.mean([r[1]for r in rows]))
low=min(rows,key=lambda r:r[1])
print('450 pictures, mean SSIM',mean,'minimum',low,flush=True)
assert mean>.99 and low[1]>.975
def audio(file):
    samples=sp.check_output(ff+opt(file)+['-map','0:a:0','-t','15','-f','f32le','pipe:1'])
    out=np.frombuffer(samples,dtype='<f4').reshape(-1,2)
    assert out.shape==(720000,2),out.shape
    return out.astype('float64')
def rms(data):return max(1e-8,float(np.mean(data*data))**.5)
full,only=audio(tv),audio(clip)
correlation=[float(np.corrcoef(a[:14*48000],b[:14*48000])[0,1]) for a,b in zip(full.T,only.T)]
fade=round(20*np.log10(rms(only[-1920:])/rms(full[-1920:])),2)
print('Opening stereo correlations',correlation,'terminal fade',fade,'dB',flush=True)
assert min(correlation)>.987 and fade< -12
report=dict(sha256=sha(clip),main=sha(tv),duration=15,frames=450,ssim=mean,lowest=low,corr=correlation,fadeDB=fade,captions=sha(text))
(LOG/'open.checked.json').write_text(json.dumps(report,ensure_ascii=False,indent=1)+'\n')
print('Opening and promo match.')
