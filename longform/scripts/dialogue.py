"""Same-speaker pick-ups for unclear syllables. The approved frame and cue times remain fixed."""
from splice import extract,patch
from mix import audioDir,R,normal,mastered,fade,Path,wavfile,np,j
from functools import lru_cache
import sys
settings=Path('content/dialogue.json')
@lru_cache(maxsize=1)
def edits():return j(settings)
def polish(track,take,offset):
    used=0
    for a,b,name,c,d,*opts in edits().get(track,[]):
        if offset<=a<offset+len(take)/R:
            assert offset<=a<b<=offset+len(take)/R,(track,a,b,offset)
            if name=='pause':
                # Fade the removed stutter down to the noise floor without shifting later cues.
                i=round((a-offset)*R)
                k=round((b-offset)*R)
                take[i:k]*=1-fade(np.ones(k-i,dtype=np.float32),.009,.009)
            else:
                patch(take,a-offset,b-offset,extract(name,c,d),*opts)
            used+=1
    return used
def preview(track):
    qa=[]
    intervals=[]
    for a,b,*_ in sorted(edits().get(track,[])):
        x,y=max(0,a-.825),b+.689
        if intervals and x<=intervals[-1][1]:
            intervals[-1][1]=max(intervals[-1][1],y)
        else:intervals.append([x,y])
    for x,y in intervals:
        p=extract(track,x,y)
        polish(track,p,x)
        qa.extend([fade(normal(p,-18.7)),np.zeros(round(.245*R),np.float32)])
    t=mastered(np.concatenate(qa))
    wavfile.write(str(audioDir/('spot-'+track+'-edit.wav')),R,t)
    print(track,round(len(t)/R,2),'s')
if __name__=='__main__':
    for name in sys.argv[1:]or edits():preview(name)
