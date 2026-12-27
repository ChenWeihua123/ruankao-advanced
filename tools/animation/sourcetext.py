from prep import *
from captions import aligned,boundaries
from pathlib import Path
import sys
def spans():
 lst={}
 for folder in ('qa/core','qa/extra'):
  for f in Path(folder).glob('*.json'):
   a=read(f);tx=a['t']
   if a['score']<.969:continue
   m=aligned(tx,a)
   if len(m)<1:continue
   ts=boundaries(tx,m,0)+[int(a['dur']*1000)]
   if len(ts)!=len(tx)+1:continue
   lst[a['key']]=[a['c'],tx,ts]
 write('source/oldspoken.json',lst)
 return lst
if __name__=='__main__':
 lst=spans()
 for word in sys.argv[1:]:
  options=[]
  for k,(c,line,ts)in lst.items():
   if word not in line:continue
   i=line.index(word);q=len(word)
   options.append([k,c,line[max(0,i-4):i+q+4],ts[i]/1000,ts[i+q]/1000])
  print(word,len(options),options[:4])
