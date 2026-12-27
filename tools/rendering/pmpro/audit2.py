from series import *
import unicodedata, collections
bookpages={i:(Path('../pm')/(str(i)+'.txt')).read_text()for i in range(1,731)}
def compact(s):
 s=unicodedata.normalize('NFKC',s);s=re.sub(r'(?<=[\u4e00-\u9fff])\s+(?=[\u4e00-\u9fff])','',s)
 return re.sub('[^一-鿿0-9a-zA-Z]','',s)
def labels(i,page):
 ls=[a.strip()for a in unicodedata.normalize('NFKC',page).splitlines() if a.strip()]
 out=[]
 for j,a in enumerate(ls):
  a=re.sub(r'^[lI]([.、 ]\s*[一-鿿])',r'1\1',a)
  a=re.sub(r'^([0-9]{1,2})\s*[.、 ]?\s*$','',a)if j+1>=len(ls)else a
  if a.isdigit()and int(a)<=20 and j+1<len(ls)and re.match('^[一-鿿]',ls[j+1]):a+=' '+ls[j+1]
  m=re.match(r'^(\(?\s*[0-9]{1,2}\s*[.)、]\s*|\d{1,2}\s+)([一-龥a-zA-Z].+)$',a)
  b=re.match('^[·•●➢◊◦▪˙-]\s*([一-鿿A-Za-z].{1,17})[:]',a)
  if not m and not b:continue
  s=compact(m.group(2)if m else b.group(1))
  if any(w in s for w in ('分钟第','页共','例题','续表'))or not re.search('[一-龥]{2}',s)or not 2<=len(s)<=18:continue
  if m and re.search('[。！？:;]',a):continue
  out.append((i,s))
 return out
labs=sum([labels(i,page)for i,page in bookpages.items()],[])
roots=[]
for n in range(1,25):
 units=chapters[n]
 chapterdata=compact(encode([[a,extras.get(a['code']),intros.get(a['section']),sourceNotes.get('z'+a['code']),workshops.get(a['code'])] for a in units]))
 titles=compact(''.join(x['caption'] if 'caption'in x else x['title']for x in units))
 sets=collections.defaultdict(list)
 for p,name in labs:
  if units[0]['page']-2<=p<units[-1]['page']and name not in chapterdata:
   if any(q[1]==name and p-q[0]<3 for q in sets[n]):continue
   sets[n].append((p,name))
 print(n,titles[:13],len(sets[n]),' '.join(str(p)+s for p,s in sets[n]))
 roots.append(sets[n])
write('audit2.json',roots)
