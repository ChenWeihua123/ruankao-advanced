from pathlib import Path
import json, re
def make(id,script):
    rows=[]
    # Retain the original punctuation for all time-aligned readings.
    for s in re.findall(r'[^。！？]+[。！？]?',script):
        if len(s)<=24:rows.append(s)
        else:
            cs=[i+1 for i,c in enumerate(s) if c in '，、']
            j=min(cs,key=lambda c:abs(c-len(s)/2)) if cs else len(s)
            if j<8 or len(s)-j<6:rows.append(s)
            else:rows.extend([s[:j],s[j:]])
    tt=.24
    tr=[]
    for q in rows:
        d=len(re.sub('[，。！？、…]','',q))/4.76+q.count('，')*.15+q.count('、')*.06+.15
        tr.append(dict(start=round(tt,2),end=round(tt+d,2),text=q))
        tt+=d+(.10 if q[-1]in '，、' else .24)
    assert ''.join(r['text'] for r in tr)==script
    return dict(name=id,seconds=round(tt+.24,1),transcript=tr)
movies={}
for row in Path('content/episodes.txt').read_text().splitlines():
    if not row or row.startswith('#'):continue
    a=row.split('|');assert len(a)==11, a
    n=int(a[0])
    for suffix,line in [('in',a[9]),('out',a[10])]:
        id=f'c{n:02}-{suffix}'
        movies[id]=make(id,line)
if Path('content/trailer.txt').exists():
    for r in Path('content/trailer.txt').read_text().splitlines():
        if not r or r.startswith('#'):continue
        a=r.split('|')
        id=f'p{int(a[0]):02}'
        movies[id]=make(id,a[-1])
Path('content/voice-plan.json').write_text(json.dumps(movies,ensure_ascii=False,indent=1))
print([(k,v['seconds']) for k,v in movies.items()])
if Path('content/recall.txt').exists():
    for n in range(1,25):
        prompts=[r.split('|')[-1] for r in Path('content/recall.txt').read_text().splitlines() if r.startswith(str(n)+'|')]
        assert len(prompts)==3
        t=.22;tr=[]
        for line in prompts:
            d=(len(line)-line.count('，')-line.count('。'))/4.68+.17*line.count('，')+.21
            tr.append(dict(start=round(t,2),end=round(t+d,2),text=line))
            t+=d+.42
        id=f'r{n:02}'
        movies[id]=dict(name=id,seconds=round(t+.08,1),transcript=tr)
    Path('content/voice-plan.json').write_text(json.dumps(movies,ensure_ascii=False,indent=1))
    print({k:v['seconds'] for k,v in movies.items()if k[0]=='r'})
