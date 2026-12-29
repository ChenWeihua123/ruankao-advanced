"""合并课堂对话与已授权的逐章讲解剪辑，输出网页和视频共享的单声道 AAC 文件。"""
import sys,json,subprocess,os,math,tempfile
from pathlib import Path
import numpy as np
from dialogue import ROOT,BASE,DEST,COURSE,SR,read,excerpt,save,norm,loud,fade
WEB=ROOT/'web'/'route'/'voice'
MEDIA=BASE/'films'
WEB.mkdir(exist_ok=True,parents=True)

def decode(path):
    cmd=['ffmpeg','-loglevel','error','-i',str(path),'-map','0:a:0','-vn','-ac','1','-ar',str(SR),'-f','f32le','pipe:1']
    return np.frombuffer(subprocess.check_output(cmd),dtype='<f4')

def work(ident):
    plan=json.loads((MEDIA/(ident+'.json')).read_text())
    assert not plan.get('rough',True), '请用正式录音重建时间线'
    film=plan['data']
    mix=np.zeros((round(film['duration']*SR),),dtype='f')
    prev=0
    result=[]
    for part in plan['clips']:
        start=round(part['at']*SR)
        secs=part['seconds']
        if 'file'in part:
            y=norm(excerpt(part['file'],part['a'],part['b']),.097)
        else:
            assert part['source']=='master'
            src=BASE/'master'/(part['id']+'.wav')
            y=read(src)
        assert start>=prev-4 and abs(len(y)/SR-secs)<.01,(ident,part['code'],start,prev,secs)
        stop=start+len(y)
        mix[start:stop]+=y
        prev=stop
        result.append(dict(code=part['code'],tag=part.get('key','story'),a=part['at'],end=round(stop/SR,3),rms=round(loud(y),4),peak=round(float(np.abs(y).max()),4)))
    assert np.isfinite(mix).all() and np.abs(mix).max()<.999
    wav=MEDIA/(ident+'.wav')
    dest=WEB/(ident+'.m4a')
    temp=MEDIA/(ident+'.stage.m4a')
    rate=os.environ.get('ROUTE_BITRATE','64k')
    # AAC 量化可能让很少的峰值超过满幅。在原始混音局部降幅后重编码，避免整集音量下降。
    for attempt in range(4):
        save(wav,mix)
        subprocess.run(['ffmpeg','-nostdin','-y','-v','error','-i',str(wav),'-map','0:a','-c:a','aac','-ac','1','-b:a',rate,'-ar',str(SR),'-movflags','+faststart','-metadata','title='+ident+' '+film['title'],'-metadata','album=小约的项目课','-metadata:s:a:0','language=zho',str(temp)],check=True)
        wave=decode(temp)
        assert abs(len(wave)/SR-film['duration'])<.05
        peak=float(np.max(np.abs(wave)))
        if peak<.96:break
        if attempt==3:raise ValueError((ident,'编码峰值超限',peak))
        gain=np.ones_like(mix)
        width=int(SR*.065)
        shape=1.-(1.-.82/peak)*np.hanning(width*2+1)
        hot=np.flatnonzero(np.abs(wave)>.949)
        last=-width
        for i in hot:
            if i-last<width//4:continue
            a,b=max(i-width,0),min(i+width+1,len(mix))
            if b>a:gain[a:b]=np.minimum(gain[a:b],shape[a-i+width:b-i+width])
            last=i
        mix*=gain
    assert all(v['rms']>.012 for v in result)
    for v in result:
        z=wave[round(v['a']*SR):round(v['end']*SR)]
        assert loud(z)>.012,v
    for a,b,s in film['subs']:
        if any(q.get('practice') and q['at']<=a<q['recap'] for q in film['nodes']):continue
        if b-a<.1:raise ValueError((ident,s,a,b))
        z=wave[round(max(0,a-.12)*SR):round((b+.13)*SR)]
        assert abs(z).max()>.009,(ident,s,a,b)
    temp.replace(dest)
    if not os.environ.get('ROUTE_KEEP_MIX'):
        wav.unlink()
    (MEDIA/(ident+'.audit.json')).write_text(json.dumps(dict(size=dest.stat().st_size,seconds=film['duration'],decoded=round(len(wave)/SR,4),rms=round(loud(wave),4),peak=round(float(np.abs(wave).max()),5),segments=result),ensure_ascii=False))
    print(ident,len(result),len(film['subs']),film['duration'],dest.stat().st_size,flush=True)
if __name__=='__main__':
    for num in sys.argv[1:]or range(1,77):
        work(str(num).zfill(2))
