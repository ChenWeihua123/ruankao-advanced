from fgscan import *
lines=json.loads((base/'lines.json').read_text())
known={(row['p'],row['kind'])for row in json.loads((base/'list.json').read_text())}
for p,rs in lines.items():
 p=int(p)
 for y,x,r,s in rs:
  g=re.search(r'[图表圉圄]'+str(chap[p])+r'[\-––~一._]+[0123456789lIL]',s)
  if g and (p,s[g.start()])not in known and '所示'not in s and '见'not in s and '列出'not in s and not '给出'in s:print(p,s[:60]);break
