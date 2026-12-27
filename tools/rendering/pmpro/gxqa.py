import sys,os,json,re
from pathlib import Path
import subprocess as sp,numpy as np
from difflib import SequenceMatcher
root=Path(__file__).resolve().parent;os.chdir(root)
sys.path[:0]=['/workspace/scratch/asr','/workspace/scratch/asr-core']
from pypinyin import lazy_pinyin,Style
import sherpa_onnx as o
rec=o.OfflineRecognizer.from_sense_voice(model='../audio/model.int8.onnx',tokens='../audio/tokens.txt',num_threads=2,language='zh',use_itn=False)
def norm(s):
 return lazy_pinyin(re.sub('[^一-鿿A-Za-z0-9]','',s),style=Style.NORMAL)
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
def review(src,p,x=None):
 target=''.join(r['text']for r in p['rows']);key=p['key']
 if x is None:x=data(src)
 n=len(x)/16000;peak=float(np.max(abs(x)));rms=float(np.mean(x*x)**.5);segments=[];ts=[];toks=[];text=''
 intervals=[0,n]
 if n>=29:intervals=[0,p['rows'][1]['start']-.18,n]
 for lb,ub in zip(intervals,intervals[1:]):
  t,w,tk=recognize(x[int(lb*16000):int(ub*16000)])
  text+=t;ts.extend([round(lb+a,2)for a in w]);toks.extend(tk)
 score,diff=ratio(norm(target),norm(text))
 for i,r in enumerate(p['rows']):
  start=0 if i==0 else r['start']-.15
  end=p['rows'][i+1]['start']-.15 if i+1<len(p['rows']) else n
  seg=x[int(start*16000):int(end*16000)]
  peak2=np.max(abs(seg));on=np.where(np.abs(seg)>max(.001,peak2*.009))[0]
  s=''.join(t for t,y in zip(toks,ts)if start<=y<end)
  segments.append(dict(start=start,end=end,first=round(start+(int(on[0])/16000 if len(on)else 0),3),last=round(start+(int(on[-1])/16000 if len(on)else 0),3),caption=r['text'],text=s,score=ratio(norm(r['text']),norm(s))[0]))
 return dict(key=key,duration=n,peak=round(peak,5),rms=round(rms,5),score=score,diff=diff,target=target,text=text,ts=ts,tokens=toks,rows=segments)
if __name__=='__main__':
 files=[json.loads(s) for s in open('terms/jobs.jsonl')];scores=[]
 for p in files[:26]:
  if p['key']=='z89.26':p={**p,'rows':[dict(r,text=r['text'].replace('读到这样的句子，',''))for r in p['rows']]}
  k=p['key'];src=Path('terms/audio/n'+k.split('.')[1]+'.wav');dest=Path('terms/audio/'+k+'.json')
  if not src.exists():continue
  if len(sys.argv)>1 and not any(k.startswith(s)for s in sys.argv[1:]):continue
  if dest.exists()and dest.stat().st_mtime>src.stat().st_mtime:r=json.load(open(dest))
  else:
   if 'focus'in p:
    p=dict(p,rows=[s for s in p['rows']if s['start']<p['focus']]);r=review(src,p,data(src)[:round(p['focus']*16000)])
   else:r=review(src,p)
   dest.write_text(json.dumps(r,ensure_ascii=False));print(k,r['score'],r['diff']if r['score']<1 else '',round(r['rms'],3),flush=True)
  scores.append(r['score'])
 print('Reviewed',len(scores),'similarity',np.mean(scores)if scores else 0)
