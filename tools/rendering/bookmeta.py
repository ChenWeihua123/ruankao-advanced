import re,json
from pathlib import Path as P
src=P('dist/data/books.js')
books=json.loads(src.read_text().split('=',1)[1].strip(' ;\n'))
toc=json.load(open('/workspace/scratch/sa-toc.json'))
pm=P('/workspace/ruankao-advanced/信息系统项目管理师/README.md').read_text()
arch=[[3,14,18],[24,25,28,47,56,75,87,91,101],[105,114,119,123,128,133,136,139],[145,148,149,150,153,156,160,170],[175,185,192,205,208,210,213],[218,224,234,243,246],[248,254,259,265,267],[271,277,289],[305,312,316,318,322,326],[330,331,336,347,351,354,362],[369,374,380,384,390,394],[405,408,417,438],[451,453,458,464,473,475,476],[482,484,492,500],[512,513,516,521,525,526,527,528,534,536],[541,550,583,590],[599,599,612,617,626],[633,638,644,648,653,661,664,671],[676,678,680,686,690,692],[702,704,708,711]]
for k,sections in books.items():
 for b in sections:
  n=b['n']
  if k=='arch':
   p=arch[n-1];b['page']=p[0]
  if k=='pm':
   allp=re.findall(r'(?m)^- \*\*'+str(n)+r'\.(\d+)\s+(.+?)\*\*（第 (\d+) 页）',pm)
   p=[int(page) for i,s,page in allp if '本章练习' not in s]
  if k=='sa':
   z=[(s,x-17) for h,s,x in toc if h==3 and re.match('^'+str(n)+r'\.\d',s)]
   p=[x for s,x in z];b['page']=[x-17 for h,s,x in toc if h==2][n-1]
  if len(p)!=len(b['sections']):print('mismatch',k,n,p,b['sections'],z if k=='sa' else allp if k=='pm' else '')
  b['pages']=p
print('chapters',sum(len(v)for v in books.values()),'sections',sum(len(b['pages'])for k in books for b in books[k]))
src.write_text('const books='+json.dumps(books,ensure_ascii=False,separators=(',',':'))+';\n')
