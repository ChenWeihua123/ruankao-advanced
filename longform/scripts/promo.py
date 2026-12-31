"""Exactly 10 minutes. Reserve a 450 frame opening, then cut on spoken actions and reactions."""
from compose import *
FPS=30
TOTAL=600*FPS
def build_promo():
    voices=J(root/'content/voice-plan.json')
    voices.update(J(root/'content/hook.json'))
    if (root/'content/voice-corrections.json').exists():voices.update(J(root/'content/voice-corrections.json'))
    order=[[0,'失物招领','明天丢的那一分','hook','']]
    for row in (root/'content/trailer.txt').read_text().splitlines():
        if not row or row[0]=='#':continue
        k,*rest=row.split('|')
        order.append([int(k),*rest])
    assert sorted(item[0] for item in order)==list(range(34))
    # Give the two viewer predictions, evidence matching, and the final answer a little more air.
    pauses={1:21,2:22,3:26,4:22,5:40,6:36,7:39,8:25,9:28,10:50,11:36,12:53,13:20,14:23,15:30,
      16:23,17:28,18:58,19:26,20:29,21:47,22:26,23:22,24:31,25:25,26:25,27:26,31:30,32:35,28:27,
      33:34,29:30,30:91}
    base={n:round(voices[f'p{n:02}']['seconds']*FPS) for n,*_ in order}
    assert base[0]==450
    gap=TOTAL-sum(base.values())
    pace={n:round(p/sum(pauses.values())*gap) for n,p in pauses.items()}
    pace[30]+=gap-sum(pace.values())
    pace[0]=0
    assert min(pace.values())>=0 and pace[30]>=65
    locs=[];cuts=[];caps=[];sounds=[];edge=0
    act=-1
    for i,(n,group,header,scene,script) in enumerate(order):
        name=f'p{n:02}'
        v=voices[name]
        extra=pace[n]
        lead=0 if n==0 else min(10,round(extra*.29))
        rows=[[round(r['start']*1000),round(r['end']*1000),re.sub(r'\[.*?\]\s*','',r['text'])]for r in v['transcript']]
        assert not script or script==''.join(r[-1]for r in rows)
        end=edge+base[n]+extra
        if i==0 or group!=order[i-1][1]:act+=1
        if n in [0,1,4,7,9,11,13,15,18,21,23,25,27,31,28,33,29,30]:
            title=group+' · '+header if n!=30 else '明天见 · 找回那一分'
            locs.append([edge,title])
        cuts.append(dict(k='promo',h=header,act=act,scene=scene,group=group,fromFrame=edge,end=end,
          lead=lead,q=rows,a=0,b=round(v['seconds']*1000),voice=name,ref=name,c=str(n),index=i,steps=len(order)))
        sounds.append(dict(start=edge+lead,track=name,inMs=0,lengthMs=round(v['seconds']*1000),kind='voice'))
        add_captions(caps,rows,round((edge+lead)*1000/FPS))
        print(tc(edge*1000/FPS),name,group,scene,extra)
        edge=end
    assert edge==TOTAL and cuts[1]['fromFrame']==450
    sample=J(root/'content/website.json')
    assert [(u['duration'],u['more']) for u in sample['pages']]==[(44,0),(43,150),(43,300),(42,250),(42,200),(38,710),(38,710)]
    assert sample['best']['42']['fee']==200 and sample['best']['38']['fee']==710
    title='知序 · 软考高级研习室｜找回那一分'
    plan=dict(id='Promo',n=0,title=title,fps=FPS,width=1920,height=1080,frames=TOTAL,seconds=600,
             units=[],cuts=cuts,captionCount=len(caps),markerCount=len(locs),site=sample,link=J(root/'content/link.json'))
    write_meta(out/'Promo.meta.txt',title,locs,TOTAL,FPS)
    srt(caps,out/'Promo.srt')
    for suffix,data in [('',plan),('.captions',caps),('.audio',sounds),('.markers',locs)]:
        dump(out/('Promo'+suffix+'.json'),data)
    print('Promo',edge,len(cuts),len(caps),'subtitles',len(locs),'chapter cues')
if __name__=='__main__':build_promo()
