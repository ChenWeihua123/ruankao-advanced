from pathlib import Path
import re,json,collections
research=Path('/workspace/scratch/research')
pm=Path('/workspace/ruankao-advanced/信息系统项目管理师')
out=Path('/workspace/sites/ke-du/dist/data')
books={'pm':[],'arch':[],'sa':[]}
exam=[]
def write(file,key,data):
 (out/file).write_text("const "+key+"="+json.dumps(data,ensure_ascii=False,separators=(',',':'))+";\n")
for k in books:
 src=(pm/'README.md' if k=='pm' else research/(k+'-research.md')).read_text()
 if k=='sa':
  for n,t,se in re.findall(r'^\| 第(\d+)章(.+?) \| (.+?) \|',src,re.M):
   books[k].append(dict(n=int(n),name=t,page=None,sections=se.split('、')))
 else:
  for n,t,p,body in re.findall(r'### 第(\d+)章 (.*?)(?:（第 (\d+) 页）)?\n\n(.+?)(?=\n\n|\Z)',src,re.S):
   se=re.findall(r'^- (?:\*\*)?\d+\.\d+ (.+?)(?:\*\*)?（第 (\d+) 页）',body,re.M)
   if len(se)==0: raise ValueError(n)
   books[k].append(dict(n=int(n),name=t,page=int(p or se[0][1]),sections=[s[0] for s in se if s[0]!='本章练习']))
 assert [int(j['n']) for j in books[k]]==list(range(1,1+dict(pm=24,arch=20,sa=22)[k]))
 print(k,books[k][0],books[k][-1])
 rows=json.loads((research/(k+'.json')).read_text())
 for i,r in enumerate(rows):
  assert r.get("url","").startswith(('https://','http://'))
  assert r['subject'] in ('案例分析','论文','综合知识')
  if 'options' in r:assert 0<=r["correct"]<len(r['options'])
  r.update(id=k+'y'+str(i),track=k)
  exam.append(r)
print('records/sources',len(exam),len(set(x['url'] for x in exam)),collections.Counter(r['subject'] for r in exam))
write('books.js','books',books)
write('exam.js','archive',exam)
