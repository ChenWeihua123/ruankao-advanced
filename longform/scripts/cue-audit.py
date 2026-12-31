"""Spot potential cut or cue shifts using independent word times from speech-audit.py.

This is an editing check, not an automatic grader. Intonation, pauses, compound
tokens and recognition errors can all move the predicted onset.
"""
from pathlib import Path
from difflib import SequenceMatcher
import hashlib,sys,json,os,re,csv
os.chdir(Path(__file__).resolve().parents[1])
def load(f):return json.loads(f.read_text())
def compact(text):return re.sub('[^一-鿿a-zA-Z0-9]','',text)
def sha(f):
    with f.open('rb') as h:return hashlib.file_digest(h,'sha256').hexdigest()
def stats(values):
    data=sorted(values)
    return [round(data[round((len(data)-1)*i/100)],3)for i in [0,1,5,50,95,99,100]]
def one(id,strict=False):
    path=Path('work/plans',id+'.json')
    audio=Path('public/mix',id+'.m4a')
    report=Path('work/asr/mixed',id+'.json')
    if not report.exists():
        assert not strict,id
        return []
    data=load(report)
    if [sha(path),sha(audio)]!=data['sha256']:
        assert not strict,id
        print(id,'awaiting reread')
        return []
    plan=load(path)
    captions=load(path.with_name(id+'.captions.json'))
    pairs=[]
    marked=0
    for i,(cut,row)in enumerate(zip(plan['cuts'],data['rows'],strict=True)):
        assert row['idx']==i
        heard='';clock=[]
        for stamp,word in zip(row['ts'],row['tokens'],strict=True):
            part=compact(word)
            clock.extend([stamp]*len(part))
            heard+=part
        want=''.join(compact(t[2])for t in cut['q'])
        assert want==row['target']
        # Ignore unaligned starts rather than manufacturing a precise timestamp.
        mapping={}
        for a,b,l in SequenceMatcher(None,want,heard,autojunk=False).get_matching_blocks():
            for j in range(l):mapping[a+j]=b+j
        start=0
        for _t,_u,line in cut['q']:
            c=captions[len(pairs)]
            assert line==c['text']
            group=compact(line)
            end=start+len(group)
            first=clock[mapping[start]]if start in mapping else None
            last=clock[mapping[end-1]]if end-1 in mapping else None
            low=c['startMs']/1000
            high=c['endMs']/1000
            init=round(first-low,3)if first is not None else ''
            final=round(last-high,3)if last is not None else ''
            warn=(init!=''and (init<-.48 or init>.75))or(final!=''and (final< -1.01 or final>.34))
            marked+=int(warn)
            pairs.append([id,len(pairs)+1,i,cut['c'],cut['k'],low,high,line,init,final,int(warn)])
            start=end
    assert len(pairs)==len(captions)
    print(id,len(pairs),'cues,',marked,'candidates')
    return pairs
def run():
    strict='--all'in sys.argv
    ids=[k for k in sys.argv[1:]if not k.startswith('-')]or['Promo']+[f'Ch{k:02}' for k in range(1,25)]
    rows=[r for key in ids for r in one(key,strict)]
    if not rows:return
    out=Path('work/asr/cue-audit.tsv')
    with out.open('w',encoding='utf-8-sig')as f:
        writer=csv.writer(f,delimiter='\t')
        writer.writerow('ID subtitle segment section kind in out text initial final check'.split())
        writer.writerows(rows)
    for i,h in [(-3,'first phoneme vs. entry'),(-2,'last phoneme onset vs. exit')]:
        values=[r[i]for r in rows if r[i]!='']
        print(h,len(values),'anchored of',len(rows),stats(values))
    print(len(rows),'checked,',sum(r[-1]for r in rows),'candidates for listening')
if __name__=='__main__':run()
