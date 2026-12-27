from dict import *
if __name__=='__main__':
 for t in sys.argv[1:]:
  z=t.split(':');term=z[0]
  if term[0]=='@' or Path('../pmpro/sound/qa/'+term+'.json').is_file():
   a=info(term);print(term,''.join(str(c)+str(t) for c,t in zip(a['tokens'],a['ts'])))
  else:print(term,search(term,int(z[1]) if len(z)>1 else 3))
