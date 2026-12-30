"""Compile active-recall diagrams and separate reading notes. No narration over thinking time."""
from pathlib import Path
import re
root=Path(__file__).resolve().parents[1]
def rows(name):
    for line in (root/'content'/name).read_text().splitlines():
        if not line.strip() or line.startswith('#'):continue
        yield line.split('|')
def parse():
    lessons={}
    for values in rows('fieldwork.txt'):
        if values[0].startswith('>'):
            chapter,title,goal,topic,notes=values
            current=int(chapter[1:])
            assert current not in lessons
            ex={'title':title,'goal':goal,'topic':topic,'exams':[int(s) for s in notes.split(',')if s], 'beats':[]}
            lessons[current]=ex
            continue
        code,style,topic,idea,labels,body=values
        lines=body.split('~')
        items=[text.split('/') for text in labels.split('~')]
        assert len(items) in (2,3,4)and all(len(c)==2 and all(c)for c in items),items
        assert all(1<=len(text)<=27 for text in lines),[code,[x for x in lines if len(x)>27]]
        assert all(len(c[0])<=15 and len(c[1])<=20 for c in items),[code,items]
        ex['beats'].append({'c':code,'design':style,'title':topic,'reason':idea,'items':items,'lines':lines})
    assert set(lessons)==set(range(1,25))
    for values in rows('challenges.txt'):
        if values[0].startswith('>'):
            ch,seconds,track,start=values
            n=int(ch[1:]);ex=lessons[n];i=0
            assert 'track' not in ex and int(seconds)==16*len(ex['beats'])
            ex.update(seconds=int(seconds),track=track,inMs=int(start)*1000)
            continue
        setup,answer,screen=values
        cues=screen.split('~')
        assert len(cues)==3 and all(7<=len(q)<=34 for q in cues)and '？' in cues[0],(n,i,cues)
        beat=ex['beats'][i]
        assert int(beat['c'].split('.')[0])==n
        beat.update(setup=setup,result=answer,captions=cues)
        i+=1
    assert all('captions' in b for ex in lessons.values() for b in ex['beats'])
    return lessons
def place(n,ex,cuts,units):
    origin=cuts[-1]['end']
    anchor=len(units)
    section=dict(c=f'{n}.F',stage='field',h=ex['title'],fromFrame=origin,
                 title='考点加练 · '+ex['title'],key=ex['goal'],p=[0,0],
                 topic=ex['topic'],exams=ex['exams'],track=ex['track'],inMs=ex['inMs'])
    units.append(section)
    names={u['c'] for u in units if u['stage']=='main'}
    assert section['topic']in names
    for index,beat in enumerate(ex['beats']):
        start=cuts[-1]['end']
        assert beat['c'] in names
        # Half-second visual anticipation, then a complete question and two reveals.
        # 16 seconds is also an exact number of AAC packets at 48 kHz.
        frames=24*16
        q=[[0,5120,beat['captions'][0]],[5170,9950,beat['captions'][1]],[10000,15210,beat['captions'][2]]]
        cut=dict(k='field',stage='field',ref=f'practice-{n:02}-{index+1}',c=beat['c'],h=beat['title'],
                 field={k:v for k,v in beat.items() if k not in ('c','title','captions','lines')},
                 unit=anchor,fromFrame=start,end=start+frames,index=index,steps=len(ex['beats']),
                 lead=14,tail=5,q=q,a=0,b=q[-1][1])
        cuts.append(cut)
        yield cut, dict(kind='instrumental',track=ex['track'],start=start,
                        inMs=ex['inMs']+index*16000,lengthMs=16000,cut='field')
    section['end']=cuts[-1]['end']
    assert section['end']-origin==ex['seconds']*24
if __name__=='__main__':
    data=parse()
    print(len(data),'activities',sum(len(ex['beats'])for ex in data.values()),'diagrams',sum(ex['seconds']for ex in data.values()),'seconds')
