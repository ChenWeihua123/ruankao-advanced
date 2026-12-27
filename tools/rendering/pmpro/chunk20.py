from gap20 import *
def recurring(i,full,t):
 stop='的与和以是对在为及到从一个为将有或其并了由中应等对可以多不同这些主要本要包括需要可能必须于通过负责涉及各每还执行实现对于上时通常利用组成因此某基于确定'
 sa=['项目经理','项目团队','项目管理','项目集','项目组合','项目','管理','其他','以及','人员','风险','方法','阶段','系统','过程','数据','信息','活动','成本','价值','技术','质量','关系','企业','进行','满足','建立','相关','主要','组织','计划','按照','提供','工作','目标','治理','方式','不同','项目管理师','业务','计算','交付','影响','团队','可以','信息系统','实际','情况','关键','软件','分析','战略','产生','结果','标准','根据','基础','服务','发展','支持','使用','明确','可能','或新增','项目集管理','需求','相关方','实施','开发','设计','开展','情况','确保','完成','产品','其他','方','应用','识别','能力']
 words=sum([re.findall('[一-龥]{3,}',re.sub('(?<=[一-龥])\s+(?=[一-龥])','',t))],[])
 ct=collections.Counter({}); L=collections.defaultdict(set);R=collections.defaultdict(set)
 for w in words:
  for j in range(len(w)-2):
   if w[j]in stop:continue
   for n in range(3,min(11,len(w)-j+1)):
    s=w[j:j+n]
    if s[-1]in stop or s in full or s in sa or any(x in s for x in '的或和将是与有了') or any((s.startswith(x)and s[len(x):]in sa)or(s.endswith(x)and s[:-len(x)]in sa)for x in sa):continue
    ct[s]+=1;L[s].add(w[j-1]if j else ' ');R[s].add(w[j+n]if j+n<len(w)else' ')
 seen=[]
 for a,n in ct.most_common(2500):
  if n<2:break
  if len(L[a])>1 and len(R[a])>1 and not any(a in x for x,m in seen):seen.append((a,n))
 return [(a,n)for a,n in seen if not any(a in x and x!=a for x,m in seen if m>=n*.75)]
if __name__=='__main__':
 for i,c in enumerate(ch[:24]):
  full=norm(str(c))
  t=unicodedata.normalize('NFKC',''.join(Path('../pm/'+str(p)+'.txt').read_text() for p in range(c[0]['page'],c[-1]['page'])))
  rs=recurring(i,full,t)
  print(i+1,' '.join(a+str(n)for a,n in rs[:41]))
