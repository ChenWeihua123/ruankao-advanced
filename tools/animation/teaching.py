from verifyplus import *
extra_keys=["b1.4.3r","b5.1.1ar","b5.1.1br","b5.1.2cr","b5.1.3ar","b5.2.2r","b6.1r","b6.4.4r","b6.4.5r","b10.5.2br","b13.1.1dr","b16.6.3ar","b19.1.1ar","b20.2.3ar","b20.5.2br","b21.1.2cr","b21.2.1ar","b24.1.2r","b24.1.4r","b24.1.8r","b24.2.1ar","b26.1br"]
def process(keys,label):
 print('Batch',label,len(keys),flush=True)
 refs=[k for k in keys if Path('takes/'+k+'.wav').is_file()and Path('takes/'+k+'.dat').is_file()]
 missing=set(keys)-set(refs)
 if missing:print('omit',missing,flush=True)
 for k in refs:
  if not zkey(k).is_file():sr.review(k)
 if any('@'+v not in index() for v in refs):
  build_index();index.cache_clear()
 for k in refs:
  if '@'+k not in index():print('need phonetic check',k);continue
  if badlist('@'+k):
   if not verified(k):compare([k])
   resolve(k)
 report(refs)
 if label.startswith('r'):
  for k in refs:
   old=read('plus-recipe.json')[k[:-1]]
   print(k,round(best(k)[1],3),len(best(k)[0].get('edits',[])),best(k)[2],len(old.get('edits',[])))
  review(refs,label+'z',False)
 else:
  review(refs,label+'x',True)
  review([k for k in refs if best(k)[1]<.995 or len(best(k)[0]['edits'])>4],label+'z',False)
def keys(n):
 f=Path(f'source/j{n}.json')
 return [v['id']for v in read(f)]if f.exists()else[]
def freeze_ic(nums):
 keep=loadif('term-recipe.json');manual=loadif('manual.json')
 for n in nums:
  for k in keys(n):
   if not zkey(k).is_file():continue
   keep[k]=manual.get(k,best(k)[0])
 write('term-recipe.json',keep)
if __name__=='__main__':
 q=sys.argv[1];nums=[int(x)for x in sys.argv[2:]]
 if q=='remix':process(extra_keys[nums[0]:nums[1]],'r'+str(nums[0]))
 if q=='talk':
  process([k for n in nums for k in keys(n)],'u'+str(nums[0]));freeze_ic(nums)
 if q=='freeze':freeze_ic(nums)

