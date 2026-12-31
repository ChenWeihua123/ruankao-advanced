"""Audit the released edit without running the edit builder.

Without arguments check text, order, diagrams, book units, voice edit decisions
and lecture exercises from the original animation data. With --masters, require
matching checksums for the finished media, decode logs and shot tests as well.
"""
from pathlib import Path
import csv,hashlib,json,sys,os,re
from collections import Counter,defaultdict
os.chdir(Path(__file__).resolve().parents[1])
D=Path('delivery')
def rows(p):
    with p.open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f,delimiter='\t'))
def table(j):return rows(next((D/'目录').glob(f'{j:02}-*.tsv')))
def read(p):return json.loads(Path(p).read_text())
def sha(p):
    with Path(p).open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def elapsed(t):
    h,m,s=t.replace(',','.').split(':')
    return (int(h)*3600+int(m)*60)*1000+round(float(s)*1000)
def ident(n):return 'Promo' if n==0 else f'Ch{n:02}'
def plan(n,suffix=''):return read('work/plans/'+ident(n)+suffix+'.json')
def stamp(s):return (s['c'],s['ref'],s['k'],s['a'],s['b'])
a=read('work/atlas.json')
chapters=a['films'];source=read('work/plans/sources.json');fixes=read('content/captions.json')
titles=dict(source['titles'])
outline=source['outline']
leafs=source['toc']
assert len(leafs)==426 and len(titles)==24
assert len(outline)==271 and {c for _,links in outline for c in links}=={s for s,r in leafs.items()if r[0]!='本章练习'}|{'25','26.1','26.2'}
assert len(source['pages'])==788 and {p for p,c,q in source['pages']}==set(range(1,731))
catalog=table(1);bookmarks=table(2);sections=table(3);major=table(11);counts=table(12)
assert [len(table(i))for i in range(1,10)]==[25,576,510,788,405,191,51,147,72]
workbook=table(13)
assert len(workbook)==83
assert len(major)==72 and len(counts)==24
expected={}
for n in range(1,28):
    b=read(f'../tools/animation/final/ch{n:02}.json')
    for i,old in enumerate(b['steps']):
        lo=round((old['a']+b['steps'][i-1]['b'])/2) if i>0 else 0
        hi=round((old['b']+b['steps'][i+1]['a'])/2) if i+1<len(b['steps'])else b['total']
        key=(n,stamp(old))
        assert key not in expected
        expected[key]=(old,lo,hi)
assert len(expected)==3042
codes=[];durations=[];totals=Counter();observed=[];touched=[]
movie_frames=0;checked=0;points=0;gaps=[]
data=read('work/flags.json')
for n,m in enumerate(chapters):
    p=plan(n)
    fr=p['frames'];fps=p['fps'];id=ident(n)
    assert (p['width'],p['height'])==(1920,1080)
    assert p['n']==n==m['n'] and p['id']==id
    assert n==0 or (titles[n]==p['title']==m['title'])
    assert m['duration']==round(fr*1000/fps)==elapsed(catalog[n]['时长'])
    assert m['file']==catalog[n]['文件']
    assert (n and fps==24 and 600<=fr/fps<=3600)or(not n and fr==18000 and fps==30)
    if n:durations.append(fr)
    movie_frames+=fr
    cuts=p['cuts'];edl=plan(n,'.audio')
    assert len(cuts)==len(a['steps'][n])==len(edl)
    assert cuts[0]['fromFrame']==0 and cuts[-1]['end']==fr
    for i,(c,e)in enumerate(zip(cuts,edl)):
        assert c['fromFrame']<c['end'] and (not i or c['fromFrame']==cuts[i-1]['end'])
        assert c['q'] and all(t[2].strip()for t in c['q'])
        assert a['steps'][n][i][:4]==[round(c['fromFrame']*1000/fps),c['h'],c['k'],c['c']]
        if not n: continue
        totals[c['k']]+=1
        if e['kind']=='instrumental':
            s=p['units'][c['unit']]
            assert s['stage']==c['k']==c['stage']=='field' and s['track']==e['track']
            assert c['fromFrame']==e['start'] and e['lengthMs']==16000
            assert c['end']-c['fromFrame']==16*fps and c['fromFrame']-s['fromFrame']==16*fps*c['index']
            assert e['inMs']==s['inMs']+16000*c['index']
            assert all(0<=low<high<=15400 for low,high,_ in c['q']) and len(c['q'])==3
            item=next(row for row in workbook if int(row['章号'])==n and int(row['步骤'])==c['index']+1)
            assert elapsed(item['起点'])==round(c['fromFrame']*1000/fps)
            assert item['结论']==c['field']['result']and item['先想一想']==c['q'][0][2]
            prompt=next(t for t in a['tasks'] if t[0]==n and t[1]==elapsed(item['起点']))
            assert prompt[3]=='field' and prompt[5]==item['情境与已知条件']+'\n'+item['先想一想']
            assert prompt[8:]==[item['本问答案'],item['解题笔记']]
            continue
        assert c['fromFrame']+c['lead']==e['start'] and e['lengthMs']>0
        if e['kind']=='book':
            u=p['units'][c['unit']]
            origin=u['source']
            assert e['track']==f'ch{origin:02}'
            assert c['stage']==u['stage']and c['c']==u['c']
            assert u['fromFrame']<=c['fromFrame'] and c['end']<=u['end']
            old,lo,hi=expected.pop((origin,stamp(c)))
            assert e['inMs']==c['offset']==lo<=c['a']<c['b']<=hi==c['sourceEnd']
            assert e['lengthMs']==hi-lo
            for k in ['h','m','marks','term','echo']:assert c.get(k)==old.get(k),(n,i,k)
            if c['ref']in fixes:
                before,after=fixes[c['ref']]
                assert old['q'][0][2]==before
                old['q'][0][2]=after
                touched.append(c['ref'])
            assert old['q']==c['q']
        else:
            assert c['k']in('intro','review','outro')
            assert e['track']==(f'r{n:02}'if c['k']=='review'else f'c{n:02}-'+('in'if c['k']=='intro'else'out'))
    assert p['captionCount']==len(a['caps'][n])==sum(len(c['q'])for c in cuts)
    assert [r[1]for r in a['caps'][n]]==[t for c in cuts for _,_,t in c['q']]
    actual=[(elapsed(r['起点']),r['名称'])for r in bookmarks if int(r['章号'])==n]
    assert actual==[tuple(v)for v in m['cues']]
    marks=plan(n,'.markers')
    assert len(actual)==len(marks)==p['markerCount']
    assert actual==[(round(frame*1000/fps),text)for frame,text in marks]
    if n:
        assert cuts[0]['k']=='intro' and cuts[-1]['k']=='outro'
        assert [c['k']for c in cuts[-4:-1]]==['review']*3
        assert p['units'][-2]['stage']=='field' and p['units'][-2]['fromFrame']==p['practice']
        assert p['practiceLength']==sum(c['end']-c['fromFrame']for c in cuts if c['k']=='field')
        assert p['progressFrames']+p['practiceLength']==fr
        assert p['practiceLength']==int(counts[n-1]['考点加练'])*16*fps
        lessons=[u for u in p['units'] if u['stage']=='main']
        assert [u['c']for u in lessons]==[k for k in leafs if k.split('.')[0]==str(n)]
        assert lessons[-1]['type']=='exercise'
        count=counts[n-1]
        num=sum(1 for r in a['tasks'] if r[0]==n)
        assert num==int(count['自测合计']) and len(lessons)-1==int(count['教材知识小节'])
        assert count['教材知识小节']==count['有考纲映射的知识小节']
        assert len(m['highlights'])==len([r for r in major if int(r['章号'])==n])==3
        assert m['flags']==data[id]
        assert len(m['cues'])==len(p['units'])+2
        for j,u in enumerate(p['units']):
            assert u['fromFrame']==marks[j+1][0] and u['end']==marks[j+2][0]
            if u['stage']!='main':continue
            code=u['c']
            assert leafs[code][1]==u['p'][0]
            assert a['ref'][code]==[n,j+1]
            assert any(v[2]==code and v[0]==n for v in a['tasks'])
            codes.append(code)
        observed.append((p['title'],len(lessons)-1,num))
    else:
        assert len(cuts)==34 and cuts[0]['scene']=='hook' and cuts[-1]['scene']=='return'
        assert cuts[0]['end']==450 and marks[-1][0]<fr
    if '--masters'in sys.argv:
        profile=read('work/production/'+id+'.checked.json')
        qa=read('work/frame-tests/'+id+'.json')
        speech=read('work/asr/mixed/'+id+'.json')
        mix=Path('public/mix')/(id+'.m4a')
        assert speech['sha256']==[sha('work/plans/'+id+'.json'),sha(mix)]
        assert len(speech['rows'])==len(cuts)
        assert all(row['instrumental']and .01<row['peak']<.95 and not row['heard'] if c['k']=='field' else row['heard']
                    for row,c in zip(speech['rows'],cuts,strict=True))
        assert qa['sha256']==profile['sha256']==sha(D/m['file'])
        assert qa['shots'] and not qa['review']
        assert profile['mode']=='full_decode' and profile['decoded']==profile['frames']==fr
        assert profile['chapters']==len(marks)
        assert profile['captions']['sha256']==sha(D/m['sub'])==sha('work/plans/'+id+'.srt')
        assert not(profile['black']or profile['holds']or profile['long_silences'])
        assert abs(profile['AV_ms'])<=34
        gaps.append(abs(profile['AV_ms']))
        checkpoints={t for t,*other in qa['frames']}
        shotids={int(tag.split()[1]) for t,reasons,*_ in qa['frames'] for tag in reasons if tag.startswith('shot ')}
        assert shotids==set(range(len(cuts))) and {0,fr-1}<=checkpoints
        for boundary in range(180*fps,fr,180*fps):assert {boundary-1,boundary}<=checkpoints
        assert qa['checked']==len(qa['frames'])==len(checkpoints)
        checked+=len(checkpoints);points+=len(shotids)
assert len(durations)==24 and sum(durations)==1194924 and movie_frames==1212924
assert len(codes)==len(set(codes))==426 and set(codes)==set(leafs)
assert set(touched)==set(fixes)and not expected
assert sum(k for _,k,v in observed)==402 and sum(v for _,k,v in observed)==1165
assert sum(totals.values())==3245 and totals['field']==83 and totals['atlas']==329 and totals['point']==445
print('PASS 24 films + Promo. 402 book sections, 24 exercises, 271 syllabus items and 3042 unique source segments.')
print('PASS 576 markers, 72 focus topics, 51 case jumps, 1165 questions and',sum(map(len,a['caps'])),'captions.')
print('Chapter timings',min(durations)/24,max(durations)/24,'seconds. Total',sum(durations)/24)
if checked:print('PASS',movie_frames,'frames decoded,',checked,'checkpoints in',points,'shots, max audio/video length difference',max(gaps),'ms.')
