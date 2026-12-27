from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import json,subprocess as sp,urllib.parse as u,fitz,re
L=json.load(open('links.json'));out=Path('sets');out.mkdir(exist_ok=True)
def check(k):
 r=L[k];p=out/(str(k)+'.pdf')
 path=u.quote(r['path'])
 url="https://raw.githubusercontent.com/"+r['repo']+"/HEAD/"+path
 if not p.exists():sp.run(["curl","-sfSL","--retry","1","--max-time","60",url,"-o",str(p)])
 if not p.exists():print('absent',k);return
 if sp.check_output(['git','hash-object',str(p)]).decode().strip()!=r['sha']:print('mismatch',k);return
 d=fitz.open(p);r['pages']=len(d);r['url']='https://github.com/'+r['repo']+'/blob/HEAD/'+path
 a='\n'.join(x.get_text() for x in d);(out/(str(k)+'.txt')).write_text(a)
 print(k,len(d),len(a),re.sub(r'\s+','',a)[:35],flush=True)
 for j in range(min(len(d),3)):
  page=d[j];s=490/page.rect.width;page.get_pixmap(matrix=fitz.Matrix(s,s)).save(out/(str(k)+'-'+str(j)+'.png'))
with ThreadPoolExecutor(max_workers=4) as e:list(e.map(check,range(len(L))))
Path('sets/index.json').write_text(json.dumps(L,ensure_ascii=False))
