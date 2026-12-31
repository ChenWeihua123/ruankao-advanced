"""Locate and audition words already spoken in the user's own lecture tracks. No text-to-speech model."""
import sys,json,os,re,subprocess as sp
from pathlib import Path
from functools import lru_cache
os.chdir(Path(__file__).resolve().parents[1])
def read(p):return json.loads(Path(p).read_text())
@lru_cache(maxsize=1)
def pool():
 a=[]
 for i in range(1,28):
  b=read(f'../tools/animation/final/ch{i:02}.json')
  for cut in b['steps']:
   text=''.join(t[2] for t in cut['q'])
   if not cut.get('tm') or len(text)!=len(cut['tm']):continue
   times=[(cut['a']+ms)*.001 for ms in cut['tm']]+[cut['b']*.001]
   a.append((f'ch{i:02}',text,times,cut['a']*.001,cut['b']*.001))
 return a
def find(word):
 candidates=[]
 for name,text,times,start,end in pool():
  j=0
  while (k:=text.find(word,j))>=0:
   j=k+len(word)
   st=times[k]
   r=times[j]
   prev=times[k-1] if k else start-.08
   dn=times[j-1]
   before=text[k-1]if k else '。'
   after=text[j]if j<len(text)else '。'
   p='，。？！、：'
   score=.45*(before in p)+.47*(after in p)+min(.45,max(0,st-prev))*.45-(abs((r-st)-.193*len(word))*.18)
   candidates.append((round(score,3),name,round(st,3),round(r,3),text[max(0,k-6):k]+'|'+word+'|'+text[j:j+7],round(prev,3),round(dn,3)))
 return sorted(candidates,key=lambda z:-z[0])
def search(words,limit=3):
 for w in words:
  arr=find(w)
  print(w,len(arr),*arr[:limit],sep=' / ')
if __name__=='__main__':search(sys.argv[1:],int(os.getenv('MAXHITS','3')))
