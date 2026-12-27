from pathlib import Path
import json,subprocess as sp
web=Path('/workspace/sites/ke-du/dist')
root=Path('charts')
docs=Path('/workspace/ruankao-advanced/信息系统项目管理师')
def chosen(s):
 return s.replace('制定进度计划','制订进度计划').replace('制定项目管理计划','制订项目管理计划').replace('制订预算','制定预算')
def do(f):
 a=f.read_text()
 out=chosen(a)
 if a!=out:
  print('normalize',f)
  assert len(a)==len(out)
  f.write_text(out)
for file in ('major.js','books.js','process.js','workshop.js','sections.js'):
 do(web/'data'/file)
do(docs/'README.md')
for p in [root/'8.json',root/'11.json',root/'mix/a8.json',root/'mix/a11.json',root/'atlas.js']:do(p)
for p in [Path('linked.json'),Path('indexbook.json')]:
 if p.exists():do(p)
sp.run(['python','fgaudio.py','site'],check=True)
sp.run(['node','fgart.cjs'],check=True)
