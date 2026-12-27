from cleaner import *
def data(keys):
 for k in keys:
  specs=best(k)
  print(k,*[h+':'+','.join(master(h)[2])for h in (k,k+'r')if zkey(h).exists()],(specs[0]['use']if specs[0]['use']!=k else ''),len(specs[0].get('edits',[])),','.join(specs[2]), flush=True)
if __name__=='__main__':
 keys=[]
 for i in sys.argv[1:]:
  if i.isdigit():keys.extend([q for q in chapter(int(i))if zkey(q).exists() and (best(q)[2]or len(best(q)[0].get('edits',[]))>=3 or zkey(q+'r').exists())])
  else:keys.append(i)
 data(keys)
