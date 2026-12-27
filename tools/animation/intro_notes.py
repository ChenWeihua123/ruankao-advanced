from storychecks import *
from words import *
def defined(ch:str):
 p=read('source/c'+str(B[ch]['n'])+'.json')
 return next(t for t in p if t['c']==ch)
def talk(f):
 parts=main['u'+f][1];c=series[f]
 return [s for a,b,s in parts]
def details(f):
 a=defined(f)
 print(' '.join([a['sub'],a['name'],'|'.join(a['cue'])]))
 print(' / '.join(talk(f)))
 print(' / '.join([s for a,b,s in main['q'+f][1]]))
def monolist(n):
 rows=read('source/c'+str(n)+'.json')
 for v in rows:
  f=v['c'];print(f, v['sub'], ' / '.join(x.split('~')[-1]for x in v['cue']),v['spoken'][:40],v['trap'][:53])
if __name__=='__main__':
 for k in sys.argv[1:]:
  if '.'in k:details(k)
  else:monolist(int(k))
