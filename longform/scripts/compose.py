"""Build a frame-exact edit decision list. No source lesson, take or website is changed."""
from pathlib import Path
import json, re, hashlib, csv, math, collections, shutil, argparse
root=Path(__file__).resolve().parents[1]
source=root.parent/'tools/animation/final'
out=root/'work/plans'
out.mkdir(parents=True,exist_ok=True)
F=24
J=lambda f:json.loads(Path(f).read_text())
def dump(file,data):Path(file).write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
def tc(ms):
    sec,ms=divmod(round(ms),1000)
    minute,s=divmod(sec,60)
    h,m=divmod(minute,60)
    return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'
def caption(a,b,text):
    return {'startMs':round(a),'endMs':round(b),'text':text,'timestampMs':None,'confidence':None}
def add_captions(captions,rows,off):
    for a,b,t in rows:
        line=caption(a+off,b+off,t)
        assert 0<=line['startMs']<line['endMs']
        if captions and captions[-1]['endMs']>line['startMs']:
            assert captions[-1]['endMs']-line['startMs']<55
            captions[-1]['endMs']=line['startMs']
        captions.append(line)
def srt(captions,dest):
    dest.write_text(''.join(f"{i+1}\n{tc(c['startMs'])} --> {tc(c['endMs'])}\n{c['text']}\n\n" for i,c in enumerate(captions)))
def msec(frame):return round(frame*1000/F)
def frames(ms):return math.ceil(ms*F/1000)
def rounded(d):return int(d*F+.5)
def write_meta(dest,title,locs,length,fps=F):
    ms=lambda f:round(f*1000/fps)
    safe=lambda x:re.sub(r'([=;#\\])',r'\\\1',x.replace('\n',' '))
    v=[';FFMETADATA1','title='+safe(title),'artist=知序 · 软考高级研习室','album=小签的项目课']
    for i,(fr,t) in enumerate(locs):
        end=locs[i+1][0] if i+1<len(locs) else length
        v.extend(['[CHAPTER]','TIMEBASE=1/1000',f'START={ms(fr)}',f'END={ms(end)}','title='+safe(t)])
    dest.write_text('\n'.join(v)+'\n')
def save(plan,idx,captions,locs,sounds):
    name=plan['id']
    write_meta(out/f'{name}.meta.txt',plan['title'],locs,plan['frames'])
    srt(captions,out/f'{name}.srt')
    dump(out/f'{name}.json',plan)
    dump(out/f'{name}.audio.json',sounds)
    dump(out/f'{name}.markers.json',locs)
    dump(out/f'{name}.captions.json',captions)
    idx.append({k:v for k,v in plan.items() if k not in ('cuts','units','edition')})
def load_inputs(check_voice=True):
    db={i:J(source/f'ch{i:02}.json') for i in range(1,28)}
    if not check_voice:return db
    for x in csv.DictReader((root.parent/'docs/classroom-voice.tsv').open(),delimiter='\t'):
        file=root/'public'/x['path']
        assert file.stat().st_size==int(x['bytes']) and hashlib.sha256(file.read_bytes()).hexdigest()==x['sha256'],file
    return db
def build(check_voice=True):
    import fieldwork
    examples=fieldwork.parse()
    db=load_inputs(check_voice)
    questions=[r.split('|')for r in (root/'content/measurements.txt').read_text().splitlines()if r and not r.startswith('#')]
    cases={k:(given,ask)for k,given,ask in questions}
    assert len(questions)==len(cases)==39
    measures=collections.Counter()
    corrections=J(root/'content/captions.json')
    corrected=[]
    extras={u['c']:u for u in db[27]['units']}
    bonus={'12.5.3':(26,'26.2'),'19.2.5':(26,'26.1'),'24.1.8':(25,'25')}
    reviews=[p.split('|') for p in (root/'content/recall.txt').read_text().splitlines() if p and not p.startswith('#')]
    voices=J(root/'content/voice-plan.json')
    correction=root/'content/voice-corrections.json'
    if correction.exists():voices.update(J(correction))
    # An English or ethics supplement never changes the textbook numbering.
    idx=[];units_seen=[];sources_seen=[];stats=collections.Counter();time=0;index=[]
    for row in (root/'content/episodes.txt').read_text().splitlines():
        if not row or row.startswith('#'):continue
        num,story,place,hook,logic,*rem=row.split('|')
        n=int(num);name=f'Ch{n:02}';book=db[n]
        ep=dict(story=story,place=place,hook=hook,logic=logic,stops=[x.split('~') for x in rem[:3]],answer=rem[3])
        units=[];cuts=[];marks=[];caps=[];sound=[];count=0
        def start():return cuts[-1]['end'] if cuts else 0
        def custom(kind,voice,lead,tail):
            t0=start();v=voices[voice]
            rows=[[round(t['start']*1000),round(t['end']*1000),re.sub(r'\[.*?\]','',t['text'])] for t in v['transcript']]
            dur=frames(v['seconds']*1000)
            s=dict(k=kind,fromFrame=t0,lead=lead,end=t0+lead+dur+tail,q=rows,a=0,b=round(v['seconds']*1000),h=hook if kind=='intro' else ep['answer'],voice=voice,c=num,ref=voice)
            sound.append(dict(start=t0+lead,track=voice,inMs=0,lengthMs=s['b'],kind='voice'))
            add_captions(caps,rows,msec(t0+lead))
            cuts.append(s)
        marks.append([0,'开场 · '+story])
        custom('intro',f'c{n:02}-in',rounded(.5),rounded(.62))
        def segment(origin,u,stage):
            ident=u['c']; base=db[origin]
            related=[s for s in base['steps'] if s['c']==ident]
            assert related
            im=len(units)
            isBook=stage=='main'
            key='难点推演' if stage=='deep' else '大纲补充' if not isBook else '章末案例' if u['type']=='exercise' else ident
            headline=(related[0]['h'] if stage=='deep' else u['h'])
            label=key+' · '+headline
            marks.append([start(),label])
            units.append(dict(u,stage=stage,source=origin,fromFrame=start(),title=label))
            index.append([num,book['title'],stage,ident,headline,tc(msec(start()))[:-4],u['p'][0] or '—',u['p'][1] or '—',u['key']])
            if isBook:units_seen.append(ident)
            for i,old in enumerate(related):
                id0=base['steps'].index(old)
                sources_seen.append((origin,id0))
                s=dict(old)
                if s['ref'] in corrections:
                    before,after=corrections[s['ref']]
                    assert s['q'][0][2]==before and before.endswith(after)
                    s['q']=[[a,b,after if j==0 else t] for j,(a,b,t) in enumerate(s['q'])]
                    s['tm']=s['tm'][len(before)-len(after):]
                    assert len(s['tm'])==sum(len(q[2])for q in s['q'])
                    corrected.append(s['ref'])
                # Split on the room-tone midpoint. Extra think time is inserted BEFORE the answer.
                a0=round((old['a']+base['steps'][id0-1]['b'])/2) if id0 else 0
                a1=round((old['b']+base['steps'][id0+1]['a'])/2) if id0+1<len(base['steps']) else base['total']
                t0=start();k=s['k'];stats[k]+=1
                lead=0;hold=0
                if i==0:
                    lead=rounded(.75 if stage=='main' else 1.35)
                if k=='check':
                    text=s['m'][0]+''.join(s['m'][1])
                    lead=rounded(min(10.5,2.4+len(text)/13))
                    hold=rounded(.60)
                if k=='test':
                    text=s['m'][0]+s['m'][1]
                    lead=rounded(min(8,1.5+len(text)/14))
                    hold=rounded(.45)
                if k=='desk':
                    lead=rounded(min(5.6,.7+len(s['m'][0])/14))
                if k=='goal':
                    # Keep every datum needed for the exercise on screen before the solution.
                    # Leave at least ten seconds to read and a short interval to work alone.
                    item,_,answer=s['m'][:3]
                    assert n==18 and item in cases
                    given,ask=cases[item]
                    s['exercise']={'given':given,'ask':ask}
                    measures[item]+=1
                    length=frames(a1-a0)
                    if answer:
                        hold=max(rounded(.55),rounded(9.3)-length)
                    else:
                        window=max(10.6,min(14,3.2+(len(given)+len(ask)+len(s['m'][7]))/8.0))
                        hold=min(rounded(8.5),max(rounded(2.5),rounded(window)-length))
                        s['thinking']=hold
                if k=='atlas':
                    # Give a short figure enough screen time to follow arrows.
                    weight=len(''.join(s['m'][0]))
                    window=min(10.9,max(6.25,3.55+weight/10.1))
                    hold=max(0,rounded(window)-frames(a1-a0))
                if k=='example' and (i==0 or related[i-1]['k']!='example'):
                    lead=max(lead,rounded(2.6))
                if k=='term' or s.get('echo'):hold=max(hold,rounded(.85))
                cursor=t0+lead
                end=cursor+frames(a1-a0)+hold
                s.update(fromFrame=t0,end=end,lead=lead,tail=hold,unit=im,index=i,steps=len(related),offset=a0,sourceEnd=a1,stage=stage)
                cuts.append(s)
                sound.append(dict(start=cursor,track=f'ch{origin:02}',inMs=a0,lengthMs=a1-a0,kind='book',cut=k))
                add_captions(caps,s['q'],msec(cursor)-a0)
            units[-1]['end']=start()
        for u in book['units']:
            segment(n,u,'main')
            if u['c'] in extras:segment(27,extras[u['c']],'deep')
            if u['c'] in bonus:
                src,x=bonus[u['c']];segment(src,next(v for v in db[src]['units'] if v['c']==x),'bonus')
        practice=start()
        marks.append([practice,'考点加练 · '+examples[n]['title']])
        for cut,music in fieldwork.place(n,examples[n],cuts,units):
            sound.append(music)
            add_captions(caps,cut['q'],msec(cut['fromFrame']+cut['lead']))
        stretch=start()-practice
        # Three distinct applied questions. The recording contains solution lines only.
        rec=f'r{n:02}'
        pr=voices[rec]['transcript']
        items=[a for a in reviews if int(a[0])==n]
        assert len(items)==len(pr)==3
        marks.append([start(),'三问快测 · '+'、'.join(row[2] for row in items)])
        refid=len(units)
        units.append(dict(c=f'{n}.R',stage='review',h='三问快测',fromFrame=start(),title=marks[-1][1],key='先作答，再核对依据',p=[0,0]))
        for i,r in enumerate(items):
            _,code,subject,ask,answer,form,spoken=r
            assert code in [u['c'] for u in units] and spoken==pr[i]['text']
            a,b=round(pr[i]['start']*1000),round(pr[i]['end']*1000)
            q=[[a,b,spoken]]
            guess=rounded(min(8.9,max(5.2,2.35+len(ask)/9.3+(.85 if re.search('[0-9]',ask)else 0))))
            t0=start()
            offset=a-180
            length=b-a+360
            end=t0+guess+frames(length)+rounded(.85)
            cut=dict(k='review',ref=rec+'-'+str(i),c=code,h=subject,unit=refid,index=i,steps=3,review=r[1:-1],fromFrame=t0,end=end,lead=guess,q=q,a=a,b=b,offset=offset)
            cuts.append(cut)
            sound.append(dict(start=t0+guess,track=rec,inMs=offset,lengthMs=length,kind='voice',cut='review'))
            add_captions(caps,q,msec(t0+guess)-offset)
        units[-1]['end']=start()
        marks.append([start(),'全景回顾 · '+ep['story']])
        custom('outro',f'c{n:02}-out',rounded(.4),rounded(3.2))
        plan=dict(id=name,n=n,title=book['title'],edition=ep,fps=F,width=1920,height=1080,frames=start(),units=units,cuts=cuts,lessons=len(book['units']),captionCount=len(caps),seconds=round(start()/F,3),markerCount=len(marks))
        plan.update(practice=practice,practiceLength=stretch,progressFrames=start()-stretch)
        save(plan,idx,caps,marks,sound)
        assert 600*F<=start()<=3600*F,(name,start()/F)
        print(name,book['title'],tc(msec(start()))[:-4],len(cuts),'shots',len(caps),'subtitles')
        time+=start()
    expected=[(i,j)for i in db for j in range(len(db[i]['steps']))]
    assert sorted(corrected)==sorted(corrections)
    assert measures=={k:2 for k in cases}
    assert sorted(sources_seen)==expected and len(set(units_seen))==len(units_seen)==426
    print('All source steps used once',len(expected),stats,tc(msec(time)),time)
    dump(out/'catalog.json',idx)
    with (out/'sections.tsv').open('w',encoding='utf-8-sig') as f:
        csv.writer(f,delimiter='\t').writerows([['章号','章名','类型','编号','讲解','片内时间','起页','止页','检验要点']]+index)
if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--edit-only',action='store_true',help='Regenerate the edit from the scripts. Use a finished mix to render without original speech files.')
    build(not ap.parse_args().edit_only)
