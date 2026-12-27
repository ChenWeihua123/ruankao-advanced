from words import *
def search(term,k=7):
 q=[]
 for name,t,ts in read('source/corpus.json'):
  if term in t:
   j=t.index(term); q.append((name,ts[j],ts[j+len(term)]if j+len(term)<len(ts)else ts[-1]+.26,t[max(0,j-2):j+len(term)+2]))
 return q[:k]
if __name__=='__main__':
 for term in sys.argv[1:]:
  print(term,search(term,4))
