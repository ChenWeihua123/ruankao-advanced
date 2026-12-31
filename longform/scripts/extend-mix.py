"""Insert a complete score at a silent cut. Verify every original AAC payload, including priming."""
from mix import *
import hashlib
from fractions import Fraction
sys.path.insert(0,'work/muxpkgs')
import av
D=Path('work/stem')
D.mkdir(exist_ok=True)
def media(f):
    return av.open(str(f))
def chunks(c):
    stream=c.streams.audio[0]
    assert stream.time_base==Fraction(1,R)and stream.codec_context.channels==1
    for p in c.demux(stream):
        if p.size:yield p
def packets(c,m=None):
    for p in chunks(c):
        if m and not (0<=p.pts<m):continue
        yield p.pts,hashlib.sha256(bytes(p)).digest()
def one(name):
    plan=j('work/plans/'+name+'.json')
    a=Path('work/asr/prior')/(name+'.m4a')
    b=targetfile(name+'-exercise')
    dest=targetfile(name)
    file=D/(name+'-insert.m4a')
    clean=D/(name+'-sound.m4a')
    # Both adjacent scenes have silent handles. <= 10.67 ms alignment adjustment.
    cut=round(plan['practice']*(R//plan['fps'])/1024)*1024
    length=plan['practiceLength']*R//plan['fps']
    assert length%1024==0
    assert not dest.is_symlink()
    x=activity_music(plan)
    assert len(x)==length
    save_mix(name+'-exercise',x)
    with media(a) as l,media(b)as r, av.open(str(file),'w')as writer:
        la,ra=l.streams.audio[0],r.streams.audio[0]
        assert la.codec_context.extradata==ra.codec_context.extradata
        assert abs(la.duration-(plan['frames']-plan['practiceLength'])*R//plan['fps'])<=52
        assert ra.duration==length
        srcdur=la.duration
        track=writer.add_stream_from_template(la)
        track.time_base=la.time_base
        count=0
        for p in chunks(l):
            if p.pts==cut:
                for q in chunks(r):
                    if not 0<=q.pts<length:continue
                    assert q.pts==count*1024 and q.dts==q.pts
                    q.dts+=cut;q.pts+=cut;q.stream=track;writer.mux(q);count+=1
                assert count==length//1024
            if p.pts>=cut:
                assert count
                p.pts+=length;p.dts+=length
            p.stream=track;writer.mux(p)
        assert count
    sp.run(['ffmpeg','-y','-nostdin','-v','error','-i',str(file),'-map','0:a:0','-c:a','copy','-metadata:s:a:0','language=zho','-movflags','+faststart',str(clean)],check=True)
    with media(a)as l, media(b)as r, media(clean)as out:
        source=list(packets(l))
        inserted=list(packets(r,length))
        want=[(u,h)for u,h in source if u<cut]+[(u+cut,h) for u,h in inserted]+[(u+length,h) for u,h in source if u>=cut]
        assert want==list(packets(out))
        assert abs(out.streams.audio[0].duration-srcdur-length)<=48
    for t in (cut,cut+length):
        y=pcm(clean,t/R-.075,.15)
        assert max(abs(y[3000:4200]))<.008,(name,t,max(abs(y)))
    clean.replace(dest)
    b.replace(D/b.name)
    file.unlink()
    print(name,len(source),'AAC packets preserved,',len(inserted),'inserted, start adjustment',round(1000*(cut/R-plan['practice']/24),3),'ms',flush=True)
if __name__=='__main__':
    for name in sys.argv[1:] or [s['id']for s in j('work/plans/catalog.json')]:one(name)
