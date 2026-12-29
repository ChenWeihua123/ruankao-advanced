"""在本机核对讲解音轨，导出用于切镜和对字的时间数据。原始音轨只读。"""
import sys, os, json, re, wave, subprocess, argparse
from pathlib import Path
from difflib import SequenceMatcher
from itertools import chain
import numpy as np
BASE = Path(__file__).resolve().parents[1] / 'local' / 'route'
sys.path.insert(0, str(BASE/'lib'))
from pypinyin import lazy_pinyin
import sherpa_onnx

def syllables(s):
    return lazy_pinyin(re.sub('[^一-鿿a-zA-Z0-9]','',s.lower()),errors=lambda x:list(x))

def similar(a,b):
    a,b = syllables(a), syllables(b)
    cmp = SequenceMatcher(None,a,b,autojunk=False)
    return round(cmp.ratio(),4),[' '.join(a[i:k])+'→'+' '.join(b[j:l]) for tag,i,k,j,l in cmp.get_opcodes() if tag!='equal']

def split_at_quiet(x, anchor):
    # Search for the quietest interval near a planned sentence boundary.
    a,b = max(0,int((anchor-.76)*16000)),min(len(x),int((anchor+.76)*16000))
    y=x[a:b]
    n = len(y)//160
    if n<10: return anchor
    rms = np.sqrt((y[:n*160].reshape(n,160)**2).mean(axis=1))
    t = (np.arange(n)+.5)/100 + a/16000
    power = np.convolve(np.minimum(rms,.02), np.ones(11)/11,'same')
    score = power*1500 + abs(t-anchor)*.14
    return round(float(t[5+score[5:-5].argmin()]),3)

def read_audio(f):
    raw=subprocess.check_output(['ffmpeg','-v','error','-threads','1','-i',str(f),'-ac','1','-ar','16000','-f','f32le','-'])
    return np.frombuffer(raw,dtype='float32')

def recognize(rec,x):
    stream=rec.create_stream()
    stream.accept_waveform(16000,x)
    rec.decode_stream(stream)
    r=stream.result
    return r.text,r.tokens,r.timestamps

def check(rec,key):
    raw=BASE/'takes'/f'{key}.wav'
    req=json.loads(raw.with_suffix('.json').read_text())
    assert raw.with_suffix('.dat').stat().st_size and raw.stat().st_size
    rows=req['transcript']
    x=read_audio(raw)
    assert len(x) and abs(len(x)/16000-req['seconds'])<.2, key
    total = len(x)/16000
    stops=[0.] + [split_at_quiet(x,(n['start']+p['end'])/2) for p,n in zip(rows,rows[1:])] + [total]
    tokens,story=[],[]
    lo=0
    while lo<len(rows):
        hi=lo+1
        while hi<len(rows) and stops[hi+1]-stops[lo]<24:hi+=1
        a,b=stops[lo],stops[hi]
        s,toks,times=recognize(rec,x[round(a*16000):round(b*16000)])
        story.append(s)
        tokens.extend((round(a+t,3),tok) for t,tok in zip(times,toks))
        lo=hi
    text=''.join(story)
    target=''.join(row['text'] for row in rows)
    score,diff=similar(target,text)
    detail=[]
    for i,row in enumerate(rows):
        start,end=stops[i:i+2]
        part=x[round(start*16000):round(end*16000)]
        peak=float(max(abs(part)))
        hits=np.flatnonzero(abs(part)>max(.001,peak*.013))
        timing=[t for t,w in tokens if start<=t<end and re.search('[一-鿿a-zA-Z0-9]',w)]
        actual=''.join(w for t,w in tokens if start<=t<end)
        row_score,row_diff=similar(row['text'],actual)
        detail.append(dict(text=row['text'],start=start,end=round(end,3),
            first=round(start+hits[0]/16000,3) if len(hits) else start,
            last=round(start+hits[-1]/16000,3) if len(hits) else end,
            peak=round(peak,4),rms=round(float(np.mean(part**2)**.5),5),
            score=row_score,diff=row_diff,heard=actual,timing=timing))
    summary=dict(id=key,seconds=round(total,3),score=score,diff=diff,heard=text,expected=target,rows=detail,tokens=tokens)
    (BASE/'qa'/(key+'.json')).write_text(json.dumps(summary,ensure_ascii=False))
    return summary

def run():
    parser=argparse.ArgumentParser()
    parser.add_argument('ids',nargs='*')
    parser.add_argument('--force',action='store_true')
    parser.add_argument('--report',action='store_true')
    args=parser.parse_args()
    (BASE/'qa').mkdir(exist_ok=True)
    keys=args.ids or sorted(p.stem for p in (BASE/'takes').glob('*.json') if not p.stem.endswith('v'))
    if not args.report:
        rec=sherpa_onnx.OfflineRecognizer.from_sense_voice(
            model=str(BASE/'asr'/'model.int8.onnx'),tokens=str(BASE/'asr'/'tokens.txt'),
            num_threads=1,language='zh',use_itn=False)
    scores=[]
    for key in keys:
        q=BASE/'qa'/(key+'.json')
        if q.is_file() and not args.force:
            r=json.loads(q.read_text())
        elif args.report:continue
        else:r=check(rec,key)
        scores.append(r['score'])
        if args.ids or r['score']<.999 or any(t['peak']<.08 or t['score']<.92 for t in r['rows']):
            print(key,r['score'],' '.join(r['diff']),flush=True)
    print(len(scores),'takes. exact:',scores.count(1.),'avg:',round(np.mean(scores),4) if scores else '-')
if __name__=='__main__':run()
