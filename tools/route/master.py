"""从本套课程的有效原声中做最后逐句挑选。已经人工复听锁定的句子优先。
所有剪辑都可逆。只把时间和取材位置写入 decisions.json，不含生成回执或音频。
"""
import argparse,collections,hashlib,json,math,sys,time
from pathlib import Path
from difflib import SequenceMatcher
from itertools import chain
from functools import lru_cache
import numpy as np
import refine as e
import dialogue as d
from dialogue import BASE,TOOLS,DEST,SR,read,save,load,store,ordinary
FINAL=BASE/'master'
CHOICES=BASE/'decisions'
STUDIO=BASE/'studio'
for p in [FINAL,CHOICES,STUDIO]:p.mkdir(exist_ok=True)

def source(k):
    raw=e.bank[k]
    clean=load(DEST/(k+'.json'))
    refined=e.OUT/(k+'.json')
    locked=(STUDIO/(k+'.locked')).is_file()
    if not locked:
        best=max(clean['score'],raw['score'])
        if not refined.is_file() or best>load(refined)['score']+.001:
            if raw['score']>clean['score']+.001:return raw,[],False
            return clean,e.read_first(k),False
    return load(refined),load(e.EDIT/(k+'.json')),locked

def misread(k,hyp):
    target=e.bank[k]['chars'];actual=ordinary(hyp)
    p,q=d.syllables(target),d.syllables(actual)
    return [[i,j,target[i:j],actual[a:b]]for tag,i,j,a,b in SequenceMatcher(None,p,q,autojunk=False).get_opcodes() if tag!='equal']

# Only use a different read of the very same word. Prefer complete words, matching adjacent sounds and similar cadence.
@lru_cache(maxsize=14000)
def options(k,i,j):
    src=e.bank[k];n=len(src['chars'])
    if i==j:
        if j==0 or i==n:return []
        start=range(max(0,i-3),i+1);stop=range(j,min(n,i+3)+1)
    else:start=range(max(0,i-4),i+1);stop=range(j,min(n,i+6)+1)
    pool=[]
    for a in start:
        for b in stop:
            if b<=a or b-a>6 or any(mark in src['marks']for mark in range(a+1,b)):continue
            word=src['chars'][a:b]
            for s,x in e.lex.get(word,[]):
                z=x+b-a
                if s==k:continue
                r=e.bank[s]
                if r['score']<.88 or r['phone'][x:z]!=src['phone'][a:b]:continue
                ca=d.seq_cost(k,a,b,s,x)
                if ca is None:continue
                if r['heard'].find(word)>=0:ca-=.075
                if len(word)>1:ca-=.09*min(len(word),4)
                if s.startswith('ch'):ca-=.135
                if b==len(src['chars'])and z==len(r['chars']):ca-=.1
                pool.append((round(ca,5),a,b,s,x,z))
    return sorted(pool)[:26]

def variants(k,cuts,faults,row,max_each):
    left,right,lo,hi=e.rows(k)[row]
    seen=set()
    def cost(f):return (f[1]-f[0])*2+(len(f[-1])>0)
    for i,j,need,heard in sorted(faults,key=cost,reverse=True):
        if need in {'儿','呀','吗','哦','的','得','地','个','会','么','还'}:continue
        if not need and heard in {'是','的','儿','么','在','啊','吧'}:continue
        if not (left<=i and j<=right):continue
        tries=0
        if j-i<=4:pool=options(k,i,j)
        else:pool=[]
        if j>i+1:pool=pool+list(chain.from_iterable(options(k,v,v+1)[:2] for v in range(i,j)))
        for score,a,b,s,x,z in pool:
            if a<left or b>right:continue
            overlap=[q for q in cuts if a<q[1] and b>q[0]]
            if any(q[0]<a and not all(e.bank[k]['correct'][q[0]:a]) or q[1]>b and not all(e.bank[k]['correct'][b:q[1]]) for q in overlap):continue
            use=[q for q in cuts if q not in overlap]
            for mode in [0,2,1]:
                ta,tb=max(e.edge(k,a,mode),lo),min(e.edge(k,b,mode),hi)
                sa,sb=e.edge(s,x,mode),e.edge(s,z,mode)
                if tb-ta<.083*(b-a) or sb-sa<.086*(z-x):continue
                if not .64<(sb-sa)/(tb-ta)<1.56:continue
                if any(q[5][0]<tb-.012 and q[5][1]>ta+.012 for q in use):continue
                proposal=sorted(use+[[a,b,s,x,z,[ta,tb],[sa,sb]]])
                ident=(a,b,s,x,round(ta*18),round(tb*18),round(sa*18),round(sb*18))
                if ident in seen or proposal==cuts:continue
                seen.add(ident);yield proposal;tries+=1
                if tries>=max_each:break
                break
            if tries>=max_each:break

def try_row(k,rec,idx,edits,faults,max_each):
    rowcuts=e.seg_edits(k,idx,edits)
    def check(test):
        y,offsets,detail,safe=e.render(k,test)
        if len(detail)!=len(safe):return None
        return e.score_row(rec,k,idx,y,offsets,safe)
    base=check(rowcuts)
    if not base or not base['misses']:return rowcuts,0
    off=e.rows(k)[idx][0]
    targets=[t for t in faults if any(max(a+off,t[0])<=min(b+off,t[1]) for a,b,*_ in base['errors'])]
    if not targets:return rowcuts,0
    best=base
    for fault in sorted(targets,key=lambda q:q[0]):
        n=0
        wp=best
        for proposal in variants(k,best['edits'],[fault],idx,max_each):
            result=check(proposal)
            if not result:continue
            n+=1
            if result['cost']+.23<wp['cost']:wp=result
            if wp['misses']==0 or n>2 and wp['misses']<best['misses']:break
        best=wp
        if not best['misses']:break
    return best['edits'],base['cost']-best['cost']

def output(k,edits,src,heard,score,why):
    y,off,detail,safe=e.render(k,edits)
    chosen=[q for q in safe if any(t[:5]==q[:5]for t in detail)]
    if len(chosen)!=len(safe):
        y,off,detail,safe=e.render(k,chosen)
    assert len(safe)==len(detail),k
    secs=round(len(y)/SR,5)
    data=dict(id=k,expected=e.bank[k]['expected'],seconds=secs,rows=d.corrected_rows(k,off,len(y)/SR),
        score=score,edits=detail,heard=heard,source=src['score'],choice=why,remaining=misread(k,heard))
    save(FINAL/(k+'.wav'),y)
    store(FINAL/(k+'.json'),data)
    store(CHOICES/(k+'.json'),dict(cuts=safe,seconds=secs,score=score,choice=why))
    print(k,why,src['score'],score,len(safe),data['remaining'][:8],flush=True)

def choose(k,rec,limit):
    src,raw,locked=source(k)
    original=e.bank[k]
    cuts=e.conform(k,raw)
    score=src['score'];heard=src['heard']
    if locked or not limit or score==1:
        return output(k,cuts,src,heard,score,'listened' if locked else 'checked')
    faults=misread(k,heard)
    trial=[];changes=0
    for idx,(left,right,a,b) in enumerate(e.rows(k)):
        section=[f for f in faults if left<=f[0] and f[1]<=right]
        if section:
            new,gain=try_row(k,rec,idx,cuts,section,limit)
            trial.extend(new);changes+=int(gain>.15)
        else:trial.extend(e.seg_edits(k,idx,cuts))
    if changes:
        changed,after=e.report(k,trial,rec,False)
        if changed['score']>score+.0009:
            return output(k,trial,src,changed['heard'],changed['score'],'reviewed')
    return output(k,cuts,src,heard,score,'checked')

def record(keys):
    spec={}
    @lru_cache(maxsize=None)
    def fingerprint(path):
        return hashlib.sha256(path.read_bytes()).hexdigest()
    def original(k):
        if k.startswith('ch'):
            return d.COURSE/(d.which(k)+'.m4a')
        return BASE/'takes'/(k+'.wav')
    for k in keys:
        item=spec[k]=load(CHOICES/(k+'.json'))
        item['origin']=fingerprint(original(k))
        item['donors']={s:fingerprint(original(s))for s in sorted({c[2]for c in item['cuts']})}
        item['result']=fingerprint(FINAL/(k+'.wav'))
    target=TOOLS/'decisions.json'
    target.write_text('{\n'+',\n'.join(json.dumps(k)+':'+json.dumps(v,separators=(',',':'))for k,v in sorted(spec.items()))+'\n}\n')
    print('保存选取表',len(spec),sum(len(r['cuts'])for r in spec.values()))

def main():
    a=argparse.ArgumentParser()
    a.add_argument('ids',nargs='*');a.add_argument('--force',action='store_true');a.add_argument('--record',action='store_true')
    a.add_argument('--limit',default=8,type=int);a.add_argument('--pick',nargs=2,type=int);a.add_argument('--ready',action='store_true')
    opt=a.parse_args();takes=load(TOOLS/'takes.json')
    keys=opt.ids or [takes.get(f.stem,f.stem)for f in sorted((BASE/'qa').glob('*.json'))if not f.stem.endswith('r')]
    if opt.record:
        assert len(keys)==431 and not opt.ids
        return record(keys)
    if opt.pick:
        group,total=opt.pick;keys=[k for k in keys if sum(map(ord,k))%total==group]
    e.setup()
    score={k:load(DEST/(k+'.json'))['score'] for k in keys}
    if not opt.ids:keys=sorted(keys,key=lambda k:(score[k],k))
    rec=d.model()
    for k in keys:
        if (CHOICES/(k+'.json')).is_file() and not opt.force:continue
        if score[k]<.998 and not (e.EDIT/(k+'.json')).is_file():
            if opt.ready:continue
            raise ValueError('尚未完成剪辑 '+k)
        choose(k,rec,opt.limit)
if __name__=='__main__':main()
