import re,unicodedata,json
from pathlib import Path
def sheet(i):
 t=unicodedata.normalize("NFKC",Path(f'../pm/{i}.txt').read_text()).replace("干系入","干系人").replace('项日','项目').replace("待续","持续")
 a=[z.strip()for z in t.splitlines() if z.strip()]
 a=[re.sub('[ ]+','',u.replace("•","·").replace('·',''))for u in a if not re.search('管埋师教|教程.*版|^第.*章|^续表',u)]
 headings=list(dict.fromkeys(re.split(r'[:。；,]',z)[0]for z in a if ((not re.search("[。!?]",z)and 2<=len(z)<17 and not re.search('[,、:]',z))or re.match(r'^[(]?([0-9]{1,2}[)]|[0-9]{1,2}[.]?[^.0-9])',z)or re.match(r'^[^:]{2,14}:',z))and re.search('[一-龥]{2}',z)))
 return [','.join(headings)[:145],''.join(a)]
data=[None]+[sheet(i)for i in range(1,731)]
p=Path("bridge")
for j in range(0,731,26):
 (p/f"idx{j}.json").write_text(json.dumps(data[j:j+26],ensure_ascii=False))
(p/"idx.json").write_text(json.dumps([z[0]if z else""for z in data],ensure_ascii=False))
