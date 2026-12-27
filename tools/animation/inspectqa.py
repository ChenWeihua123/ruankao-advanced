from tune10 import *
def seqtopic(k):
 s=loadif('manual.json').get(k,bestsofar(k));z=qa('@'+k)
 print(k,z['diff'], s.get('edits'))
def context(k,words):
 v='@'+k
 print(k,end=' ')
 for n,w in enumerate(words.split()):
  wr,n=(w.split('/')+[0])[:2];n=int(n)
  if wr not in index()[v][0]:print(wr+'?',end=' ');continue
  i,j=findrange(v,wr,n);print(wr,','.join(str(round(x,2))for x in trans(v)[i:j+1]),end='  ')
 print()
if __name__=='__main__':
 for k,words in json.loads(sys.argv[1]).items():
  if words:context(k,words)
  if len(sys.argv)<3:seqtopic(k)
