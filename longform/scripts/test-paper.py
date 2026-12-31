"""Check all PDF targets, Unicode text and visible page bounds after exporting."""
from pathlib import Path
from collections import defaultdict
import os,sys,json,subprocess
os.chdir(Path(__file__).resolve().parents[1])
import fitz
from pypdf import PdfReader
path=Path('delivery/学习手册.pdf')
outline,bounds,links=json.loads(Path('work/pdf/layout.json').read_text())
pdf=fitz.open(path)
r=PdfReader(path)
assert len(pdf)==len(outline)==len(r.pages)==40
assert [x[1]for x in pdf.get_toc()]==outline
def clean(s):return ''.join(s.split())
targets=defaultdict(list)
for i,n,*_ in links:targets[i].append(n)
texts=[]
count=0
raster=Path('work/pdf/qa')
for i,page in enumerate(pdf,1):
    text=page.get_text()
    assert '\uFFFD'not in text and '\x00' not in text
    texts.append(clean(text))
    assert len(page.get_links())==len(targets[i])
    for t,j in zip(r.pages[i-1]['/Annots'],targets[i],strict=True):
        target=t.get_object()['/Dest']
        assert target[0].idnum==r.pages[j-1].indirect_reference.idnum
        count+=1
    for block in page.get_text('dict',flags=0)['blocks']:
        for line in block.get('lines',[]):
            for s in line['spans']:
                assert s['size']>=8.2,(i,s)
                assert fitz.Rect(s['bbox']) in page.rect,(i,s)
    if '--raster' in sys.argv:
        png=raster/f'page-{i:02}.png'
        assert png.exists()and png.stat().st_mtime>=path.stat().st_mtime,png
        bmp=fitz.Pixmap(str(png))
        assert bmp.width>=990 and bmp.height>=1400
for i,x,y,w,h,s in bounds:
    assert clean(s) in texts[i-1],(i,s)
fonts=subprocess.check_output(['pdffonts',str(path)]).decode().splitlines()[2:]
assert fonts and all(f.split()[-5:-2]==['yes']*3 for f in fonts),fonts
assert count==len(links)
print('PDF',len(pdf),'A4 pages',count,'internal links',len(bounds),'text objects',len(fonts),'embedded Unicode subsets')
