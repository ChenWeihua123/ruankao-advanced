from pathlib import Path
import shutil,json
d=Path('deep');out=Path('/workspace/sites/ke-du/dist')
w=json.loads(Path('tmp/pdfs/信息系统项目管理师-六套模拟卷.json').read_text())['where']
original=Path('/workspace/output/pdf/信息系统项目管理师-六套模拟卷.pdf')
assert original.read_bytes()==Path('fulltests/major-full.pdf').read_bytes()
shutil.copyfile(original,out/'print/major-full.pdf')
fn=out/'data/print-major.js'
prefix,s=(d/'plain/print-major.js').read_text().split('=',1)
obj=json.loads(s.strip().rstrip(';'))
obj['major-full']=dict(title='六套模拟卷',pages=208,size=original.stat().st_size,refs=[[w[f'paper{n}'],w[f'end{n}'],w[f'keys{n}'],w[f'a{n}_79']]for n in range(1,7)],items=[[[w[f'q{n}_{i}'],w[f'a{n}_{i}']]for i in range(1,80)]for n in range(1,7)])
fn.write_text(prefix+'='+json.dumps(obj,ensure_ascii=False,separators=(',',':'))+';\n')
print(len(obj),'PDFs registered')
