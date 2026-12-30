"""Compare selected *decoded* H.264 frames to a fresh render from the Remotion source.
Probe both sides of each 3-minute reel and any later replaced keyframe interval.
Option --shots samples every teaching shot in the film as well.
"""
from produce import *
import math
sys.path.insert(0,'work/muxpkgs')
import numpy as np
import av
from fractions import Fraction

def points(plan,shots):
    rate=plan['fps']
    frames=plan['frames']
    marks={}
    def add(k,reason):
        if 0<=k<frames:marks.setdefault(k,[]).append(reason)
    def edge(k,reason):
        add(k-1,reason+' left')
        add(k,reason+' right')
    for t in range(0,frames,180*rate):edge(t,'reel')
    edge(frames,'end')
    edit=Path('work/reels',plan['id'],'extension.json')
    if edit.exists():edge(j(edit)['join'],'practice GOP')
    for folder in ('','library','flags'):
        changes=Path('work/corrections',plan['id'],folder,'result.json')
        if changes.exists():
            for a,b in j(changes)['ranges']:
                edge(a,'edit start');edge(b,'edit end')
    flags=j('work/flags.json').get(plan['id'],{})
    for i,cut in enumerate(plan['cuts']):
        typ=cut['k']
        if str(i) in flags:add(min(cut['fromFrame']+round(rate*1.56),cut['end']-1),'focus flag '+str(i))
        if shots or typ in ['intro','outro','review','promo'] or cut.get('stage')=='deep':
            start=cut['fromFrame'];end=cut['end']
            add(round(start+(end-1-start)*.73),'shot '+str(i))
            if typ=='review':add(start+rate,'question')
            if typ=='field':
                for f in [start-1,start,start+5,start+11,start+2*rate,start+7*rate,end-1]:
                    add(f,'exercise '+str(i))
            if typ=='promo':add(start+5,'transition')
    return marks
def decoder(src,rate,numbers):
    with av.open(str(src))as cont:
        stream=cont.streams.video[0]
        stream.thread_count=1
        step=Fraction(1,rate)/stream.time_base
        assert step.denominator==1
        delta=int(step);cursor=-1
        for n in numbers:
            if cursor<0 or n-cursor>rate*4:
                cont.seek(n*delta,stream=stream,backward=True)
                source=cont.decode(stream)
            for pic in source:
                assert pic.pts%delta==0,(pic.pts,delta)
                cursor=pic.pts//delta
                if cursor<n:continue
                assert cursor==n,(src,cursor,n)
                assert pic.width==1920 and pic.height==1080 and pic.format.name=='yuv420p'
                yield pic
                break
            else:raise ValueError(f'No frame {n} in {src}')
def compare(fd,pic,n):
    raw=fd.read(4)
    assert len(raw)==4 and n==int.from_bytes(raw,'little'),(n,raw)
    psnr=[];average=[];blocks=[]
    for plane in pic.planes:
        h,w=plane.height,plane.width
        payload=fd.read(h*w)
        target=np.frombuffer(payload,dtype='uint8').reshape(h,w)
        actual=np.frombuffer(plane,dtype='uint8').reshape(-1,plane.line_size)[:h,:w]
        # Evenly sample the full width and height. Compare small areas too, so a
        # shifted line of text remains visible even against a largely still background.
        d=target[1::3,1::3].astype('float32')-actual[1::3,1::3]
        mse=float((d*d).mean())
        psnr.append(round(10*math.log10(65025/max(1.e-8,mse)),2))
        err=np.abs(d)
        average.append(round(float(err.mean()),3))
        b=10 if w>1000 else 5
        blocks.append(round(float(err.reshape(err.shape[0]//b,b,err.shape[1]//b,b).mean((1,3)).max()),2))
    return psnr,average,blocks
def run(id,shots=False):
    plan=j('work/plans/'+id+'.json')
    src=titlepath(plan);before=src.stat()
    marks=points(plan,shots);keys=sorted(marks)
    root=Path('work/frame-tests');root.mkdir(exist_ok=True)
    result=[];failures=[]
    args=['node','scripts/reference-frames.cjs',id]
    with (root/(id+'.log')).open('wb') as errors,sp.Popen(args,stdin=sp.PIPE,stdout=sp.PIPE,stderr=errors) as proc:
        proc.stdin.write(json.dumps(keys).encode());proc.stdin.close()
        try:
            for x,(n,picture) in enumerate(zip(keys,decoder(src,plan['fps'],keys),strict=True)):
                power,avg,blocks=compare(proc.stdout,picture,n)
                row=[n,marks[n],power,avg,blocks]
                result.append(row)
                if min(power)<31 or max(avg)>3 or max(blocks)>28:failures.append(row)
                if (x+1)%100==0:stamp(id,x+1,'of',len(keys),'frames',len(failures),'candidates')
            assert proc.stdout.read(1)==b''
            assert proc.wait()==0
        finally:
            if proc.poll()is None:proc.kill()
    assert before.st_mtime_ns==src.stat().st_mtime_ns,'master changed while comparing'
    with src.open('rb')as stream:
        digest=hashlib.file_digest(stream,'sha256').hexdigest()
    assert before.st_mtime_ns==src.stat().st_mtime_ns,'master changed during checksum'
    rep=dict(checked=len(result),shots=shots,sha256=digest,frames=result,review=failures)
    (root/(id+'.json')).write_text(json.dumps(rep,ensure_ascii=False)+'\n')
    stamp(id,len(result),'checked',min(r[2][0]for r in result),'dB worst Y',max(r[4][0]for r in result),'worst block',len(failures),'candidates')
    if failures:print(failures[:2],flush=True)
if __name__=='__main__':
    ids=[s for s in sys.argv[1:]if not s.startswith('-')]or['Promo']+[f'Ch{k:02}' for k in range(1,25)]
    for id in ids:run(id,'--shots'in sys.argv)
