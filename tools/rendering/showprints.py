import fitz,sys,subprocess,io
from PIL import Image
from pathlib import Path
root=Path('/workspace/scratch/print')
# render pages at requested width
w=int(sys.argv[1]);cols=int(sys.argv[2]);pages=sys.argv[3:]
ims=[]
for e in pages:
 k,idx=e.split('.')
 if e.startswith('r'): 
  k=k[1:]
  doc=fitz.open('dist/print/'+k+'.pdf')
  page=doc[int(idx)-1];scale=w/page.rect.width
  pix=page.get_pixmap(matrix=fitz.Matrix(scale,scale))
  im=Image.open(io.BytesIO(pix.tobytes('png')))
 else:
  base=root/(k+'-preview-'+idx)
  subprocess.run(['pdftoppm','-png','-singlefile','-f',idx,'-l',idx,'-scale-to-x',str(w),'-scale-to-y','-1','dist/print/'+k+'.pdf',str(base)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
  im=Image.open(str(base)+'.png')
 ims.append(im)
h=max(i.height for i in ims)
m=Image.new('RGB',((w+6)*cols+6,((len(ims)+cols-1)//cols)*(h+6)+6),'#ccd5e1')
for i,v in enumerate(ims):m.paste(v,(6+i%cols*(w+6),6+i//cols*(h+6)))
m.save(root/'look.png')
