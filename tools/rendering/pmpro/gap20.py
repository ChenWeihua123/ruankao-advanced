import unicodedata,os,collections,re,json
from pathlib import Path
lab=json.loads(Path("audit2.json").read_text())
ch=json.loads(Path("book-index.json").read_text())
def norm(s):return re.sub('[^a-z0-9一-龥]','',unicodedata.normalize('NFKC',s).lower())
def clean(q):return re.sub('的|及其|与|以及|和|准则|以及|典型|主要|常见|模型|示例|基本|内涵|特征|属性|特点|类型|及|体系|定义|过程|特性|管理|应用|实践|方法|活动|概念|含义|知识|介绍','',q)
def main():
 for k,chap in enumerate(lab):
  full=norm(str(ch[k]))
  print(k+1,' '.join(str(i)+w for i,w in chap if (e:=clean(w))and len(e)>1 and e not in full and not re.search('[^一-龥]{1,4}版|息系统项|目管理师|目管|项日|发展需要|问题[一二三]|要点|案[例情背]|解决方案|^某|^在|^项目|^对|^为|^需要|^应|^1|第.*版|理念|^请',w)))
if __name__=='__main__':main()
