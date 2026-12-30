"""Splice small visual corrections into closed H.264 GOPs without reencoding the remaining film.

Optional post-production path. A clean render uses the same revised Remotion timeline directly.
"""
import os,sys,hashlib,bisect,shutil
from pathlib import Path
from fractions import Fraction
from produce import *
sys.path.insert(0,'work/muxpkgs')
import av
from typing import NamedTuple

class Index(NamedTuple):
    count:int
    key:list
    extra:bytes
    timescale:int

def sha(f):
    with Path(f).open('rb')as src:return hashlib.file_digest(src,'sha256').hexdigest()
def stream_index(file,expected,rate):
    key=[];tokens=set()
    with av.open(str(file)) as container:
        v=container.streams.video[0]
        scale=Fraction(1,rate)/v.time_base
        assert scale.denominator==1 and v.average_rate==rate,(file,v.average_rate,v.time_base)
        unit=int(scale)
        for pkt in container.demux(v):
            if pkt.size==0:continue
            i=len(tokens)
            assert pkt.pts is not None and pkt.pts%unit==0
            assert pkt.dts==(i-2)*unit and pkt.duration==unit,(file,i,pkt.dts,pkt.pts,pkt.duration)
            if pkt.is_keyframe:
                assert pkt.pts==i*unit
                key.append(i)
            tokens.add(pkt.pts//unit)
        assert tokens==set(range(expected)),(file,len(tokens),expected)
        assert key[0]==0 and key[-1]<expected
        return Index(expected,key+[expected],v.codec_context.extradata,unit)

def touches(plan,extra,library=False,flags=False):
    # Cover the transition in the next shot, which uses the outgoing frame.
    keys=j('work/flags.json')[plan['id']] if flags else {}
    for i,c in enumerate(plan['cuts']):
        if str(i) in keys:
            yield c['fromFrame'],min(c['fromFrame']+126,c['end']+10,plan['frames'])
        if library:
            if c['k']=='process' and c['m'][0] in ('case','answer'):
                yield c['fromFrame'],min(c['end']+10,plan['frames'])
        elif flags:continue
        elif c['k']=='check':
            yield c['fromFrame']+c['lead']-1,min(c['end']+10,plan['frames'])
        elif c['k']=='test' or i in extra:
            yield c['fromFrame'],min(c['end']+10,plan['frames'])
def normalize(groups,key):
    out=[]
    for lo,hi in sorted(groups):
        x=key[bisect.bisect_right(key,lo)-1]
        y=key[bisect.bisect_left(key,hi)]
        if out and x<=out[-1][1]:out[-1][1]=max(y,out[-1][1])
        else:out.append([x,y])
    return out

def combine(src,renders,output,groups,a,b):
    assert a.extra==b.extra and a.timescale==b.timescale,'encoder mismatch'
    u=a.timescale
    first=[];last=[];ori=set()
    # Offsets refer to decode order. Each boundary is IDR in both files.
    n=0
    for x,y in groups:
        assert x in a.key and y in a.key and n in b.key and n+y-x in b.key
        ori.update(range(x,y))
        first.append(n);last.append(n+y-x);n+=y-x
    assert n==b.count
    with av.open(str(src)) as left, av.open(str(renders)) as right, av.open(str(output),'w',options={'video_track_timescale':str(24*u)})as result:
        va,vb=left.streams.video[0],right.streams.video[0]
        vs=result.add_stream_from_template(va)
        vs.time_base=va.time_base
        stream=(p for p in right.demux(vb)if p.size>0)
        k=0;dest=0;group=0
        for p in left.demux(va):
            if not p.size:continue
            if dest in ori:
                q=next(stream)
                assert dest==groups[group][0]+k-first[group]
                q.pts+=(dest-k)*u;q.dts+=(dest-k)*u
                assert groups[group][0]*u<=q.pts<groups[group][1]*u and q.dts==(dest-2)*u
                q.stream=vs;result.mux(q);k+=1
                if k==last[group]:group+=1
            else:
                assert p.pts//u not in ori
                p.stream=vs;result.mux(p)
            dest+=1
        assert k==b.count and dest==a.count and group==len(groups) and next(stream,None)is None
    return ori

def compare(src,new,chosen):
    with av.open(str(src))as st,av.open(str(new))as final:
        left=(p for p in st.demux(st.streams.video[0]) if p.size)
        right=(p for p in final.demux(final.streams.video[0]) if p.size)
        changes=0
        for i,(p,q) in enumerate(zip(left,right,strict=True)):
            if i not in chosen:
                assert (p.dts,p.pts,p.duration,p.size)==(q.dts,q.pts,q.duration,q.size)
                assert bytes(p)==bytes(q)
            else:changes+=1
        assert changes==len(chosen)
def revise(id,make=True,extra=(),trial=False,library=False,flags=False):
    plan=j('work/plans/'+id+'.json')
    assert plan['fps']==24
    root=Path('work/corrections')/id
    folder=root
    if library or flags:
        if library:assert 8<=plan['n']<=17
        if plan['n']<10:assert (folder/'result.json').exists()
        if flags and plan['n'] in [8,9,10,11,13] and not library:
            assert (folder/'library'/'result.json').exists()
        folder=folder/('flags' if flags else 'library')
    folder.mkdir(exist_ok=True,parents=True)
    report=folder/'result.json'
    master=titlepath(plan)
    if not master.exists():raise FileNotFoundError(master)
    if report.exists() and not trial and not os.getenv('REDO_VIDEO'):
        latest=next(f for f in [root/'flags'/'result.json',root/'library'/'result.json',report] if f.is_file())
        info=j(latest)
        assert info['finalVideo']==video_hash(master)
        stamp(id,'approved corrected video exists');return
    source=folder/'previous.mp4'
    if not source.exists():
        # The distribution file is promoted by atomic replacement.
        os.link(master,source)
    original=stream_index(source,plan['frames'],24)
    groups=normalize(touches(plan,extra,library,flags),original.key)
    if trial:groups=groups[:1]+groups[-1:]
    frames=sum(y-x for x,y in groups)
    stamp(id,'fix',len(groups),'ranges',frames,round(100*frames/plan['frames'],2),'%')
    if not make:return
    if trial:folder=folder/'trial';folder.mkdir(exist_ok=True)
    listfile=folder/'ranges.json'
    rend=folder/'changes.mp4';new=folder/'corrected.mp4'
    engine=Path('work/timeline.cjs')
    sig={'engine':sha(engine),'ranges':groups,'source':sha(source),'timeline':sha('work/plans/'+id+'.json')}
    local=folder/'inputs.json'
    if not (rend.is_file() and local.is_file() and j(local)==sig):
        listfile.write_text(json.dumps(groups))
        temp=folder/'building.mp4'
        sp.run(['node','--expose-gc','scripts/slice.cjs',id,str(temp),'0',str(plan['frames']),'1920','veryfast','19','2'],check=True,
               env=dict(os.environ,MG_CORRECTIONS=str(listfile.resolve())))
        inspect(temp,plan,frames)
        temp.replace(rend)
        local.write_text(json.dumps(sig))
    b=stream_index(rend,frames,24)
    affected=combine(source,rend,new,groups,original,b)
    inspect(new,plan,plan['frames'])
    merged=stream_index(new,plan['frames'],24)
    assert merged.extra==original.extra and merged.timescale==original.timescale
    compare(source,new,affected)
    if trial:
        stamp(id,'TRIAL PASS',frames,'encoded,',plan['frames']-frames,'unchanged');return
    meta={**sig,'frames':frames,'unchanged':plan['frames']-frames,'from':str(Path('work/reels')/id/'timeline.cjs')}
    assert not (Path('public/mix')/(id+'.building.m4a')).exists(),'audio build in progress'
    assert sync(plan,new)
    inspect(master,plan,final=True)
    check=stream_index(master,plan['frames'],24)
    assert check.extra==original.extra and check.timescale==original.timescale
    compare(source,master,affected)
    meta['finalVideo']=video_hash(master)
    report.write_text(json.dumps(meta,ensure_ascii=False,indent=1)+'\n')
    # The verified MP4 now contains the entire new video track. Its temporary
    # video-only copy is not needed for a restart or reproducibility.
    new.unlink()
    stamp(id,'replaced',frames,'frames, verified remaining',meta['unchanged'])
def video_hash(file):
    with av.open(str(file))as st:
        h=hashlib.sha256()
        for p in st.demux(st.streams.video[0]):
            if p.size:h.update(p)
    return h.hexdigest()

if __name__=='__main__':
    args=[k for k in sys.argv[1:] if k.startswith('Ch')]
    extras=j('content/video-fixes.json') if Path('content/video-fixes.json').exists() else {}
    for name in args:revise(name,'--info' not in sys.argv,set(extras.get(name,[])),'--trial'in sys.argv,'--library'in sys.argv,'--flags'in sys.argv)
