from pathlib import Path
import os,shutil,fitz,sys
from PIL import Image,ImageChops
base=Path('/workspace/output/pdf')
for name in sys.argv[1:]:
 p=base/('信息系统项目管理师-'+name+'.pdf')
 dest=Path('tmp/pdfs')/('opt-'+p.name)
 d=fitz.open(p)
 d.save(dest,garbage=4,deflate=True,deflate_fonts=True,deflate_images=True,use_objstms=1,compression_effort=90)
 print(name,p.stat().st_size,dest.stat().st_size,flush=True)
 opt=fitz.open(dest)
 assert len(d)==len(opt) and d.get_toc()==opt.get_toc()
 for i,(pg,other) in enumerate(zip(d,opt)):
  assert pg.get_text()==other.get_text(),i
  assert len(pg.get_links())==len(other.get_links()),i
  attrs={'matrix':fitz.Matrix(.95,.95)}
  assert pg.get_pixmap(**attrs).samples==other.get_pixmap(**attrs).samples,i
 print('all pages compared',len(d),flush=True)
 d.close();opt.close()
 if dest.stat().st_size<p.stat().st_size:
  shutil.copyfile(p,Path('tmp/pdfs')/('orig-'+p.name))
  os.replace(dest,p)
