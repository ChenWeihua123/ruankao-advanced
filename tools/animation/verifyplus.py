"""Review targeted explanations. Read only the current speech jobs with both WAV and signed sidecar present."""
from cleaner import *
import traceback
def keysfor(nums):
 return [x['id'] for n in nums for x in read(f'source/b{n}.json') if Path('takes',x['id']+'.wav').is_file() and Path('takes',x['id']+'.dat').is_file()]
def report(keys):
 for k in keys:
  if not zkey(k).exists():continue
  spec,sc,df,txt=best(k)
  if sc<.9999 or len(spec['edits'])>=4:print('check',k,round(sc,3),','.join(df),len(spec['edits']),flush=True)
def plus(nums):
 keys=keysfor(nums)
 more=[k for k in keys if not zkey(k).is_file()]
 for k in more:sr.review(k)
 if more or any('@'+key not in index()for key in keys):
  build_index();index.cache_clear()
 for k in keys:
  if not zkey(k).exists():continue
  if '@'+k not in index():
   print('not indexed',k);continue
  if badlist('@'+k):
   if not verified(k):compare([k])
   resolve(k)
 report(keys)
def freeze(nums):
 manual=loadif('manual.json');data=loadif('plus-recipe.json')
 for n in nums:
  for k in keysfor([n]):
   if not zkey(k).is_file():raise Exception('missing QA '+k)
   v=manual.get(k,best(k)[0])
   if Path('locked/'+str(n)).exists()and v!=data.get(k):raise Exception('locked '+k)
   data[k]=v
 write('plus-recipe.json',data)
if __name__=='__main__':
 mode=sys.argv[1];nums=list(map(int,sys.argv[2:]))
 if mode=='run':plus(nums)
 if mode=='freeze':freeze(nums)
 if mode=='report':report(keysfor(nums))
 if mode[:6]=='review':
  keys=keysfor(nums)
  review([k for k in keys if zkey(k).exists()],mode[6:] or ('deep'+str(nums[0])),True)
 if mode.startswith('suspect'):
  keys=keysfor(nums)
  review([k for k in keys if zkey(k).exists() and (best(k)[1]<.995 or len(best(k)[0]['edits'])>3)],mode[7:] or ('sus'+str(nums[0])),False)

