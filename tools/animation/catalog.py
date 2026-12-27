from prep import *
import collections
def idx():
 tracks=[]
 for key,(path,parts) in main.items():
  if key=='intro':continue
  if not len(parts):continue
  tracks.append([key,str(Path(path).relative_to(P)),parts])
 for p in ['bridge','weave','board','charts','exercise','terms']:
  for f in (P/f'{p}/mix').glob('*.json'):
   if '.qa.' in f.name:continue
   z=read(f)
   if not isinstance(z,dict)or not 'items'in z:continue
   for item in z['items']:
    if item.get('length')and item.get('subs') and f.with_suffix('.wav').exists():
     s=item['v']
     tracks.append([p[0]+f.stem+'-'+item['key'],str(f.with_suffix('.wav').relative_to(P)),[[round(s+a,4),round(s+b,4),t]for a,b,t in item['subs']]])
 return tracks
if __name__=='__main__':
 rows=idx()
 print('rows',len(rows),sum(len(a[-1])for a in rows));write('source/library.json',rows)
 for ex in ['关键路径','信息处理模型','书目','信息资源','是应用','最长的','要是消息']:
  mt=[(name,x,round(a,2),t)for name,x,q in rows for a,b,t in q if ex in t];print(ex,len(mt),mt[:5])
