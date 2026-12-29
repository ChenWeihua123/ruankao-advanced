"""装配《开课前，先做一次决定》。保留正课编号及原声。
运行时只用已在本地验收的录音。导出 MP4 只需要发布的 M4A、JS 和 SRT。
"""
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
from dialogue import SR, ROOT, BASE, read, save, loud, norm, load, store
import numpy as np

WORK=BASE/'welcome'
BOOK=ROOT/'信息系统项目管理师/小约的项目课'
WEB=ROOT/'web/route'
SOURCE=Path(__file__).with_name('welcome.txt')
def frame(seconds):
    return round(seconds*SR)

def clip(idx):
    name='intro-'+str(idx+1)
    take=WORK/'takes'
    src=take/(name+'.wav')
    assert src.with_suffix('.dat').stat().st_size>0
    req=load(src.with_suffix('.json'))
    rows=load(WORK/'qa'/(name+'.json'))['rows']
    wave=norm(read(src),.102)
    # 同一角色的「认同一个预约号」和「再按权限报批」取自正课 01、02 集母带。
    # 在语句之间的停顿处衔接，保留所有原始文件。
    if idx in {1,3}:
        file,a,b,at,end=(('start',13.270,14.690,10.770,12.540) if idx==1
                         else ('6.2.2',21.585,23.020,18.940,20.780))
        part=norm(read(BASE/'master'/(file+'.wav'))[frame(a):frame(b)],.101)
        start=frame(at);stop=frame(end)
        assert start+len(part)<=stop
        wave[start:stop]=0
        wave[start:start+len(part)]=part
    if idx==5:
        alternate=take/'intro-7.wav'
        assert alternate.with_suffix('.dat').stat().st_size>0
        text=load(alternate.with_suffix('.json'))['transcript']
        assert [re.sub(r'\[[^\]]*\]','',t['text']) for t in text]==[t['text'] for t in rows]
        at=frame(12.913)
        wave[at:]=norm(read(alternate),.102)[at:]
        rows[2]['first']=13.166
        rows[2]['last']=19.460
        rows[2]['timing']=[]
    assert abs(len(wave)-frame(req['seconds']))<SR*.002
    assert [t['text']for t in req['transcript']]==[t['text']for t in rows]
    assert rows[-1]['last']<=len(wave)/SR-.24
    return wave,rows

def scenes():
    units=[]
    for line in SOURCE.read_text(encoding='utf-8').splitlines():
        if not line or line.startswith('#'):continue
        if line[0]=='>':
            title,relation,takeaway=line[1:].split('|')
            units.append(dict(code=['start','8.w','10.w','5.w','18.w','welcome'][len(units)],
                              title=title,relation=relation,takeaway=takeaway,panels=[],steps=[]))
        else:
            action,title,cause,label,stage,say=line.split('|')
            units[-1]['steps'].append(dict(action=action,title=title,cause=cause,label=label,say=say))
            if stage:units[-1]['steps'][-1]['stage']=int(stage)
    assert [len(u['steps'])for u in units]==[4,3,3,3,4,3]
    assert [s['stage']for u in units for s in u['steps']if 'stage'in s]==list(range(1,11))
    return units

def sec(v):
    return round(v,3)

def make():
    nodes=scenes()
    talks=[s['say']for u in nodes for s in u['steps']]
    # 与正课相同的断句规则。长句在标点处换行。
    text="const q=JSON.parse(require('node:fs').readFileSync(0,'utf8'));process.stdout.write(JSON.stringify(q.map(require('./film.cjs').subdivide)))"
    split=json.loads(subprocess.check_output(['node','-e',text],input=json.dumps(talks).encode(),cwd=SOURCE.parent))
    lines=iter(split)
    count=lambda s:len(re.findall('[一-鿿]',s))
    stems=[];subs=[];at=2.75;station=0
    for i,n in enumerate(nodes):
        n['at']=sec(at);n['station']=station
        offset=sec(at+(.465 if i else 0))
        y,rows=clip(i)
        stems.append((offset,y))
        assert len(rows)==len(n['steps'])
        for j,(s,r)in enumerate(zip(n['steps'],rows)):
            assert s.pop('say')==r['text']
            s['at']=sec(offset+(r['start']if j else 0))
            bits=next(lines);where=0
            a=max(r['start'],r['first']-.157)
            b=min(r['end'],r['last']+.17)
            t0=a
            for k,bit in enumerate(bits):
                where+=count(bit)
                f=where/count(r['text'])
                expect=r['first']+(r['last']-r['first'])*f
                guess=r['timing'][where]-.08 if where<len(r['timing'])else expect
                t1=b if k==len(bits)-1 else (guess if abs(guess-expect)<.62 else expect)
                assert t1-t0>.74 and t0>=a and t1<=r['end'],(s,t0,t1)
                subs.append([sec(offset+t0),sec(offset+t1),bit])
                t0=t1
        n['recap']=sec(offset+len(y)/SR)
        n['outro']=sec(n['recap']+(3.750 if i!=5 else 3.360))
        at=n['outro'];station+=len(n['steps'])
    assert all(a[1]<=b[0]for a,b in zip(subs,subs[1:]))
    summary=dict(at=at,code='sum',title='你来主持最后的交接会',takeaway='从目标出发，说明怎样实现，拿出证据复核',
                 relation='flow',steps=[dict(action=a,label=b)for a,b in
                    [('target','改变什么'),('path','怎样做到'),('gauge','怎么验证'),('key','交给谁')]])
    d=sec(at+5.44)
    m=dict(id='00',title='先做一次决定',question='跟着小约，走过项目的十个学习阶段',stage=0,palette=0,
           nodes=nodes,subs=subs,summary=summary,duration=d)
    track=np.zeros(frame(d),dtype='f')
    segments=[]
    for offset,y in stems:
        start=frame(offset);track[start:start+len(y)]=y
        segments.append(dict(begin=offset,duration=len(y)/SR,level=round(loud(y),5)))
    assert np.max(abs(track))<.96 and .076<loud(track)<.122
    path=BASE/'films';path.mkdir(exist_ok=True)
    wav=WORK/'导学.wav'
    save(wav,track)
    store(path/'00.json',dict(data=m,rough=False,clips=segments))
    temp=WORK/'导学.m4a'
    subprocess.run(['ffmpeg','-loglevel','error','-nostdin','-y','-threads','1','-i',str(wav),'-map','0:a','-c:a','aac','-ac','1','-b:a','64k','-ar',str(SR),'-movflags','+faststart','-metadata','title=先导 · '+m['title'],'-metadata','album=小约的项目课','-metadata:s:a:0','language=zho',str(temp)],check=True)
    pcm=subprocess.check_output(['ffmpeg','-loglevel','error','-nostdin','-xerror','-threads','1','-i',str(temp),'-map','0:a','-ac','1','-ar',str(SR),'-f','f32le','pipe:1'])
    z=np.frombuffer(pcm,dtype='f')
    assert abs(len(z)/SR-d)<.045 and np.max(abs(z))<.98
    assert all(loud(z[frame(a):frame(b)])>.021 for a,b,_ in subs)
    assert len(subs)==len([s for t in split for s in t])
    log=dict(size=temp.stat().st_size,seconds=d,decoded=round(len(z)/SR,4),
             rms=round(loud(z),4),peak=round(float(np.abs(z).max()),5),segments=segments,
             sha256=sha256(temp.read_bytes()).hexdigest())
    store(path/'00.audit.json',log)
    js='window.RouteLessons=window.RouteLessons||{};window.RouteLessons["00"]='+json.dumps(m,ensure_ascii=False,separators=(',',':'))+';\n'
    (WEB/'films/00.js').write_text(js,encoding='utf8')
    temp.replace(WEB/'voice/00.m4a')
    subtitle=subprocess.check_output(['node','-e',"const {srt}=require('./film.cjs');process.stdout.write(srt(JSON.parse(require('node:fs').readFileSync(0,'utf8'))))"],input=json.dumps(m).encode(),cwd=SOURCE.parent)
    (BOOK/'字幕/00.srt').write_bytes(subtitle)
    print('先导片',d,'秒。',len(subs),'条字幕。',log,flush=True)

if __name__=='__main__':
    make()
