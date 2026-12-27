from fgscan import *
proof=base/'proof';proof.mkdir(exist_ok=True)
doc=fitz.open(src);print(doc[23].rect)
pags=sorted({a['p']for a in json.loads((base/'list.json').read_text())})
for p in pags:
 page=doc[p+14];rect=page.rect
 page.get_pixmap(matrix=fitz.Matrix(1.03,1.03),clip=fitz.Rect(26,32,rect.width-24,rect.height-18),colorspace=fitz.csGRAY).save(str(proof/f'p{p}.png'))
print(len(pags))
