"""对课内普通话录音作非破坏剪辑。不生成语音。保留用字、时间和原始文件。"""
import os, json, wave, re, math, subprocess, argparse, sys
from pathlib import Path
from collections import defaultdict, Counter
from functools import lru_cache
from difflib import SequenceMatcher
from itertools import chain
import numpy as np
from scipy.signal import resample_poly
from listen import BASE, syllables, similar, recognize, sherpa_onnx
from bank import COURSE,ROOT
from pypinyin import lazy_pinyin, Style

SR=32000
DEST=BASE/'clean'
LOG=BASE/'logs'
TOOLS=Path(__file__).parent
for d in [DEST,LOG]:d.mkdir(exist_ok=True)
def load(f):
    return json.loads(Path(f).read_text())
def store(path,d):
    return Path(path).write_text(json.dumps(d,ensure_ascii=False))
def ordinary(w):
    return re.sub('[^一-鿿]','',w)
def db(v):
    return 10*np.log10(v+1.e-10)
def loud(x):
    frame=SR//100
    z=x[:len(x)//frame*frame].reshape(-1,frame)
    if not len(z):return 0.
    a=np.mean(z*z,1)
    maximum=np.percentile(a,96)
    u=a[a>max(1.e-6,maximum*.013)]
    return float(np.sqrt(np.mean(u))) if len(u) else .0
def fade(w,sec=.008):
    n=min(len(w)//2,round(SR*sec))
    if not n:return w
    ramp=.5-.5*np.cos(np.linspace(0.,np.pi,n))
    w[:n]*=ramp;w[-n:]*=ramp[::-1]
    return w
def norm(x,target=.105):
    x=x-x.mean()
    level=loud(x)
    assert level>.002
    y=x*min(5,target/level)
    high=np.abs(y)>.68
    y[high]=np.sign(y[high])*(.68+.233*np.tanh((np.abs(y[high])-.68)/.233))
    return fade(y)
def save(path,y):
    with wave.open(str(path),'wb') as w:
        w.setparams((1,2,SR,0,'NONE','not compressed'))
        w.writeframes(np.clip(np.round(y*32767),-32767,32767).astype('<i2').tobytes())
def read(path):
    with wave.open(str(path),'rb')as f:
        assert f.getsampwidth()==2
        rate=f.getframerate()
        x=np.frombuffer(f.readframes(f.getnframes()),dtype='<i2').astype('f').reshape(-1,f.getnchannels()).mean(1)/32768
        if rate!=SR:
            g=math.gcd(rate,SR)
            x=resample_poly(x,SR//g,rate//g)
    return x
def which(k):
    return k[:4] if k.startswith('ch') else k
@lru_cache(maxsize=4)
def heritage(ch):
    # On-disk cache allows word selection from many chapters without decoding the full recording every time.
    p=BASE/'bank'/(ch+'.pcm')
    if not p.is_file():
        tmp=p.with_suffix('.'+str(os.getpid())+'.pcm')
        subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',str(COURSE/(ch+'.m4a')),'-ar',str(SR),'-ac','1','-f','s16le',str(tmp)],check=True)
        tmp.replace(p)
    return np.memmap(p,mode='r',dtype='<i2')
def excerpt(ch,a,b):
    return np.array(heritage(ch)[round(a*SR):round(b*SR)],dtype='f')/32768
@lru_cache(maxsize=36)
def audio(k):
    if k.startswith('ch'):
        r=bank[k]
        return excerpt(which(k),r['at'],r['at']+r['seconds'])
    return read(BASE/'takes'/(k+'.wav'))
@lru_cache(maxsize=64)
def envelope(key):
    x=audio(key);n=SR//1000
    y=x[:len(x)//n*n].reshape(-1,n)
    kern=np.ones(11)/11
    return np.convolve(np.mean(y*y,1),kern,'same')+np.convolve(2.2*np.mean(np.diff(y,axis=1)**2,1),kern,'same')
def free_edges(text):
    marks={0}
    j=0
    for x in text:
        if ordinary(x):j+=1
        else:marks.add(j)
    marks.add(j)
    return marks
def basic(r):
    inp=ordinary(r['expected']);out=ordinary(r['heard'])
    g=syllables(inp);h=syllables(out)
    marks=free_edges(r['expected'])
    times=[v[0] for v in r['tokens'] for w in ordinary(v[1])]
    if len(g)!=len(inp) or len(out)!=len(times) or not len(times):return False
    matcher=SequenceMatcher(None,g,h,autojunk=False)
    target=[None]*len(g)
    fixes=[]
    err=[]
    # First align all matching syllables. ASR occasionally confuses homophones or inserts a repeated filler.
    for tag,a,b,c,d in matcher.get_opcodes():
        if tag=='equal':
            target[a:b]=times[c:d]
        elif tag=='replace':
            if b-a==d-c:target[a:b]=times[c:d]
            err.append((a,b,inp[a:b],out[c:d]))
        elif tag=='delete':err.append((a,b,inp[a:b],''))
        else:err.append((a,a,'',out[c:d]))
    anchors=[(-1,max(-.25,times[0]-.2))]+[(i,x)for i,x in enumerate(target)if x is not None]+[(len(g),min(r['seconds'],times[-1]+.285))]
    if len(anchors)<3:return False
    xx,yy=zip(*anchors)
    aligned=np.round(np.interp(np.arange(len(g)+1),xx,yy),4).tolist()
    match=[False]*len(g)
    for i,j,n in matcher.get_matching_blocks():
        match[i:i+n]=[True]*n
    r.update(chars=inp,phone=g,marks=marks,correct=match,ts=aligned,err=err)
    return True
def load_bank():
    info={}
    for path in sorted((BASE/'bank').glob('ch*.json')):
        for clip in load(path):
            if basic(clip):info[clip['id']]=clip
    for path in sorted((BASE/'qa').glob('*.json')):
        clip=load(path)
        if basic(clip):info[clip['id']]=clip
    return info
def construct_index():
    words=defaultdict(list)
    for key,r in bank.items():
        text=r['chars']
        marks=r['marks']
        good=r['correct']
        # 2-6 syllable words generally produce a cleaner join than isolated syllables.
        for j in range(len(text)):
            for n in range(1,min(7,len(text)-j+1)):
                if not good[j+n-1] or n>1 and j+n-1 in marks:break
                words[text[j:j+n]].append((key,j))
    return words
def within(key,i,delta=0):
    d=bank[key]
    return d['ts'][min(len(d['ts'])-1,max(0,i))]+delta
def order(key):
    return (which(key),key)
@lru_cache(maxsize=65000)
def cut(key,j):
    info=bank[key];ts=info['ts'];p=info['marks'];sy=info['phone'];n=len(sy);y=envelope(key)
    if j==0:return round(max(.005,ts[0]-.129),3)
    if j>=n:return round(min((len(y)-2)/1000,ts[-1]+.095),3)
    dt=ts[j]-ts[j-1];t0=round(ts[j]*1000)
    onset=sy[j][0]
    left=.083 if onset in 'zcqxshtfpk' else .069
    if j in p:left=min(.207,max(left,.47*dt))
    if dt<.13:left=.039
    lo=max(3,round(t0-left*1000),round(ts[j-1]*1000+min(111,dt*515)))
    hi=min(len(y)-4,round(t0+min(61,(ts[j+1]-ts[j])*405)))
    if hi<=lo+1:return min(len(y)/1000,max(0,ts[j]))
    ix=np.arange(lo,hi)
    bias=(-.032 if onset in 'zxschtfq' else -.013) if j not in p else -left*.46
    energy=db(y[ix]);v=np.maximum(energy,min(-36,np.quantile(energy,.14)-4))
    score=v+7.4*((ix-t0-bias*1000)/max(33,(hi-lo)*.41))**2
    return float(ix[score.argmin()])/1000
def seq_cost(key,lo,hi,donor,x):
    a,b=bank[key],bank[donor]
    n=hi-lo;end=x+n
    if key==donor or b['phone'][x:end]!=a['phone'][lo:hi]:return None
    if b['score']<.81:return None
    pa,pb=a['marks'],b['marks'];dt=a['ts'][hi]-a['ts'][lo];du=b['ts'][end]-b['ts'][x]
    if not (.095*n<=du<=.57*n and .54*dt<du<1.69*dt+.028):return None
    if n==1 and du>.42:return None
    cost=.92*(1-b['score'])+.51*abs(du-dt)/n+.17*abs(du/dt-1)
    if donor.startswith('ch'):cost+=.085
    if donor.removesuffix('r')==key.removesuffix('r'):cost-=.39
    if (lo in pa)!=(x in pb):cost+=.16
    if (hi in pa)!=(end in pb):cost+=.23
    if lo and x and a['chars'][lo-1]==b['chars'][x-1]:cost-=.25
    if hi<len(a['phone']) and end<len(b['phone']) and a['chars'][hi]==b['chars'][end]:cost-=.25
    if x and not b['correct'][x-1]:cost+=.06
    if end<len(b['correct'])and not b['correct'][end]:cost+=.06
    if n>=2:cost-=.18
    if n>=3:cost-=.076
    if n>4:cost+=.04*(n-4)
    if lo in pa:cost-=.05
    if hi in pa:cost-=.046
    if n==1:cost+=.12
    return cost
@lru_cache(maxsize=10000)
def candidates(key,i,j):
    r=bank[key];opts=[]
    for left in range(max(0,j-5),i+1):
        for right in range(j,min(left+6,len(r['chars']))+1):
            if any(k in r['marks'] for k in range(left+1,right)):continue
            w=r['chars'][left:right]
            if not w:continue
            for donor,x in lexicon.get(w,[]):
                cost=seq_cost(key,left,right,donor,x)
                if cost is None:continue
                cost-=.212*sum(not v for v in r['correct'][left:right])
                opts.append((round(cost,4),left,right,donor,x,x+len(w)))
    return sorted(opts)[:40]
def suggest(key,extra=None):
    r=bank[key];errors=[];options=[];faults=set()
    for a,b,ins,hyp in r['err']:
        if a==b:continue
        if ins in ['儿','的','了','啊','把','着','和','再','是','这','哪','得','地','们','它','会','时','不','次','人','中','一','这儿','个','在','只','与','并','为','能','看','于']:continue
        if (ins,hyp) in [('还','孩'),('嗯','恩')]:continue
        errors.append((a,b,ins,hyp));faults.update(range(a,b))
    if extra:
        for a,b in extra:faults.update(range(a,b))
    for a,b,ins,hyp in errors:
        options.extend(candidates(key,a,b)[:19])
        if b>a+1:
            for j in range(a,b):options.extend(candidates(key,j,j+1)[:9])
    chosen=[];remaining=faults.copy()
    for cost,i,j,source,x,y in sorted(options):
        if cost>.14 or (j-i==1 and cost>.014):continue
        if not remaining.intersection(range(i,j)):continue
        if any(i<o[1] and j>o[0] for o in chosen):continue
        if cut(key,j)-cut(key,i)<.083*(j-i) or cut(source,y)-cut(source,x)<.085*(j-i):continue
        if cut(key,j)-cut(key,i)>.48*(j-i) or cut(source,y)-cut(source,x)>.48*(j-i):continue
        chosen.append((i,j,source,x,y))
        remaining.difference_update(range(i,j))
    chosen.sort()
    return chosen,errors,remaining
def splice(y,a,b,key,i,j,anchor,srcbounds=None):
    lo,hi=srcbounds or (cut(key,i),cut(key,j))
    original=audio(key)[round(SR*lo):round(SR*hi)]
    old=round(SR*a);stop=round(SR*b)
    if len(original)<SR*.06 or stop-old<SR*.06:return False
    ratio=len(original)/(stop-old)
    if ratio<.59 or ratio>1.74:return False
    # Compare vocal levels around both cuts. Do not truncate the donated syllable.
    source=loud(audio(key)[max(0,round((lo-.37)*SR)):round((hi+.33)*SR)])
    donor=original.astype('f')*min(1.58,max(.56,anchor/max(source,.004)))
    size=round(.008*SR)
    weight=.5+.5*np.cos(np.linspace(0.,np.pi,size))
    donor[:size]=weight*y[old:old+size]+(1-weight)*donor[:size]
    donor[-size:]=weight*donor[-size:]+(1-weight)*y[stop-size:stop]
    return np.concatenate([y[:old],donor,y[stop:]]),(len(donor)-(stop-old))/SR
def apply(key,edits):
    y=audio(key).copy();anchor=loud(y)
    offsets=[];detail=[]
    for i,j,name,x,z,*rest in reversed(edits):
        a,b=cut(key,i),cut(key,j)
        if rest and rest[0]:a,b=rest[0]
        src=None if len(rest)<2 else rest[1]
        result=splice(y,a,b,name,x,z,anchor,src)
        if result is False: continue
        y,change=result
        offsets.append((a,b,change))
        detail.append([i,j,name,x,z,bank[key]['chars'][i:j],a,b,round(change,4)])
    return norm(y),sorted(offsets),list(reversed(detail))
def at_sec(offsets,t):
    d=0
    for a,b,c in offsets:
        if t<=a:break
        if t>=b:d+=c
        else:d+=c*(t-a)/(b-a)
    return round(t+d,4)
def reassess(rec,key,y,offsets,edits):
    before=bank[key]
    original=before['expected'];chars=before['chars']
    b=before['rows']
    stops=[at_sec(offsets,t['start'])for t in b]+[len(y)/SR]
    i=0;tokens=[]
    z=resample_poly(y,1,2)
    while i<len(b):
        j=i+1
        while j<len(b)and stops[j+1]-stops[i]<=24:j+=1
        s,t,tm=recognize(rec,z[round(16000*stops[i]):round(16000*stops[j])])
        tokens.extend((round(v+stops[i],3),c) for v,c in zip(tm,t))
        i=j
    text=''.join(z[1] for z in tokens)
    score,diff=similar(original,text)
    r=dict(id=key,score=score,seconds=round(len(y)/SR,4),expected=original,heard=text,diff=diff,tokens=tokens)
    basic(r)
    return r
def corrected_rows(key,offsets,seconds):
    r=bank[key]
    def convert(num):return at_sec(offsets,num)
    rows=[]
    for row in r['rows']:
        rows.append(dict(text=row['text'],start=convert(row['start']),end=convert(row['end']),
            first=convert(row['first']),last=convert(row['last']),timing=list(map(convert,row['timing']))))
    rows[-1]['end']=round(seconds,4)
    return rows
def model():
    return sherpa_onnx.OfflineRecognizer.from_sense_voice(model=str(BASE/'asr'/'model.int8.onnx'),tokens=str(BASE/'asr'/'tokens.txt'),num_threads=1,language='zh',use_itn=False)
def render_one(key,rec=None,strict=False):
    r=bank[key]
    edits,faults,remaining=suggest(key)
    overrides=load(TOOLS/'edits.json')if (TOOLS/'edits.json').is_file()else {}
    if key in overrides:edits=overrides[key]
    y,offsets,detail=apply(key,edits)
    selected=True
    new=r
    if rec and edits:
        new=reassess(rec,key,y,offsets,detail)
        if new['score']+.003<r['score'] and key not in overrides:
            selected=False
            y,offsets,detail=apply(key,[])
    result=dict(id=key,rows=corrected_rows(key,offsets,len(y)/SR),seconds=round(len(y)/SR,4),expected=r['expected'],heard=(new if selected else r)['heard'],
       score=(new if selected else r)['score'],source=r['score'],edits=detail)
    audit=dict(id=key,score=r['score'],new=new['score'],selected=selected,edits=edits,errors=r['err'],remain=new['err'],
              missed=[(i,r['chars'][i])for i in sorted(remaining)],original=r['expected'],heard=r['heard'],result=new['heard'])
    store(LOG/(key+'.json'),audit)
    save(DEST/(key+'.wav'),y)
    store(DEST/(key+'.json'),result)
    print(key,r['score'],new['score'],len(detail),''if selected else 'original',flush=True)
    return audit
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('ids',nargs='*')
    parser.add_argument('--force',action='store_true')
    parser.add_argument('--plan',action='store_true')
    parser.add_argument('--threshold',type=float,default=1.01)
    parser.add_argument('--quick',action='store_true')
    args=parser.parse_args()
    keys=args.ids or [k for k,r in bank.items() if not k.startswith('ch') and r['score']<args.threshold]
    rec=None if args.quick or args.plan else model()
    for key in keys:
        if args.plan:
            e,er,f=suggest(key);print(key,er);print(' '.join(bank[key]['chars'][i:j]+'='+s for i,j,s,x,y in e));print('缺',[(q,bank[key]['chars'][q])for q in sorted(f)])
        elif not (DEST/(key+'.json')).is_file() or args.force:
            render_one(key,rec)
if __name__=='__main__':
    bank=load_bank();lexicon=construct_index()
    main()
