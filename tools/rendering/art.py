from pathlib import Path
import math,random
random.seed(14)
def build(style=0):
 global dest
 out=['''<svg xmlns="http://www.w3.org/2000/svg" width="560" height="370" viewBox="0 0 560 370" fill="none" stroke-linejoin="round" stroke-linecap="round">
 <defs><linearGradient id="a" x2="95%" y2="20%"><stop stop-color="#f8fbff"/><stop offset="1" stop-color="#c2d7fb"/></linearGradient><linearGradient id="b" x2="100%" y2="90%"><stop stop-color="#648bd9"/><stop offset="1" stop-color="#2e59af"/></linearGradient><linearGradient id="c" x2="0" y2="1"><stop stop-color="#96b6ea"/><stop offset="1" stop-color="#dae9ff"/></linearGradient><linearGradient id="glass" x2="70%" y2="100%"><stop stop-color="#e6efff"/><stop offset="1" stop-color="#a8c5f2"/></linearGradient></defs>''']
 def show(xs):return ' '.join(f'{x:.2f},{y:.2f}' for x,y in xs)
 def proj(x,y,h=0):return (285+(x-y)*1.02,239+(x+y)*.425-h)
 def path(xs,c='#7294c9',w=.7,fill='none',alpha=1,dash=''):
  points=show([proj(*v) for v in xs])
  out.append(f'<polyline points="{points}" stroke="{c}" stroke-width="{w}" fill="{fill}" opacity="{alpha}" stroke-dasharray="{dash or "none"}"/>')
 def dot(p,r=2,c='#4776c5',fill='#f3f9ff',w=1.2):
  x,y=proj(*p);out.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r}" fill="{fill}" stroke="{c}" stroke-width="{w}"/>')
 def quad(ps,col,stroke='#6d92c9',w=.8,al=1):
  path(ps+[ps[0]],stroke,w,col,al)
 def slab(x,y,w,l,h,t,top='#f7fbff',left='url(#a)',right='url(#c)',stroke='#6b91cb',sw=.84):
  z=h+t;p=[(x,y,z),(x+w,y,z),(x+w,y+l,z),(x,y+l,z)]
  quad([p[2],p[3],(x,y+l,h),(x+w,y+l,h)],left,stroke,sw)
  quad([p[1],p[2],(x+w,y+l,h),(x+w,y,h)],right,stroke,sw)
  quad(p,top,stroke,sw)
 def fence(x,y,a,b,h,t,sep=10,stroke='#7096ce',w=.6):
  N=max(1,round(max(abs(a),abs(b))/sep))
  for i in range(1,N):
   xx=x+a*i/N;yy=y+b*i/N;path([(xx,yy,h),(xx,yy,h+t)],stroke,w)
 def building(x,y,w,l,h,stories,fl=13,ind=3,blue=False):
  for i in range(stories):
   z=h+i*fl
   slab(x+ind,y+ind,w-2*ind,l-2*ind,z,fl-2,'#e0efff','url(#b)' if blue else 'url(#glass)','#345fad' if blue else '#87aae3')
   fence(x+ind,y+l-ind,w-2*ind,0,z,fl-2,7,'#c9deff' if blue else '#6c96d3',.77)
   fence(x+w-ind,y+ind,0,l-2*ind,z,fl-2,6,'#c9deff' if blue else '#5c80bd',.8)
   slab(x,y,w,l,z+fl-2,2,'#fbfdff','#e2edff','#b8cff0')
  z=h+stories*fl
  slab(x+6,y+6,w-12,l-12,z,1.7,'url(#a)')
  if w>31:slab(x+11,y+10,(w-22)*.5,(l-20)*.6,z+2,3,'#fdfefe')
 def tree(x,y,h,s):
  path([(x,y,h),(x,y,h+s*1.55)],'#496da6',1.25)
  px,py=proj(x,y,h+s*1.8);out.append(f'<ellipse cx="{px}" cy="{py}" rx="{s*.62}" ry="{s}" fill="#bed5fb" stroke="#759ad2" stroke-width=".7"/>')
  path([(x,y,h+s*.74),(x,y,h+s*2.1)],'#628ccc',.9)
 # construction grid
 for i in range(-320,361,30):
  for swap in [False,True]:
   f=lambda p:(p[1],p[0]) if swap else p
   path([f((i,-505)),f((i,410))],'#7fa1d5',.56,'none',.33)
 for i in range(-270,271,60):
  for j in range(-300,271,60):
   dot((i,j,0),1.22,'none','#aec5ec')
 for x,y,h in [(-116,10,148),(-75,-66,171),(16,-126,145),(114,36,168),(91,112,67),(146,-28,140),(-124,67,102),(-54,-120,94)]:
  path([(x,y,4),(x,y,h)],'#628cd4',.72,'none',.79,'3 4')
  dot((x,y,h),2.3)
  path([(x-25,y,h),(x+17,y,h)],'#628cd4',.6,'none',.66)
  path([(x,y-15,h),(x,y+15,h)],'#628cd4',.6,'none',.66)
 for x,y,s in [(152,37,1),(121,113,1),(-109,112,-1),(-164,0,-1),(-55,-128,-1),(220,-26,1)]:
  path([(x+56*s,y,0),(x,y,0),(x,y-25,0),(x-35*s,y-25,0)],'#87a9df',1)
  dot((x,y,0),3.1,'#5a87d7','#4774ce')
 for a in range(4):
  sx=127+a*7
  path([(-129,sx),(123,sx),(123,-99)],'#85a6d6',.65)
 for j in range(0,3):
  z=j*12+4
  slab(-106,-79,212,158,z,3,'#f9fbff','#628bd6' if j==1 else '#a1c0f4','#4872c3','#426bbc')
  slab(-102,-76,204,152,z+3,8,'#efF6ff','#eef4ff','#abc7f4')
  for u in [5,8]:
   path([(-102,76,z+u),(102,76,z+u),(102,-76,z+u)],'#90b1e4',.6)
  slab(-106,-79,212,158,z+11,2,'url(#a)','#c4d7f9','#6b95d3','#658ace')
 slab(-93,-68,186,134,41,5,'#f4f9ff')
 for i in range(7):path([(-85+i*25,-62,46),(-85+i*25,58,46)],'#cadbf9',.75)
 for i in range(5):path([(-87,-49+i*22,46),(86,-49+i*22,46)],'#cadbf9',.75)
 if style==0:
  building(-82,-59,68,76,46,4,14)
  building(-29,-64,69,65,46,7,14,3,True)
  building(44,-60,37,68,46,3,14)
  building(-56,1,53,47,46,2,15)
  building(-2,22,77,29,46,2,17)
  for i in range(8):slab(-31+i*11,0,4,51,81,4,'#f3f7ff')
  slab(-37,-3,101,58,85,4)
  slab(-31,3,88,44,89,1.8,'url(#glass)')
  for i in range(1,8):path([(-31+11*i,3,91),(-31+11*i,47,91)],'#6390d4',.8)
  for i in range(4):slab(19,52+i*3,35,3,46,8-i*2)
  for x,y,s in [(-68,48,7),(-78,42,9),(-82,28,6),(81,23,9),(81,39,7),(81,53,6),(64,60,7),(-4,59,6)]:
   tree(x,y,46,s)
  for x,y in [(4,44),(-51,5),(49,-24)]:
   path([(x,y,67),(x,y,170)],'#4074ca',.68,'none',.85,'2 3');dot((x,y,170),3,'#527dd2','#ebf2ff')
 elif style==1:
  for j,(a,z,e) in enumerate([(-57,-30,6),(3,-42,9),(52,-8,4),(-18,23,3),(38,37,3)]):
   for i in range(e):
    slab(a-20,z-20,40,40,46+13*i,11,'#edf5ff','url(#b)' if j in (1,3) else 'url(#a)','#7c9fe0')
    for k in range(3):dot((a-14+k*5,z+20,52+13*i),1,'none','#254b95' if j not in (1,3) else '#fff')
   path([(a,z,47+13*e),(a,z,176)],'#5387d6',1,'none',1,'3 3')
   dot((a,z,176),4)
 else:
  for i,(x,y,z) in enumerate([(-50,-29,120),(25,-35,158),(48,25,88),(-30,30,96)]):
   slab(x-28,y-22,56,44,46,z-46,'#fff','url(#a)','url(#c)')
   fence(x-28,y+22,56,0,47,z-47,5,'#94b0df')
   slab(x-28,y-22,56,44,z,7,'url(#glass)' if i!=1 else '#5e8dea','#85abeb','#638ad7')
   path([(x,y,z+7),(x,y,182)],'#5486d4',1,'none',1,'4 4')
   dot((x,y,182),4)
  path([(-50,-29,182),(25,-35,182),(48,25,182),(-30,30,182),(-50,-29,182)],'#4982dc',1.5)
 out.append('</svg>')
 Path('dist/media/'+['pm','arch','sa'][style]+'.svg').write_text(''.join(out))
for s in range(3):build(s)
