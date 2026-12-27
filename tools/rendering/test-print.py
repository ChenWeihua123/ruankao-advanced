from pathlib import Path
import sys,fitz,json,re
sys.path.insert(0,'/workspace/scratch/qr-scan')
import zxingcpp
from PIL import Image
import pypdf
web=Path('/workspace/sites/ke-du/dist/print')
root=Path('/workspace/scratch/print')
base='https://zhixu-ruankao-studio.lattercroft2.chatgpt.site/#'
meta={}
urls=set()
norm=lambda s:re.sub(r'\s+','',s)
for k in ['pm','arch','sa']:
 doc=fitz.open(web/(k+'.pdf'));book=pypdf.PdfReader(web/(k+'.pdf'))
 pg=doc[0];pix=pg.get_pixmap(matrix=fitz.Matrix(2.2,2.2),clip=fitz.Rect(456,714,570,824))
 assert zxingcpp.read_barcode(Image.frombytes('RGB',(pix.width,pix.height),pix.samples)).text==base+k
 print('QR OK',k)
 dat=json.loads((root/(k+'.json')).read_text())
 layout=json.loads((root/(k+'-layout.json')).read_text())
 toc=layout['toc']
 pg=doc[toc['sheet']['page']-1];pix=pg.get_pixmap(matrix=fitz.Matrix(2.2,2.2),clip=fitz.Rect(445,655,558,769))
 assert zxingcpp.read_barcode(Image.frombytes('RGB',(pix.width,pix.height),pix.samples)).text==base+k+'/workbook/entry'
 assert re.sub('[^ABCD]','',pg.get_text()).count('ABCD')==75
 assert len(doc)==layout['total'] and not layout['issues']
 assert len(book.pages)==len(doc)
 direct={p.indirect_reference.idnum:i+1 for i,p in enumerate(book.pages)}
 def jumps(page):
  links=page.get('/Annots',[])
  for r in links:
   item=r.get_object()
   if '/Dest' in item:
    destination=item['/Dest'][0].idnum;yield direct[destination]
 assert list(jumps(book.pages[toc['sheet']['page']-1]))==[2]+[toc['mcq']['page']+i//5 for i in range(75)]
 assert list(jumps(book.pages[1]))==[v['page'] for v in list(toc.values())[1:]]
 text={}
 linkCount=0;clips=0
 for i,p in enumerate(doc):
  data=p.get_text().strip()
  assert data and not set('�\x00').intersection(data),(i,k,data[:100])
  text[i+1]=norm(data)
  if i>0:assert 2 in list(jumps(book.pages[i]))
  for x in p.get_links():
   linkCount+=1
   if x.get('uri'):
    assert x['uri'].startswith('https://') or x['uri'].startswith('http://')
    urls.add(x['uri'])
  for b in p.get_text('blocks'):
   assert min(b[0:2])>=15 and b[2]<p.rect.width-15 and b[3]<p.rect.height-10,(k,i,b)
  # Draw every page, detect rendering errors and empty bodies
  pix2=p.get_pixmap(matrix=fitz.Matrix(.49,.49),colorspace=fitz.csGRAY)
  assert sum(x<179 for x in pix2.samples)>60,(k,i)
  # Skip only decorative title region on cover.
  if i:
   boxes=[]
   for block in p.get_text('dict',flags=fitz.TEXTFLAGS_TEXT)['blocks']:
    for line in block['lines']:
     for sp in line['spans']:
      if not sp['text'].strip():continue
      x,y=sp['origin'];w=sp['bbox'][2]-x
      z=sp['size'];r=fitz.Rect(x+.7,y-.8*z,x+w-.6,y+.08*z)
      for rr,ss in boxes:
       if rr.intersects(r) and (rr&r).get_area()>9:raise ValueError((k,i+1,ss,sp['text'],rr,r))
      boxes.append((r,sp['text']))
 def check(r,pg):
  assert norm(r) in text[pg],(k,pg,r[:50])
 for i,t in enumerate(dat['cases']):
  check(t['story'],toc['case']['page']+i)
  for p in t['parts']:
   for v in p['points']:check(v,toc['caseA']['page']+i)
 for i,t in enumerate(dat['mock']):
  check(t['prompt'],toc['mcq']['page']+i//5)
  check(t['answer'],toc['mcqA']['page']+i//10)
 for i,t in enumerate(dat['lectures']):
  check(t['intro'],toc['lesson']['page']+i)
 for i,t in enumerate(dat['cards']):
  check(t['prompt'],toc['word']['page']+i//5);check(t['answer'],toc['wordA']['page']+i//8)
 sol=''.join(text[n] for n in range(toc['numA']['page'],toc['wordA']['page']))
 for i,t in enumerate(dat['calc']):
  check(t['prompt'],toc['num']['page']+i)
  assert any(l.get('uri')==base+k+'/number/'+t['id'] for l in doc[toc['num']['page']-1+i].get_links())
  for p in t['fields']:assert norm(p['steps']) in sol,(p['steps'],k,i)
 meta[k]={'pages':len(doc),'size':(web/(k+'.pdf')).stat().st_size,'toc':{name:t['page'] for name,t in toc.items()},'math':[t['id'] for t in dat['calc']],'paper':[t['id'] for t in dat['mock']]}
 print(k,len(doc),len(doc.get_toc()),'links',linkCount)
(root/'links.json').write_text(json.dumps(sorted(urls),ensure_ascii=False))
(web.parent/'data'/'print.js').write_text('const booklets='+json.dumps(meta,separators=(',',':'))+';\n')
print('All portal and PDF references validated')
