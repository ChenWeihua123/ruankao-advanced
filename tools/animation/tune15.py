from tune14 import *
def cutout(k,t0,t1,clip,word,de=None,keep=None):
 s=deepcopy(manual(k))
 tx=read('meta/'+k+'.json')['transcript']
 s.setdefault('trim',{})[str(clip)]=[None,None,word]
 if de!=None:s['edits']=[e for i,e in enumerate(s.get('edits',[]))if i in de]
 if keep:s['rows']=keep
 return stitch(k,[[t0,t1,'@'+k,max(0,t1-.117),t1-.08,.04,.006]],s)
if __name__=='__main__':
 cutout('b6.2.3',.883,1.831,0,'假设一个项目投入五十万元。',[0])
 k='b10.5.2b';s=deepcopy(manual(k));s['trim']['2'][1]=17.847;mk(k,spec=s)
 insert('b12.1.2',put=[['预防','@12.3.2',14.99,15.765]])
 k='b12.4.2a'
 # Keep the complete plan/do/check/act cycle. Print defect is visible on the cover in class.
 s=manual(k);s['trim']={'0':[1.832,None,'先定一个目标，把偏移率降到百分之一。']};s['rows']=[[0,1],[1,3]];s['edits']=s['edits'][:2];mk(k,spec=s)
 cutout('b12.5.2a',5.479,6.679,0,'打包前，有没有放说明书，有没有贴封条？一项一项打勾，这叫核对单。')
 reviewit('b6.2.3 b10.5.2b b12.1.2 b12.4.2a b12.5.2a','t15x',False)

