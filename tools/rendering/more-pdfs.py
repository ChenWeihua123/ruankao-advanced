from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import json,subprocess as sp,urllib.parse as u,fitz,re,os
os.chdir('/workspace/scratch')
L=json.load(open('more-pdfs.json'));out=Path('more');out.mkdir(exist_ok=True)
def check(row):
 k=row['idx'];p=out/(str(k)+'.pdf')
 path=u.quote(row['path'])
 url="https://raw.githubusercontent.com/"+row['repo']+"/"+row['rev']+"/"+path
 if not p.exists():sp.run(["curl","-sfSL","--retry","1","--max-time","50",url,"-o",str(p)])
 if not p.exists():print('absent',k,flush=True);return
 if sp.check_output(['git','hash-object',str(p)]).decode().strip()!=row['sha']:print('mismatch',k);return
 d=fitz.open(p);row['pages']=len(d);row['url']='https://github.com/'+row['repo']+'/blob/'+row['rev']+'/'+path
 a='\n'.join(x.get_text() for x in d);(out/(str(k)+'.txt')).write_text(a)
 print(k,len(d),len(a),re.sub(r'\s+','',a)[:52],flush=True)
 for j in range(min(len(d),4)):
  page=d[j];s=460/page.rect.width;page.get_pixmap(matrix=fitz.Matrix(s,s)).save(out/(str(k)+'-'+str(j)+'.png'))
with ThreadPoolExecutor(max_workers=4) as e:list(e.map(check,L))
Path('more/index.json').write_text(json.dumps(L,ensure_ascii=False))
