from transcribe import *
from collections import Counter
answers=json.load(open('narr.json'));count=Counter();scores=[]
for v,d in allv.items():
 items=json.load(open('checks/'+v+'.mp4.json'))['segments']
 for i,u in enumerate(items):
  key=v+'-s'+str(i);t=answers[key]
  a,b=get(t),get(u['text'])
  diff=SequenceMatcher(None,a,b,autojunk=False);scores.append(diff.ratio())
  if diff.ratio()<1:
   count['imperfect']+=1
   print(key,round(diff.ratio(),2),t,u['text'],[(' '.join(a[i:n])+' → '+' '.join(b[k:l]))for op,i,n,k,l in diff.get_opcodes()if op!='equal'])
print('total',len(scores),'imperfect',count,'mean similarity',sum(scores)/len(scores))
