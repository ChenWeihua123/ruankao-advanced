from pathlib import Path
import re,json,collections,unicodedata,sys,math
folder=Path('deep')
m=json.loads((folder/'plain/major.js').read_text().split('=',1)[1].strip().rstrip(';'))
cu=json.loads((folder/'links.json').read_text())
def norm(s):return re.sub('[^a-zA-Z0-9一-鿿]','',unicodedata.normalize('NFKC',s)).lower()
raw={i:unicodedata.normalize('NFKC',(Path('../pm')/(str(i)+'.txt')).read_text())for i in range(1,731)}
pages={i:re.sub(r'(?<=[一-鿿])[\s]+(?=[一-鿿])','',s)for i,s in raw.items()}
chapters={u[1]:u for u in cu}
chapterGuide={}
for u in m['units']:
 if u['chapter']<=24:
  for p in range(u.get("leadPage",u["page"]),u["end"]+1):
   chapterGuide.setdefault(p,u['chapter'])
def labels():
 ls=collections.defaultdict(list)
 for arr in json.load(open('audit2.json')):
  for p,n in arr:
   c=chapterGuide.get(p)
   if c and (p,n)not in ls[c]:ls[c].append((p,n))
 return ls
def main():
 rec=labels();ac=collections.defaultdict(lambda:collections.defaultdict(list));byC=collections.defaultdict(list);marks=collections.defaultdict(list)
 common={}
 for p,l in raw.items():
  n=chapterGuide[p]
  w=re.sub('(?<=[a-zA-Z])[ \t]+(?=[a-zA-Z])','',l)
  for x in re.findall(r'(?<![A-Za-z])(?:[A-Z][a-z]?){2,9}(?=[^a-zA-Z]|$)',w):
   if x in ['II','III','IV','IX','CI','GB','SJ','XX','CC','BT','XI','ABC','JI','VH','IIA','VV','AA','PI','UII','AAA','GBT','III','III','XX','XXI','IIIII','ABCD','AB','CD','IPD','GBT','IIE','III','GBI','CPM','IT','ICT','BI','III','XII','VI','CD','ABCDE','IE','IS','CN','MM','ID','YI','BI','IJ','II','VV','AD','TC','GBZ','SI','ITC','IEE','TIT','TT','IV','GI','USA','UN','ISO','GB','GIS','ITU','BBS','CMMI','ID','ITIL','APP','ABCD','AJ']:continue
   ac[n][x].append(p)
  for txt in re.findall(r'(?:[。；\n;:]\s*|^|\(\s*\d+\s*\)\s*|[•·]\s*)([一-鿿A-Za-z]{3,14})[：:]',l):
   if len(txt)>=3 and txt not in [v for t,v in marks[n]]:marks[n].append((p,txt))
 out=[]
 full=norm(str(cu))
 for n in range(1,25):
  z=[u for u in cu if u[0]==n]
  group=norm(str(z));chap=norm(str([q[-2]for q in z]))
  names=[]
  for p,n1 in rec[n]+marks[n]:
   s=norm(n1)
   if s in group or (p,n1)in names or re.search('以下|第|答案|选择题|判断题|下列|问答|案例|习题|儿|现有设计|错误|关于|哪些|是指|需要|例题|参考|续表|描述|教材|关千|分钟|问[题答]|其他|进度管理师|[XHlI十J工]{2}|什么|思考题|正确|某|说法|简答|^请|^对|^在|^为|^这|^从|^如|^其|^有|^根|见图|给出|分第|试题|涉及|方面|原因|可分为|事项|步骤|常见的|如图|如下|[1-9][、.．]|式中|规定|发现|典型|为例|的有|所示|进行|主要包括|有以下|[0-9][0-9]|^项目管理师',n1):continue
   t=re.sub('方面|及其|与|以及|和|准则|以及|典型|主要|常见|模型|示例|基本|内涵|特征|属性|特点|类型|及|体系|定义|过程|特性|管理|应用|实践|方法|活动|概念|含义|知识|介绍|分析|的|信息|基础|系统|模式|概述|项目|组织|内容|工作|水平|标准|划分|目标|组成|核心|设计|建设|分类|部分|作用|关系|相关|研究|\\d','',s)
   if len(t)<2 or t in group:continue
   if any(len(v)>=2 for v in re.split(r'的|和|与|及|[或并]|包括|分为',n1) if norm(v) in group)and '的'in n1 and any(x in n1 for x in ['包括','一般','及其','通常','下的','主要']):continue
   names.append((p,n1))
  missing={k:v for k,v in ac[n].items() if norm(k)not in group and re.search('[ABCDFGHJKMNOPQRSTUVWXZ]',k) and len(k)>=2}
  out.append({'n':n,'labels':sorted(names),'acr':missing,'basic':[[v,ps[0]] for v,ps in ac[n].items() if len(ps)>1 and norm(v)not in chap]})
  print(n,len(names),len(missing))
 (folder/'audit.json').write_text(json.dumps(out,ensure_ascii=False))
if __name__=='__main__':main()
