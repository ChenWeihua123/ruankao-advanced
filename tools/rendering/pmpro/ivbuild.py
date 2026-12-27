from fgscan import *
import difflib
out=Path('weave');out.mkdir(exist_ok=True)
old=out/'target.json'
def save(p,v):p.write_text(json.dumps(v,ensure_ascii=False,separators=(',',':')))
rawpages={p:(Path('../pm')/(str(p)+'.txt')).read_text()for p in range(242,519)}
units=[u for u in book['units'] if u.get('items')]
index={t['code']:t for t in units}
assert len(units)==147
def normalize(v):
 s=unicodedata.normalize('NFKC',v)
 s=re.sub(r'\s+','',s).replace('输人','输入').replace('输岀','输出').replace('输山','输出').replace('千系','干系').replace('F系','干系')
 s=s.replace('制订','制定').replace('收栠','收集').replace('项日','项目').replace('项且','项目').replace('项口','项目').replace('曰志','日志')
 s=s.replace('t5.5.2','15.5.2').replace('ts.6.2','15.6.2').replace('16.s.2','16.5.2')
 s=s.replace('l','1').replace('I','1').replace('．','.').replace('O.','0.')
 return s
def content(f):
 # Keep pages distinct and character-aligned for later verification.
 l=[normalize(x) for x in f.strip().splitlines()if x.strip()and'共752页'not in x.replace(' ','')]
 return '\n'.join(l).replace('1\n.工作绩效信息','1.工作绩效信息')
pg={i:content(s)for i,s in rawpages.items()}
base=0;pages={};body=''
for p,t in pg.items():pages[p]=len(body);body+=t+'\n'
pages[519]=len(body)
def page(k):return max((p for p,base in pages.items()if base<=k),default=242)
def markers():
 ls=[]
 for u in units:
  code=u['code'];n=u['page'];s=pg[n];q=normalize(code)
  title=u['title'];ms=list(re.finditer(r'(?<![\d.])'+q.replace('.',r'\.?')+r'(?=[^\d]|$)',s))
  ok=[m for m in ms if s[m.start()-1:m.start()]in ('','\n')and m.end()+4<len(s)]
  if len(ok)==1:m=ok[0];a=pages[n]+m.start()
  elif len(ms)==1:m=ms[0];a=pages[n]+m.start()
  else:
   best=[k.start()for k in re.finditer('\n'+(title if len(title)<5 else '工具'),s)if k.start()<len(s)-4]
   a=pages[n]+(best[0]if best else 0)
   print('Missing',code,n,len(ms),[z.start()for z in ok],'guess',best,s[:40].replace('\n',''))
  ls.append([code,n,a,s[a-pages[n]:a-pages[n]+16].replace('\n','')])
 return ls
def group():
 starts=markers()
 for i,(code,n,a,tit)in enumerate(starts):
  u=index[code]
  stop=starts[i+1][2]if i+1<len(starts)else pages[u['end']+1]
  if int(code[-1])==3:
   nextCode=code.split('.')[0]+'.'+str(int(code.split('.')[1])+1)
   if page(stop)>u['end']:stop=pages[u['end']+1]
   ms=list(re.finditer(r'\n'+nextCode.replace('.',r'\.')+r'(?:\n|[^\d])',body[a:stop]))
   if ms:stop=a+ms[-1].start()
  yield u,a,stop

def parts():
 for u,a,b in group():
  s=body[a:b]
  lines=s.splitlines();candidates=[]
  for f in re.finditer(r'\n(?:(\d{1,2})\.?\n?)?((?:[A-Za-z一-鿿(][^\n，。:；·]*){1,1})(?=\n|$)',s):
   token=f[2]
   if len(token)<=19:candidates.append((a+f.start()+1,int(f[1] or '0'),token))
  ds={}
  for i,t in enumerate(u['items']):
   name=normalize(t)
   matches={}
   for x,n,l in candidates:
    z=difflib.SequenceMatcher(None,l,name).ratio()
    if n==i+1:z+=.33
    elif n:z-=.25
    if '更新'in name and '更新'in l:z+=.1
    if z>=.61:matches[x]=z
   ds[i]=matches
  best={}
  def solve(j,x):
   if j==len(u['items']):return 0,[]
   if (j,x)in best:return best[j,x]
   opts=[]
   for l,score in ds[j].items():
    if l<=x:continue
    t,sol=solve(j+1,l)
    opts.append((t+score,[(l,score)]+sol))
   t,sol=solve(j+1,x)
   opts.append((t,[(0,0)]+sol))
   best[j,x]=max(opts)
   return best[j,x]
  picks=solve(0,0)[1]
  starts=[i for i,_ in picks]+[b]
  output=[]
  for j,t in enumerate(u['items']):
   st,v=picks[j]
   if not st and len(starts)==2:st=a;v=.9
   if not st:
    print('MISS',u['code'],j+1,t,page(a),page(b-1),s[:27].replace('\n',''))
   en=next(k for k in starts[j+1:]if k)
   ident='P%02d'%(u['process']+1)+'.'+u['code'][-1]+'.'+str(j+1)
   text=body[st:en]if st else ''
   output.append(dict(id=ident,title=t,code=u['code'],sl=j+1,start=st,end=en,p=page(st)if st else None,q=page(en-1),rank=round(v,2),text=text))
  yield output
if __name__=='__main__':
 ss=list(parts());record=sum(ss,[])
 for r in record:
  q=r['q']
  if r['p']<q and r['id']not in {'P05.2.3','P30.1.3','P34.3.2','P45.3.5'} and len(body[pages[q]:r['end']].replace('\n',''))<51:
   r['q']-=1;r['end']=pages[q];r['text']=body[r['start']:r['end']]
 save(out/'raw.json',record)
 print('subsections',len(ss),'entries',len(record),'found',sum(t['p']is not None for t in record))
