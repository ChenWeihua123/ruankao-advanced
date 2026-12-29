"""在同一份课程的原始录音中选择清楚的完整词组。按句复核，保存剪辑决定列表和时间映射。
全部候选取自本项目已有录音，既不合成发音，也不改写脚本。"""
from functools import lru_cache
import hashlib, tempfile
import argparse, sys, os, re, json, math, time
from itertools import chain
from pathlib import Path
from collections import defaultdict
from difflib import SequenceMatcher
import numpy as np
from scipy.signal import resample_poly
import dialogue as d
from dialogue import (BASE, LOG, DEST, SR, TOOLS, load, store, basic, loud, fade,
                      norm, cut, save, audio, free_edges, recognize, at_sec, ordinary, similar)

OUT=BASE/'refined'
AUD=BASE/'editing'
EDIT=BASE/'edit-lists'
for p in [OUT,AUD,EDIT]:p.mkdir(exist_ok=True)
def setup():
    global bank,lex
    d.bank=bank=d.load_bank()
    d.lexicon=lex=d.construct_index()
    for key,r in bank.items():
        r['starts']=set();r['ends']=set()
        q=0
        for row in r.get('rows',[]):
            r['starts'].add(q);q+=len(ordinary(row['text']));r['ends'].add(q)

@lru_cache(maxsize=55000)
def edge(k,j,mode=0):
    r=bank[k];m=r['marks'];ts=r['ts'];n=len(r['chars']);v=d.envelope(k)
    if mode==0:return cut(k,j)
    if j<=0:return max(0,round(ts[0]-.085,3))
    if j>=n:return min(len(v)/1000-.002,round(ts[-1]+.005,3))
    w=ts[j];left=ts[j-1];right=ts[j+1];dt=w-left
    start=r['phone'][j][:1];c=r['chars'][j]
    fricative=start in 'zcsxhftqkpj'
    # Distinguish a real pause from a fast phrase, even when punctuation is absent.
    prolonged=dt>.309 or j in m and dt>.244
    if prolonged:
        lo=max(left+.117,w-.19);hi=min(w+.035,right-.028);goal=(lo+hi)/2
    else:
        shift=0 if mode in [1,3] else -.04
        if fricative:shift-=.021
        goal=w+shift
        lo=max(left+min(dt*.45,.092),goal-.067)
        hi=min(right-min(.046,(right-w)*.28),goal+.06)
    a=min(len(v)-2,max(1,round(lo*1000)));b=min(len(v)-1,max(a+2,round(hi*1000)))
    if b<=a+1:return cut(k,j)
    ix=np.arange(a,b);energy=d.db(v[ix])
    # A quiet valley next to the desired boundary generally avoids both clipped initials and doubled finals.
    scores=np.maximum(energy,min(-47,np.quantile(energy,.13)-5))+5*((ix/1000-goal)/max(.017,(hi-lo)*.35))**2
    return round(float(ix[np.argmin(scores)])/1000,3)

def debt(heard,want):
    p=d.syllables(want);q=d.syllables(heard)
    m=SequenceMatcher(None,p,q,autojunk=False);e=[]
    for tag,i,j,a,b in m.get_opcodes():
        if tag=='equal':continue
        e.append([i,j,''.join(p[i:j]),''.join(q[a:b])])
    return sum(max(j-i,1) for i,j,x,y in e),e

def tasks(r):
    text=r['chars'];out=[]
    for i,j,src,heard in r['err']:
        if j>i:
            for n in range(i,j):out.append(n)
        else:
            if i>0 and i not in r['marks']:out.append(i-1)
            if i<len(text) and i not in r['marks']:out.append(i)
    return set(out)

@lru_cache(maxsize=2048)
def list_options(k):
    r=bank[k];chars=r['chars'];faults=tasks(r)
    phrases=set()
    for i in faults:
        for left in range(max(0,i-5),i+1):
            for right in range(i+1,min(left+6,len(chars))+1):
                if any(m in r['marks'] for m in range(left+1,right)):continue
                phrases.add((left,right))
    opts=[]
    for i,j in sorted(phrases):
        n=j-i
        word=chars[i:j]
        matches=lex.get(word,())
        if not matches:continue
        t0,t1=r['ts'][i],r['ts'][j]
        duration=max(n*.11,min(n*.29,t1-t0))
        if j in r['marks']:duration=max(n*.119,min(n*.3,t1-t0-.1))
        local=[]
        for s,x in matches:
            if s==k and i<=x<j:continue
            b=bank[s];y=x+n
            if b['score']<.81 or r['phone'][i:j]!=b['phone'][x:y]:continue
            start,stop=b['ts'][x],b['ts'][y]
            if stop-start<.081*n or stop-start>.46*n+.22:continue
            length=max(n*.11,min(n*.29,stop-start-.1*(y in b['marks'])))
            dist=abs(math.log(length/duration))
            if dist>.81:continue
            lb,rb=i in r['marks'],j in r['marks']
            lu,ru=x in b['marks'],y in b['marks']
            pre=r['phone'][i-1] if i else ''
            post=r['phone'][j] if j<len(chars) else ''
            spre=b['phone'][x-1] if x else ''
            spost=b['phone'][y] if y<len(b['chars']) else ''
            value=.26*dist+.94*(1-b['score'])+.11*(lb!=lu)+.136*(rb!=ru)
            if s.startswith('ch'):value+=.018
            if lu and lb:value-=.04
            if ru and rb:value-=.056
            if i and x and pre==spre:value-=.182
            if post and post==spost:value-=.19
            elif post and spost and post[0]==spost[0]:value-=.038
            if x and not b['correct'][x-1]:value+=.148
            if y<len(b['correct']) and not b['correct'][y]:value+=.148
            if s==k:value-=.08
            elif s.removesuffix('r')==k.removesuffix('r'):value-=.15
            local.append((value,s,x))
        local.sort()
        for rank,(base,s,x) in enumerate(local[:6]):
            opts.append((i,j,s,x,x+n,base,rank))
    return opts

def choose(k,kind=0):
    faults=tasks(bank[k]);chosen=[];opts=[]
    mode=[1,0,2,1,0,2,3,2][kind%8];rng=np.random.default_rng(sum(map(ord,k))*101+kind)
    for i,j,s,x,y,base,rank in list_options(k):
        hits=sum(pos in faults for pos in range(i,j))
        if not hits:continue
        length=j-i
        long=[.27,.18,.35,.15,.28,.12,.38,.46][kind%8]
        pref=base-long*min(3,length-1)-.06*(length>=5)-.39*(hits-1)
        if length==1:pref+=.35
        if s.startswith('ch') and kind in {0,2,4,6}:pref-=.075
        if kind and kind%4!=1:pref+=rng.uniform(0,.16)*min(2,kind)
        if kind>1 and rank==(kind//2-1)%3:pref+=.29
        opts.append((pref,i,j,s,x,y))
    for pref,i,j,s,x,y in sorted(opts):
        if not faults.intersection(range(i,j)):continue
        if any(i<d2 and j>d1 for d1,d2,*_ in chosen):continue
        a,b=edge(k,i,mode),edge(k,j,mode)
        lo,hi=edge(s,x,mode),edge(s,y,mode)
        if not (.086*(j-i)<=b-a<=.48*(j-i)+.13 and .084*(y-x)<=hi-lo<=.48*(y-x)+.13):continue
        if not .61<(hi-lo)/(b-a)<1.68:continue
        # Constrain the ends of a word to its own input row.
        l,h=bounds(k,i)
        a=max(l,a);b=min(h,b)
        if b-a<=.065:continue
        chosen.append([i,j,s,x,y,[a,b],[lo,hi]])
        faults.difference_update(range(i,j))
    return sorted(chosen)

@lru_cache(maxsize=4096)
def rows(k):
    r=bank[k];idx=0;data=[]
    for i,row in enumerate(r['rows']):
        nxt=idx+len(ordinary(row['text']))
        data.append((idx,nxt,row['start'],row['end']))
        idx=nxt
    assert idx==len(r['chars'])
    return data
def bounds(k,i):
    return next((a,b)for left,right,a,b in rows(k)if left<=i<right)
def seg_edits(k,i,edits):
    v,u,a,b=rows(k)[i]
    return [e for e in edits if e[0]>=v and e[1]<=u]

def conform(k,edits):
    out=[]
    for i,j,s,x,y,*rest in edits:
        low,hi=bounds(k,i)
        a,b=rest[0] if rest and rest[0] else [cut(k,i),cut(k,j)]
        l,h=rest[1] if len(rest)>1 and rest[1] else [cut(s,x),cut(s,y)]
        a,b=max(a,low),min(b,hi)
        if len(out) and a<out[-1][5][1]:
            if a<out[-1][5][1]-.1:continue
            a=out[-1][5][1]
        if b-a>.061:out.append([i,j,s,x,y,[a,b],[l,h]])
    return out

def score_row(rec,k,i,all_y,offsets,edits):
    left,right,a,b=rows(k)[i];row=bank[k]['rows'][i]
    lo,hi=round(at_sec(offsets,a)*SR),round(at_sec(offsets,b)*SR)
    yy=all_y[lo:hi]
    heard,toks,times=recognize(rec,resample_poly(yy,1,2))
    score,why=similar(row['text'],heard)
    misses,errs=debt(heard,row['text'])
    loss=(1-score)*2*max(1,right-left)
    singles=sum(e[1]==e[0]+1 for e in edits)
    delta=abs(len(yy)/SR-(b-a))
    penalty=len(edits)*.075+singles*.088+.082*delta
    return dict(heard=heard,score=score,misses=misses,errors=errs,loss=loss,cost=loss+penalty,edits=edits)
def render(k,edits):
    safe=conform(k,edits)
    y,offsets,detail=d.apply(k,safe)
    return y,offsets,detail,safe
def read_first(k):
    p=DEST/(k+'.json')
    if not p.is_file():return []
    detail=load(p)['edits']
    return [[i,j,s,x,y]for i,j,s,x,y,*_ in detail]
def report(k,edits,rec,write=True):
    y,offsets,detail,chosen=render(k,edits);r=bank[k]
    after=d.reassess(rec,k,y,offsets,detail)
    old=load(DEST/(k+'.json'))if (DEST/(k+'.json')).is_file()else r
    spec=dict(id=k,rows=d.corrected_rows(k,offsets,len(y)/SR),seconds=round(len(y)/SR,5),
              expected=r['expected'],score=after['score'],heard=after['heard'],source=r['score'],edits=detail)
    if write:
        save(OUT/(k+'.wav'),y);store(OUT/(k+'.json'),spec);store(EDIT/(k+'.json'),chosen)
    return spec,after
def polish(k,rec,limit=3):
    initial=load(DEST/(k+'.json')) if (DEST/(k+'.json')).is_file() else bank[k]
    first=read_first(k);r=bank[k]
    known=[{} for _ in rows(k)]
    winners=[None for _ in known];history=[[]for _ in known]
    def offer(choices,grade,only=None):
        y,offsets,detail,safe=render(k,choices)
        for i,(v,u,a,b)in enumerate(rows(k)):
            if only is not None and i not in only:continue
            es=seg_edits(k,i,safe);key=repr(es)
            if key in known[i]:continue
            if winners[i] and winners[i]['misses']==0 and len(es)>=len(winners[i]['edits']) and grade>1:continue
            if not es and not winners[i] and r['rows'][i]['score']==1:
                value=dict(heard=r['rows'][i]['heard'],score=1,misses=0,errors=[],cost=0,loss=0,edits=[])
            else:value=score_row(rec,k,i,y,offsets,es)
            known[i][key]=value
            if winners[i]is None or value['cost']<winners[i]['cost']:winners[i]=value
            history[i].append(value)
    offer([],0);offer(first,1)
    for kind in range(limit):
        todo=[i for i,w in enumerate(winners)if w['misses']]
        if not todo:break
        offer(choose(k,kind),2+kind,todo)
    mix=list(chain.from_iterable(w['edits']for w in winners));spec,after=report(k,mix,rec,False)
    selected='mix'
    if spec['score']<initial['score']-.002 and first!=mix:
        offer(first,1)
        if spec['score']<initial['score']-.005:
            mix=first;spec,after=report(k,first,rec,False);selected='base'
    if r['score']>spec['score']+.002:
        mix=[];spec,after=report(k,[],rec,False);selected='raw'
    y,offsets,detail,safe=render(k,mix)
    save(OUT/(k+'.wav'),y);store(OUT/(k+'.json'),spec);store(EDIT/(k+'.json'),safe)
    store(AUD/(k+'.json'),dict(id=k,old=initial['score'],new=spec['score'],selected=selected,err=after['err'],choices=history))
    if initial['score']<.999 or spec['score']<.999:
        print(k,initial['score'],spec['score'],len(first),len(detail),after['err'][:10],flush=True)
def main():
    p=argparse.ArgumentParser();p.add_argument('keys',nargs='*');p.add_argument('--variants',type=int,default=4)
    p.add_argument('--threshold',type=float,default=1.01);p.add_argument('--force',action='store_true')
    p.add_argument('--replay',type=Path);p.add_argument('--pick',nargs=2,type=int)
    args=p.parse_args();setup()
    takes=load(TOOLS/'takes.json')
    if args.replay:
        plans=load(args.replay)
        final=BASE/'master'
        final.mkdir(exist_ok=True)
        @lru_cache(maxsize=None)
        def verify_input(k):
            src=d.COURSE/(d.which(k)+'.m4a') if k.startswith('ch') else BASE/'takes'/(k+'.wav')
            return hashlib.sha256(src.read_bytes()).hexdigest()
        for k in args.keys or list(plans):
            item=plans[k]
            if not re.fullmatch(r'[a-z0-9.]+',k) or verify_input(k)!=item['origin']:
                raise ValueError(k+' 原录音不符')
            for ident,expected in item['donors'].items():
                if not re.fullmatch(r'[a-z0-9._]+',ident) or verify_input(ident)!=expected:
                    raise ValueError(ident+' 参考录音不符')
            src=bank[k]
            y,offsets,detail,selected=render(k,item['cuts'])
            assert len(detail)==len(item['cuts']) and abs(len(y)/SR-item['seconds'])<.0001,k
            data=dict(id=k,rows=d.corrected_rows(k,offsets,len(y)/SR),seconds=round(len(y)/SR,5),
                expected=src['expected'],score=item['score'],source=src['score'],edits=detail,choice=item['choice'])
            wav,record=final/(k+'.wav'),final/(k+'.json')
            with tempfile.TemporaryDirectory(dir=final)as temp:
                out=Path(temp)/'replay.wav'
                save(out,y)
                assert hashlib.sha256(out.read_bytes()).hexdigest()==item['result'],k+' 波形不符'
                if wav.exists():assert wav.read_bytes()==out.read_bytes(),k+' 已有不同的音轨'
                else:out.replace(wav)
            if record.exists():
                existing=load(record)
                for key in ('id','rows','seconds','expected'):assert existing[key]==data[key],k+' 对字数据不符'
            else:store(record,data)
        print('已按剪辑表核对',len(args.keys or plans),'段录音与对字时间')
        return
    rec=d.model()
    keys=args.keys or [takes.get(s.stem,s.stem) for s in (BASE/'qa').glob('*.json') if not s.stem.endswith('r')]
    key_score={k:load(DEST/(k+'.json'))['score']if (DEST/(k+'.json')).is_file() else bank[k]['score'] for k in keys}
    if not args.keys:keys=sorted(keys,key=lambda k:(key_score[k],k))
    if args.pick:
        i,total=args.pick
        keys=[k for k in keys if sum(ord(c)for c in k)%total==i]
    for k in keys:
        if key_score[k]>=args.threshold:continue
        if (OUT/(k+'.json')).is_file() and not args.force:continue
        polish(k,rec,args.variants)
if __name__=='__main__':main()
