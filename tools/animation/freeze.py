from cleaner import *
def pack(numbers):
 result=loadif('recipe.json')
 manual=loadif('manual.json')
 for n in numbers:
  for c in chapter(n):
   if n==1 or c=='10.7.2' or not zkey(c).exists() or not Path('takes/'+c+'.wav').exists(): continue
   v=best(c)
   s=manual.get(c,v[0])
   old=result.get(c)
   if s!=old and Path(f'locked/{n}').exists():raise RuntimeError('Final mix is locked for chapter '+str(n))
   if s=='skip' or s.get('rows') or s.get('trim') or len(s.get('edits',[]))>=4 or v[1]<.99:
    print(c,round(v[1],3),','.join(v[2]),'manual' if c in manual else '','skip'if s=='skip' else len(s.get('edits')))
   result[c]=s
 write('recipe.json',result)
if __name__=='__main__':pack(list(map(int,sys.argv[1:])))
