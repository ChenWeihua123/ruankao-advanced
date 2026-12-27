import json,shutil,hashlib
from pathlib import Path
from collections import Counter
work=Path("solutions/work")
src=Path('solutions')
site=Path('/workspace/sites/ke-du/dist')
out=site/'solutions'
out.mkdir(exist_ok=True)
lessons=[];stats=Counter();checks=[];read=lambda f:json.loads(f.read_text())
for n in range(1,26):
 m=read(work/f'{n}.json');s=read(work/f'{n}.qa.json')
 assert m['n']==s['n']==n
 checks.append(s)
 for path,key in [(src/f'film{n}.mp4','original'),(src/'web'/f'film{n}.mp4','hash'),(src/f'film{n}.srt','srt'),(work/f'{n}.json','timeline'),(work/f'{n}.wav','wav')]:
  assert hashlib.sha256(path.read_bytes()).hexdigest()==s[key],(key,n)
  if key in('srt','hash'):shutil.copyfile(path,out/path.name)
 lessons.append({k:m[k] for k in ('n','title','seconds','questions','subs')})
 for k in ('size','seconds','words','subs','parts','voiced'):stats[k]+=s[k]
print(stats)
assert len(list(out.glob('film*')))==50
(site/'data'/'solutions.js').write_text('const pmSolutions='+json.dumps(lessons,ensure_ascii=False,separators=(',',':'))+';\n')
(src/'qa.json').write_text(json.dumps(checks,ensure_ascii=False,indent=2))
print('min audio corr',min(q['match']for q in checks))
