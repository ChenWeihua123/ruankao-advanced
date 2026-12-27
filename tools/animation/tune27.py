from tune26 import *
def applyclear(k,p,s=None,cut=None):
 v=deepcopy(s or manual(k))
 if cut:v['rows']=cut
 for item in p:
  if isinstance(item[0],str):
   w,src,left,right,*txt=item
   fix=donor(k,w,src,txt[0]if txt else w)
   fix[0]=left;fix[1]=right
  else:fix=item
  if not .08<fix[4]-fix[3]<max(.448,(fix[1]-fix[0])*2.04):print('long',k,fix);continue
  a,b=fix[:2];q=[]
  for h in v['edits']:
   if a<=h[0] and b>=h[1]:continue
   if h[0]>=b or h[1]<=a:q.append(h);continue
   if a<=h[0]+.103 and b>=h[1]-.112:continue
   if h[0]<a and h[1]-a<=.138:h[1]=a;q.append(h)
   elif h[1]>b and b-h[0]<.14:h[0]=b;q.append(h)
  v['edits']=q+[fix]
 v['edits'].sort(key=lambda x:-x[0])
 mk(k,spec=v)
if __name__=='__main__':
 applyclear('i8.3.1',[['合同','@10.3.1',7.98,8.703]])
 applyclear('i8.4.2',[['收集','@i8.3.2',10.519,10.955]])
 applyclear('i8.4.3',[['输出','@b5.1.1a',7.29,7.834],['日','@8.7.1',19.274,19.51],['项目文件','@i8.9.1',20.572,21.527]])
 applyclear('i8.5.1',[['批准','@19.2.2',12.862,13.534],['变更','@16.5.1',16.032,16.422],['请求','z96.6r',16.425,17.101]])
 applyclear('i8.5.3',[['故障','@14.4.2',9.212,9.927],['日','@10.8.3',10.668,10.965],['变更','@16.5.1',13.194,13.584],['请求','z96.6r',13.604,14.061],['组织过程资产','@b6.2.5',18.726,20.104]])
 applyclear('i8.6.2',[['信息','@1.1.1',13.043,13.489]])
 applyclear('i8.7.3',[['建议','@16.3.3',9.675,10.135],['请求','z96.6r',13.034,13.603],['审批','@9.2.2',15.643,16.121],['更新','@17.6.3',18.714,19.123],['项目文件','@i8.9.1',20.64,21.84]])
 applyclear('i8.8.3',[['变更','@16.5.1',5.481,5.828],['请求','z96.6r',5.837,6.263],['日','@10.8.1',19.143,19.364]])
 applyclear('b24.1.6',[['注册','z91.290',.943,1.4]],bestsofar('b24.1.6'))
 applyclear('b24.1.7',[['报告','@14.5.3',14.756,15.142]])
 reviewit('i8.3.1 i8.4.2 i8.4.3 i8.5.1 i8.5.3 i8.6.2 i8.7.3 i8.8.3 b24.1.6 b24.1.7','t27x',False)

