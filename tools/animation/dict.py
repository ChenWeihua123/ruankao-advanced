from words import *
st=read('source/corpus.json')
def search(term,num=7):
 z=[]
 for name,x,t in st:
  if term not in x:continue
  j=x.index(term);s=t[max(0,j)]if j<len(t)else -1;e=t[j+len(term)]if j+len(term)<len(t)else t[-1]+.3
  z.append((name,s,e,x[max(0,j-3):j+len(term)+4]))
 return z[:num]
if __name__=='__main__':
 for term in sys.argv[1:]:print(term,search(term,4))
