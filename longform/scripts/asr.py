"""Local, offline check of the short new Mandarin takes only."""
import json,re,sys,subprocess as sp,numpy as np
from pathlib import Path
from difflib import SequenceMatcher
sys.path.insert(0,'work/asrpkgs')
from pypinyin import lazy_pinyin,Style
import sherpa_onnx
hw=lambda s:lazy_pinyin(re.sub('[^一-鿿A-Za-z0-9]','',s),style=Style.NORMAL)
rec=sherpa_onnx.OfflineRecognizer.from_sense_voice(model='work/asr/model.int8.onnx',tokens='work/asr/tokens.txt',num_threads=1,language='zh',use_itn=False)
dest=Path('work/asr/report')
dest.mkdir(parents=True,exist_ok=True)
plan=json.loads(Path('content/voice-plan.json').read_text())
for path in ['content/voice-corrections.json','content/hook.json']:
 if Path(path).exists():plan.update(json.loads(Path(path).read_text()))
for id in sys.argv[1:] or plan:
 out=dest/(id+'.json')
 fn=Path('work/audio' if id.endswith('-edit') else 'work/takes',id+'.wav')
 if not fn.exists() or (out.exists() and out.stat().st_mtime>fn.stat().st_mtime):continue
 raw=sp.check_output(['ffmpeg','-nostdin','-v','error','-threads','1','-i',str(fn),'-vn','-ac','1','-ar','16000','-f','f32le','pipe:1'])
 buf=np.frombuffer(raw,dtype=np.float32)
 s=rec.create_stream()
 s.accept_waveform(16000,buf);rec.decode_stream(s);res=s.result
 target=''.join(r['text'] for r in plan[id.removesuffix('-edit').removesuffix('r')]['transcript'])
 a,b=hw(target),hw(res.text)
 compare=SequenceMatcher(None,a,b,autojunk=False)
 changes=[' '.join(a[i:j])+' -> '+' '.join(b[u:v])for kind,i,j,u,v in compare.get_opcodes()if kind!='equal']
 obj=dict(id=id,text=res.text,target=target,ts=[round(k,2)for k in res.timestamps],tokens=res.tokens,diff=changes,score=round(compare.ratio(),3),peak=float(np.max(abs(buf))))
 out.write_text(json.dumps(obj,ensure_ascii=False))
 print(id,len(buf)/16000,round(compare.ratio(),3),changes,flush=True)
