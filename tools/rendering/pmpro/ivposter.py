from animate import *
import shutil,math,hashlib,html,xml.etree.ElementTree as ET
home=Path('weave');folder=home/'posters';old=home/'old/thumbs';off=home/'old/offline'
offline=Path('/workspace/ruankao-advanced/web/series')
site=Path('/workspace/sites/ke-du/dist/series')
for f in [old,off,folder]:f.mkdir(exist_ok=True,parents=True)
def esc(s):return html.escape(s,quote=False)
def cost(f):return 512*((f.stat().st_size+511)//512)
def poster(g):
 f=read(track/(g+'.json'));u=f['units'][0]
 a=bycode[u["code"]];n=a['chapter']
 src=a["title"]
 page='教材第 '+str(a["page"])+' 页'if "page"in a else '大纲第 '+str(n)+' 项'
 if src in ('输入','工具与技术','输出','绩效要点','与其他绩效域的相互作用','执行效果检查'):
  src=a['parent']+' · '+('域间互动' if u['code']=='18.3.2'else src)
 k=a.get('key')or '先标出题中的事实，再写判断、依据与行动'
 if u['code']=='9.8.1':k='未经批准新增「导出电话号码」功能，谁给的授权？'
 title=('第 '+str(n)+' 章　'if n<25 else '大纲补充　')+titles[n]
 code=u['code']+'  '+src
 txt=[]
 art=['<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720" fill="#f7f9ff" font-family="Noto Sans CJK SC, PingFang SC, Microsoft YaHei, sans-serif" font-weight="600" text-anchor="middle">',
   '<title>'+esc(title+' · '+code+' · '+u['name'])+'</title>',
   '<defs><pattern id="d" width="30" height="30" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="#344260"/></pattern></defs>',
   '<path fill="#111a29" d="M0 0h1280v720H0z"/><path fill="url(#d)" d="M0 176h1280v322H0z"/>',
   '<path fill="#638ed9" d="m55 55 20-10 20 10-20 10Z"/><path fill="#a6c8ff" d="m55 47 20-10 20 10-20 10Z"/><path d="m55 39 20-10 20 10-20 10Z"/>',
   '<path fill="none" stroke="#40516e" stroke-width="2" d="M193 34v26M54 89h1172M394 335h492"/>']
 def word(x,y,s,z,m=1150,align='',color='',normal=False):
  w=sum(.38 if c.isspace() and c!='　' else .64 if c.isascii()and not c.isupper() else .82 if c.isascii() else 1.02 for c in s)
  zz=min(z,int(m/w));txt.append((zz,s))
  anchor=' text-anchor="'+align+'"'if align else ''
  fill=' fill="#'+color+'"'if color else ''
  weight=' font-weight="400"'if normal else ''
  art.append(f'<text x="{x}" y="{round(y+zz*.35)}" font-size="{zz}"{anchor}{fill}{weight}>{esc(s)}</text>')
 word(110,47,'知序',26,78,'start')
 word(220,47,title,24,343,'start')
 word(997,47,code,23,426,'end','a6c8ff')
 word(1226,47,page,23,208,'end','b9c6dd',True)
 word(55,145,u['name'],43,1010,'start')
 word(1225,145,'01　/　%02d'%len(f['units']),23,143,'end','b9c6dd')
 col=['a6c8ff','a6c8ff','a6c8ff']
 icons=['M-17 14v-24q9-6 17 0 9-6 17 0v24q-9-6-17 0-9-6-17 0ZM0-10v24',
 'M-6-13H17M-6 0H17M-6 13H17M-17-13h1M-17 0h1M-17 13h1',
 'M-16-13h32v26h-32zM-8-1l6 6 11-11']
 for j,label in enumerate(u["cue"]):
  cap,desc=label.split('~');cx=226+j*414
  art.append(f'<rect x="{cx-171}" y="224" rx="11" width="342" height="222" fill="#1c283c" stroke="#40516e" stroke-width="2"/>')
  art.append(f'<path transform="translate({cx} 272)" d="{icons[j]}" fill="none" stroke="#a6c8ff" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>')
  if u['code']=='26.2'and j==2:
   word(cx,322,cap,31,316)
   for j,t in enumerate(desc.split('，')):word(cx,369+j*36,t,25,318,'','c4d3eb',True)
  else:
   word(cx,337,cap,32,316)
   word(cx,396,desc,26,318,'','c4d3eb',True)
 art.append('<rect x="55" y="512" rx="10" width="1170" height="68" fill="#1c283c" stroke="#40516e"/><path d="M85 538h25m-25 8h17m-17 8h11" stroke-width="3" stroke-linecap="round" stroke="#a6c8ff"/>')
 word(132,546,k,28,1058,'start','c4d9f8')
 art.append('<path d="M0 603h1280v117H0z" fill="#0b1320"/>')
 word(640,652,'按播放键听讲解',34)
 art.append('</svg>')
 path=folder/(g.replace('.','-')+'.svg')
 path.write_text(''.join(art))
 tree=ET.parse(path)
 assert len(list(tree.iter('{http://www.w3.org/2000/svg}text')))==len(txt) and not any(z<17 for z,s in txt),(path,txt)
 return min(txt),path
stats=[];diff=0
for key in main:
 record,dest=poster(key);stats.append(record)
 jpg=site/(dest.stem+'.webp')
 prev=old/jpg.name
 offprev=off/jpg.name
 src=offline/jpg.name
 x=jpg if jpg.exists()else prev
 y=src if src.exists()else offprev
 assert x.read_bytes()==y.read_bytes()
 diff+=cost(x)-cost(dest)
 if '--stage'in sys.argv:
  if jpg.exists():
   assert not prev.exists()
   shutil.move(jpg,prev)
  if src.exists():
   assert not offprev.exists()
   shutil.move(src,offprev)
  shutil.copyfile(dest,site/dest.name)
print(len(stats),sorted(stats)[:9],diff)
