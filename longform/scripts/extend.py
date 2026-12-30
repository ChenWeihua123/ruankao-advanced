"""Add the interactive lab to a prior cut using a closed H.264 keyframe.

For production rerenders only. The normal Remotion CLI path renders the whole
timeline from scratch. No earlier MP4 is needed by the downloadable project.
"""
from revise import *
import argparse
from verify import check_srt

def first_track(cont):
    return (pkt for pkt in cont.demux(cont.streams.video[0])if pkt.size)
def splice(src,reel,output,join,avc,insert):
    assert avc.extra==insert.extra and avc.timescale==insert.timescale
    assert join in avc.key and insert.key[0]==0
    with av.open(str(src))as l,av.open(str(reel))as r, av.open(str(output),'w',options={'video_track_timescale':str(24*avc.timescale)}) as final:
        origin=l.streams.video[0]
        st=final.add_stream_from_template(origin)
        st.time_base=origin.time_base
        it=first_track(l);u=avc.timescale
        for i in range(join):
            p=next(it)
            assert p.dts==(i-2)*u and p.pts<join*u
            p.stream=st;final.mux(p)
        assert next(it).is_keyframe
        for k,p in enumerate(first_track(r)):
            assert p.dts==(k-2)*u
            p.dts+=join*u;p.pts+=join*u
            p.stream=st;final.mux(p)
        assert k+1==insert.count
def check(src,reel,dest,join,avc,insert):
    with av.open(str(src))as l,av.open(str(reel))as r,av.open(str(dest))as final:
        assert final.streams.video[0].codec_context.extradata==avc.extra
        assert final.streams.video[0].time_base==l.streams.video[0].time_base
        it=first_track(l);u=avc.timescale
        suffix=first_track(r);h=hashlib.sha256();tokens=set()
        for i,p in enumerate(first_track(final)):
            if i<join:q=next(it);offset=0
            else:q=next(suffix);offset=join*u
            assert p.pts==q.pts+offset and p.dts==q.dts+offset==(i-2)*u and q.duration==p.duration==u
            assert p.is_keyframe==q.is_keyframe
            if i==join:assert p.is_keyframe
            assert bytes(p)==bytes(q)
            assert p.pts%u==0
            tokens.add(p.pts//u)
            h.update(bytes(p))
        assert i+1==join+insert.count and next(suffix,None)is None and tokens==set(range(i+1))
        return h.hexdigest()
def make(folder,id):
    t=time.monotonic()
    old=Path(folder).resolve()
    assert old!=Path.cwd()
    plan=Path('work/plans',id+'.json')
    p=j(plan);base=j(old/plan)
    src=old/titlepath(base)
    passed=j(old/'work/production'/(id+'.checked.json'))
    assert passed['sha256']==sha(src) and passed['decoded']==base['frames']==p['progressFrames']
    assert p['practice']+p['practiceLength']==p['cuts'][-4]['fromFrame']
    assert base['cuts'][-4]['fromFrame']==p['practice']
    assert p['cuts'][:len(base['cuts'])-4]==base['cuts'][:-4]
    assert base['units'][:-1]==p['units'][:-2]
    assert j(old/'work/flags.json')[id]==j('work/flags.json')[id]
    out=titlepath(p)
    assert out.resolve()!=src
    d=TEMP/id;d.mkdir(parents=True,exist_ok=True)
    report=d/'extension.json'
    scene=Path('work/timeline.cjs')
    sound=Path('public/mix',id+'.m4a')
    assert sound.is_file()
    prev=j(report)if report.exists()else{}
    stamp(id,'checking closed keyframes')
    a=stream_index(src,base['frames'],24)
    frame=max(f for f in a.key if f<p['practice'])
    info={'id':id,'frames':p['frames'],'renderer':sha(scene),'plan':sha(plan),'base':passed['sha256'],'mix':sha(sound),'join':frame}
    if prev and all(prev.get(k)==v for k,v in info.items())and out.is_file()and sha(out)==prev.get('sha256'):
        assert check_srt(p)
        stamp(id,'already extended and verified')
        return
    n=p['frames']-frame
    assert 1<=p['practice']-frame<=96
    temp=d/'practice-building.mp4'
    reel=d/'practice.mp4'
    sig=d/'practice.json'
    joined=d/'joined.mp4'
    if not (sig.exists()and j(sig)==info and reel.exists()):
        stamp(id,'RENDER',frame,'to',p['frames'],n,'frames')
        shutil.copyfile(scene,d/'timeline.cjs')
        shutil.copyfile(plan,d/'snapshot.json')
        sp.run(['node','--expose-gc','scripts/slice.cjs',id,str(temp),str(frame),str(p['frames']),'1920','veryfast','19','2'],
             check=True,env=dict(os.environ,PINNED=str(d.resolve())))
        inspect(temp,p,n)
        temp.replace(reel)
        sig.write_text(json.dumps(info))
    b=stream_index(reel,n,24)
    splice(src,reel,joined,frame,a,b)
    inspect(joined,p,p['frames'])
    assert info['plan']==sha(plan) and info['mix']==sha(sound)
    assert sync(p,joined)
    digest=check(src,reel,out,frame,a,b)
    assert check_srt(p)
    verified=dict(info,video=digest,sha256=sha(out),seconds=round(time.monotonic()-t,2))
    report.write_text(json.dumps(verified,indent=1,ensure_ascii=False)+'\n')
    (LOG/(id+'.done.json')).write_text(json.dumps(verified))
    joined.unlink()
    stamp(id,'EXTENDED',n,'new frames',frame,'retained and verified',verified['seconds'],'s')
if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('original',type=Path,help='Root directory of the original verified, unextended edition')
    cli.add_argument('episodes',nargs='+')
    args=cli.parse_args()
    for item in args.episodes:make(args.original,item)
