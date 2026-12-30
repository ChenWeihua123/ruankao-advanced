"""Bundle a local media index. No web server, remote requests or framework required."""
from atlas import *
def timed_questions(atlas,include):
    """Use the exact quiet intervals in each MP4, never a speech duration estimate."""
    key={(r[0],r[1]):i for i,r in enumerate(atlas['tasks'])}
    out={}
    for n in include:
        if not n:continue
        plan=j(DA/f'Ch{n:02}.json')
        pauses=[]
        for cut in plan['cuts']:
            k=cut['k']
            if k in ('test','desk','check','review'):
                start=cut['fromFrame']
                end=start+cut['lead']
            elif k=='field':
                start=cut['fromFrame']
                end=start+cut['lead']+round(cut['q'][1][0]*plan['fps']/1000)
            elif k=='goal' and cut.get('thinking'):
                start=cut['end']-cut['thinking']
                end=cut['end']
            else:
                # The library bus has spoken dialogue right through the question.
                continue
            step=ms(plan,cut['fromFrame'])
            q=key[n,step]
            assert atlas['tasks'][q][2:4]==[cut['c'],k]
            # Even the shortest prompt has room to settle before the pause.
            # At 2x leave two ordinary timeupdate ticks before the answer.
            point=end-round(1.18*plan['fps'])
            assert start+plan['fps']<=point<end
            assert not pauses or pauses[-1][1]<step
            pauses.append([ms(plan,point),ms(plan,end),q])
        assert len(pauses)==sum(1 for r in atlas['tasks']if r[0]==n and r[3]!='process')
        out[n]=pauses
    return out
def screen_terms(atlas,order):
    """A hit points to the first sampled frame containing that label, within its own cut."""
    index=j('work/visual-words.json')
    assert len(index['rows'])==len(atlas['steps'])==25
    output={}
    for n in order:
        times=atlas['steps'][n]
        items=[]
        prev=-1
        for i,offset,words in index['rows'][n]:
            start=times[i][0]
            stop=times[i+1][0] if i+1<len(times)else atlas['films'][n]['duration']
            assert start<=start+offset<stop and start+offset>prev
            assert words and all(isinstance(q,str)and q.strip()and '\ufffd'not in q for q in words)
            items.append([i,offset,words])
            prev=start+offset
        output[n]=items
    return output

def page(atlas,include=None):
    covers=j('work/posters/covers.json')
    assert len(covers)==len(atlas['films'])==25
    atlas={**atlas,'covers':covers,'stops':timed_questions(atlas,include or range(25))}
    atlas['visual']=screen_terms(atlas,include or range(25))
    if include is not None:
        assert len(include)>=1 and sorted(set(include))==list(include)
        atlas['include']=include
        atlas['covers']={str(n):covers[str(n)]for n in include}
        atlas['caps']=[c if i in include else []for i,c in enumerate(atlas['caps'])]
    template=Path('guide/index.html').read_text()
    data=json.dumps(atlas,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('>','\\u003e').replace('&','\\u0026')
    for key,sub in [('/*@style*/',Path('guide/style.css').read_text()),
                    ('/*@script*/',Path('guide/player.js').read_text()),('@catalog',data)]:
        assert template.count(key)==1
        template=template.replace(key,sub)
    return template
def tracklist(atlas,include=None):
    playlist=['#EXTM3U']
    for f in atlas['films'][1:]:
        if include is not None and f['n'] not in include:continue
        playlist.extend([f"#EXTINF:{f['duration']/1000:.3f},第 {f['n']} 章  {f['title']}",f['file']])
    return '\n'.join(playlist)+'\n'
def build():
    atlas=build_atlas()
    sp.run(['node','--check','guide/player.js'],check=True)
    sp.run(['node','scripts/visual-words.cjs'],check=True)
    if not Path('work/posters/covers.json').exists():
        sp.run(['node','scripts/posters.cjs'],check=True)
    template=page(atlas)
    temp=D/'guide.draft'
    temp.write_text(template)
    temp.replace(D/'选课.html')
    shutil.copyfile('guide/offline.py',D/'本机播放.py')
    (D/'顺序播放.m3u8').write_text(tracklist(atlas))
    print('Offline index bundled',len(template.encode('utf-8')),'bytes')
if __name__=='__main__':build()
