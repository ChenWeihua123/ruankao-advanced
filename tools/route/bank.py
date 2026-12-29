"""验证旧课可剪辑的口播短语。只读取有权限的本机素材，按句记录对字时间。"""
from pathlib import Path
from listen import BASE, recognize, read_audio, similar, sherpa_onnx
import os, sys, json, re
from concurrent.futures import ProcessPoolExecutor
import numpy as np

ROOT=Path(__file__).resolve().parents[2]
COURSE=Path(os.environ.get('ROUTE_OLD_AUDIO',ROOT/'classroom'/'voice'))
SOURCES=ROOT/'tools'/'animation'/'final'
STORE=BASE/'bank'
def transcribe(ch):
    src=COURSE/f'{ch}.m4a'
    meta=json.loads((SOURCES/(ch+'.json')).read_text())
    dest=STORE/(ch+'.json')
    if dest.is_file():return ch,0
    x=read_audio(src)
    assert abs(meta['total']/1000-len(x)/16000)<.25,(ch,len(x)/16000,meta['total'])
    rec=sherpa_onnx.OfflineRecognizer.from_sense_voice(
       model=str(BASE/'asr'/'model.int8.onnx'),tokens=str(BASE/'asr'/'tokens.txt'),num_threads=1,language='zh',use_itn=False)
    clips=[]
    for i,step in enumerate(meta['steps']):
        a,b=step['a']*.001,step['b']*.001
        target=''.join(z[2] for z in step['q'])
        q=0;tokens=[]
        while q<len(step['q']):
            start=step['q'][q][0]/1000
            while q+1<len(step['q']) and step['q'][q+1][1]/1000-start<24:q+=1
            stop=step['q'][q][1]/1000;q+=1
            actual,chars,times=recognize(rec,x[round(start*16000):round(stop*16000)])
            tokens.extend((round(start-a+t,3),c) for t,c in zip(times,chars))
        heard=''.join(v[1] for v in tokens)
        score,diff=similar(target,heard)
        clips.append(dict(id=ch+'_'+str(i),at=a,seconds=round(b-a,3),expected=target,tokens=tokens,heard=heard,
           score=score,diff=diff,code=step['c'],kind=step['k']))
    dest.write_text(json.dumps(clips,ensure_ascii=False))
    return ch,len(clips),round(np.mean([c['score'] for c in clips]),3)

if __name__=='__main__':
    STORE.mkdir(exist_ok=True,parents=True)
    nums=sys.argv[1:] or [6,8,5,9,2,10,19,17,1,11,18,12,7,3,22,14,13,15,16,4,24,21,23,20,25,26]
    with ProcessPoolExecutor(2) as pool:
        for r in pool.map(transcribe,['ch'+str(n).zfill(2) for n in nums]):print(*r,flush=True)
