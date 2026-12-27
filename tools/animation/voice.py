import sys,json,os,subprocess as sp,wave,math,re
from pathlib import Path
from difflib import SequenceMatcher
import numpy as np
sys.path[:0]=['/workspace/scratch/asr','/workspace/scratch/asr-core']
from pypinyin import lazy_pinyin,Style
import sherpa_onnx as o
rec=o.OfflineRecognizer.from_sense_voice(model='../audio/model.int8.onnx',tokens='../audio/tokens.txt',num_threads=2,language='zh',use_itn=False)
def norm(s):return lazy_pinyin(re.sub('[^一-鿿A-Za-z0-9]','',s),style=Style.NORMAL)
def ratio(a,b):
 q=SequenceMatcher(None,a,b,autojunk=False)
 return round(q.ratio(),4),[' '.join(a[i:k])+'→'+' '.join(b[j:l])for typ,i,k,j,l in q.get_opcodes()if typ!='equal']
def recognize(x):
 stream=rec.create_stream()
 stream.accept_waveform(16000,x)
 rec.decode_stream(stream)
 r=stream.result
 return r.text,r.timestamps,r.tokens
def data(src):
 return np.frombuffer(sp.check_output(['ffmpeg','-loglevel','error','-threads','1','-i',str(src),'-vn','-ac','1','-ar','16000','-f','f32le','pipe:1']),dtype='float32')
def review(k):
 p=json.loads(Path('meta',k+'.json').read_text());rows=p['transcript']
 src=Path('takes')/(k+'.wav');out=Path('qa')/(k+'.json');assert src.with_suffix('.dat').exists()
 target=''.join(r['text']for r in rows);x=data(src)
 n=len(x)/16000;peak=float(np.max(abs(x)));rms=float(np.mean(x*x)**.5);segments=[];ts=[];toks=[];text=''
 intervals=[0,n]
 if n>=29:intervals=[0,rows[len(rows)//2]['start']-.06,n]
 for lb,ub in zip(intervals,intervals[1:]):
  t,w,tk=recognize(x[int(lb*16000):int(ub*16000)])
  text+=t;ts.extend([round(lb+a,2)for a in w]);toks.extend(tk)
 score,diff=ratio(norm(target),norm(text))
 for i,r in enumerate(rows):
  start=0 if i==0 else r['start']-.06
  end=rows[i+1]['start']-.06 if i+1<len(rows)else n
  seg=x[int(start*16000):int(end*16000)]
  peak2=np.max(abs(seg));on=np.where(np.abs(seg)>max(.001,peak2*.009))[0]
  s=''.join(t for t,y in zip(toks,ts)if start<=y<end)
  segments.append(dict(start=start,end=end,first=round(start+(int(on[0])/16000 if len(on)else 0),3),last=round(start+(int(on[-1])/16000 if len(on)else 0),3),caption=r['text'],text=s,score=ratio(norm(r['text']),norm(s))[0]))
 v=dict(key=k,duration=n,peak=round(peak,5),rms=round(rms,5),score=score,diff=diff,target=target,text=text,ts=ts,tokens=toks,rows=segments)
 out.write_text(json.dumps(v,ensure_ascii=False));print(k,score,','.join(diff),flush=True)
if __name__=='__main__':
 keys=sys.argv[1:] or [f.stem for f in Path('takes').glob('*.wav')if not Path('qa',f.stem+'.json').exists()]
 for k in keys:review(k)
