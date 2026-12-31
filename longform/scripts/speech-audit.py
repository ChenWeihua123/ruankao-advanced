"""Optional listening aid. Compare each AAC speech clip to its exact edit and subtitle text.

The recognizer is local. Disagreements are prompts for listening, never automatic transcript edits.
Needs sherpa-onnx, pypinyin, numpy and the local SenseVoice int8 model and vocabulary.
"""
from pathlib import Path
import hashlib,sys,json,os,time,subprocess as sp,re
from difflib import SequenceMatcher
os.chdir(Path(__file__).resolve().parents[1])
sys.path.insert(0,'work/asrpkgs')
import numpy as np
from pypinyin import lazy_pinyin
import sherpa_onnx

R=16000
dest=Path('work/asr/mixed')
dest.mkdir(parents=True,exist_ok=True)
def read(path):return json.loads(Path(path).read_text())
def digest(path):
    with path.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def text_only(s):return re.sub(r'[^一-鿿A-Za-z0-9]+','',s)
def samples(adr):
    args=['ffmpeg','-v','error','-threads','1','-filter_threads','1','-nostdin','-i',str(adr),
          '-map','0:a:0','-ar',str(R),'-ac','1','-f','s16le','pipe:1']
    return np.frombuffer(sp.check_output(args),dtype=np.int16)
def report(id,engine,reuse=False):
    adr=Path('public/mix')/(id+'.m4a')
    name=Path('work/plans')/(id+'.json')
    if not adr.exists():return
    out=dest/(id+'.json')
    signs=[digest(name),digest(adr)]
    if out.exists() and read(out)['sha256']==signs:
        print(id,'already compared',flush=True)
        return
    data=read(name)
    tic=time.monotonic()
    pcm=samples(adr)
    rows=[];prior=None;cached=0
    # A new diagram may shift the review. Reuse speech only when every decoded
    # sample, the target text, the cut type and the timestamps agree.
    if reuse:
        original=Path('work/asr/prior',adr.name)
        previous=Path('work/asr/before',out.name)
        if previous.is_file() and original.is_file():
            old=read(previous)
            if old['sha256'][1]==digest(original) and len(old['rows'])==sum(c['k']!='field' for c in data['cuts']):
                prior=samples(original)
    delta=0;skip=0
    for index,cut in enumerate(data['cuts']):
        offset=(cut['fromFrame']+cut['lead'])/data['fps']-cut.get('offset',0)/1000
        start=max(cut['fromFrame']/data['fps'],offset+cut['q'][0][0]/1000-.19)
        end=min(cut['end']/data['fps'],offset+cut['q'][-1][1]/1000+.23)
        lo=round(start*R);hi=round(end*R)
        if cut['k']=='field':
            peak=np.abs(pcm[lo:hi].astype(np.float32)).max()/32768
            assert .01<peak<.95
            rows.append(dict(idx=index,c=cut['c'],k='field',t=round(start,3),end=round(end,3),
                instrumental=True,peak=round(float(peak),4),target=text_only(''.join(t[2] for t in cut['q'])),
                heard='',score=None,diff=[],ts=[],tokens=[]))
            assert (cut['end']-cut['fromFrame'])%data['fps']==0
            delta+=(cut['end']-cut['fromFrame'])//data['fps']
            skip+=1
            continue
        if prior is not None and np.array_equal(pcm[lo:hi],prior[lo-delta*R:hi-delta*R]):
            result=old['rows'][index-skip].copy()
            assert result['idx']==index-skip and result['k']==cut['k']and result['c']==cut['c']
            assert abs(result['t']+delta-start)<.0006 and abs(result['end']+delta-end)<.0006
            result.update(idx=index,t=round(start,3),end=round(end,3),ts=[round(v+delta,3) for v in result['ts']])
            assert result['target']==text_only(''.join(line[2] for line in cut['q']))
            rows.append(result);cached+=1
            continue
        v=pcm[lo:hi].astype(np.float32)*(1/32768)
        # Zero context protects the first and last phonemes of short answers.
        stream=engine.create_stream()
        stream.accept_waveform(R,np.pad(v,(2560,4160)))
        engine.decode_stream(stream)
        rec=stream.result
        expected=text_only(''.join(line[2] for line in cut['q']))
        heard=text_only(rec.text)
        a,b=lazy_pinyin(expected),lazy_pinyin(heard)
        cmp=SequenceMatcher(None,a,b,autojunk=False)
        differences=[]
        for op,i,j,k,m in cmp.get_opcodes():
            if op=='equal':continue
            differences.append([i,j,k,m,expected[i:j],heard[k:m],' '.join(a[i:j]),' '.join(b[k:m])])
        times=[round(t+start-.16,3)for t in rec.timestamps]
        row=dict(idx=index,c=cut['c'],k=cut['k'],t=round(start,3),end=round(end,3),target=expected,
                 heard=heard,score=round(cmp.ratio(),4),diff=differences,ts=times,tokens=rec.tokens)
        rows.append(row)
        if (index+1)%30==0:print(id,index+1,'/',len(data['cuts']), round(time.monotonic()-tic,1),'s',flush=True)
    assert signs==[digest(name),digest(adr)]
    tmp=out.with_suffix('.part')
    assert len(rows)==len(data['cuts'])
    tmp.write_text(json.dumps(dict(sha256=signs,rows=rows,cached=cached),ensure_ascii=False,separators=(',',':')))
    tmp.replace(out)
    rows=[r for r in rows if not r.get('instrumental')]
    print(id,'compared',len(rows),'same PCM',cached,'instrumental',skip,'mean',round(np.mean([r['score'] for r in rows]),4),
          'below .9',sum(r['score']<.90 for r in rows),'empty',sum(not r['heard']for r in rows),
          'in',round(time.monotonic()-tic,1),'s',flush=True)
if __name__=='__main__':
    rec=sherpa_onnx.OfflineRecognizer.from_sense_voice(model='work/asr/model.int8.onnx',tokens='work/asr/tokens.txt',
            num_threads=1,language='zh',use_itn=False)
    ids=[k for k in sys.argv[1:]if k!='--reuse-matching'] or ['Promo','Ch10','Ch11','Ch15','Ch21','Ch07']+[
        p['id']for p in read('work/plans/catalog.json') if p['n']not in (7,10,11,15,21)]
    for id in ids:report(id,rec,'--reuse-matching'in sys.argv)
