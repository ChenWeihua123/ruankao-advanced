from pathlib import Path
import fitz
from collections import Counter
root=Path('exercise')
for short in ['arch','sa','pm','major','major-practice','major-lab','major-clinic']:
 s=Path('/workspace/sites/ke-du/dist/print')/(short+'.pdf')
 doc=fitz.open(s)
 def details(d):
  types=Counter()
  for n in range(1,d.xref_length()):
   if d.xref_is_stream(n):
    key=d.xref_get_key(n,'Subtype')[1]if d.xref_is_image(n)else('ttf'if d.xref_get_key(n,'Length1')[1]!='null'else d.xref_get_key(n,'Type')[1])
    types[key]+=len(d.xref_stream_raw(n))
  return types
 print(s.stem,len(doc),s.stat().st_size,details(doc),flush=True)
 if '-' in short or short=='major':continue
 d=root/s.name
 doc.save(d,garbage=4,deflate=True,deflate_fonts=True,deflate_images=True,use_objstms=1,compression_effort=95)
 newer=fitz.open(d)
 print(short,'new',d.stat().st_size,'save',s.stat().st_size-d.stat().st_size,details(newer),flush=True)
 assert len(doc)==len(newer) and doc.get_toc()==newer.get_toc()
 for p,q in zip(doc,newer):
  assert p.get_text()==q.get_text()
  assert len(p.get_links())==len(q.get_links())
  assert p.get_pixmap(matrix=fitz.Matrix(.9,.9)).samples==q.get_pixmap(matrix=fitz.Matrix(.9,.9)).samples
