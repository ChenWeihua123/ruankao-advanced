import os,sys,re,json
from pathlib import Path
import numpy as np,subprocess as sp
sys.path.insert(0,'/workspace/scratch/asr')
import sherpa_onnx
from pypinyin import lazy_pinyin, Style
from difflib import SequenceMatcher
os.chdir('/workspace/scratch/audio')
rec=sherpa_onnx.OfflineRecognizer.from_sense_voice(model='model.int8.onnx',tokens='tokens.txt',num_threads=2,language='zh',use_itn=False)
allv={a['id']:a for a in json.load(open('captions.json'))}
def get(txt):
 return lazy_pinyin(re.sub(r'[^\u4e00-\u9fffA-Za-z0-9]','',txt),style=Style.NORMAL)
def read(x):
 st=rec.create_stream()
 st.accept_waveform(16000,x)
 rec.decode_stream(st)
 return st.result.text,st.result.timestamps,st.result.tokens
def scanfile(path,nodelay=False):
 p=Path(path);cache=Path('checks')/(p.name+'.json')
 if cache.exists() and cache.stat().st_mtime>p.stat().st_mtime:out=json.load(open(cache))
 else:
  data=np.frombuffer(sp.check_output(['ffmpeg','-loglevel','error','-i',str(p),'-f','f32le','-ac','1','-ar','16000','-']),dtype='float32')
  name=p.stem.split('-')[0];source=allv[name]
  cutoffs=[0]
  if p.parent.name=='tracks' or p.suffix=='.mp4':cutoffs=[s['fromSec']for s in source['scenes']]
  state=[]
  for j,off in enumerate(cutoffs):
   end=cutoffs[j+1] if j+1<len(cutoffs) else len(data)/16000
   x=data[int(off*16000):int(end*16000)]
   text,ts,tokens=read(x)
   target=source['scenes'][j]['caption'] if len(cutoffs)>1 else ''
   a,b=get(target),get(text);diff=SequenceMatcher(None,a,b,autojunk=False)
   state.append(dict(at=off,end=end,text=text,t=ts,tokens=tokens,expected=target,diff=[' '.join(a[i:n])+'→'+' '.join(b[k:l])for op,i,n,k,l in diff.get_opcodes()if op!='equal'],score=round(diff.ratio(),3)))
  out=dict(peak=round(float(np.max(np.abs(data))),3),size=len(data)/16000,segments=state)
  cache.write_text(json.dumps(out,ensure_ascii=False))
 for s in out['segments']:
  if not nodelay or s['score']<1: print(p.name,s['at'],s['score'],s['text'],s['diff'] if s['expected'] else '',flush=True)
if __name__=='__main__':
 for arg in sys.argv[1:]:scanfile(arg,'tracks/'in arg)
