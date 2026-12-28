from steady import *
def update():
 from cut import make
 for n,c,title in [(1,'1.1.1','信息与比特'),(10,'10.7.2','关键路径与资源优化')]:
  with tempfile.TemporaryDirectory(dir='/dev/shm')as t:
   t=Path(t);key=t/'sample';dest=t/'sample.mp4'
   d=make(n,[c],dest=key)
   book=read('final/'+slug(n)+'.json')
   assert [s['ref']for s in book['steps']if s['c']==c]==[s['ref'] for s in d['steps']]
   fn=out/'先看两节'/(c+'-'+title+'.mp4')
   if fn.is_file() and abs(float(ffinfo(fn)['format']['duration'])-d['total']/1000)<.05 and fn.with_suffix('.srt').read_text()==key.with_suffix('.srt').read_text():print('OK',c); continue
   sh(['node','--expose-gc','render.cjs',key,dest,'1280','24','21','fast'])
   info=ffinfo(dest,True)
   assert abs(float(info['format']['duration'])-d['total']/1000)<.05 and len(info['chapters'])==1
   assert int(info['streams'][0]['nb_frames'])==math.ceil(d['total']/1000*24)
   stablecopy(dest,fn)
   stablecopy(key.with_suffix('.srt'),fn.with_suffix('.srt'))
   print('updated',c,d['total'],fn.stat().st_size,flush=True)
if __name__=='__main__':update()

