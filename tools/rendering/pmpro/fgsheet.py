from pathlib import Path
import sys,json
from PIL import Image,ImageFont,ImageDraw
root=Path("charts")
ls=json.loads((root/'list.json').read_text())
font=ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',15)
arr=[t for t in ls if not sys.argv[1:]or t['id']in sys.argv[1:]]
for k in range(0,len(arr),12):
 out=Image.new('RGB',(1192,6*219),'#e8edf5')
 draw=ImageDraw.Draw(out)
 for i,t in enumerate(arr[k:k+12]):
  x=8+(i%2)*594;y=5+219*(i//2)
  im=Image.open(root/'paper'/(t['id']+'.png')).resize((576,180),Image.Resampling.LANCZOS)
  out.paste(im,(x,y+24));draw.text((x,y),t['id']+'    p'+str(t['p']),fill='#152955',font=font)
 out.save(root/'paper'/('catalog'+str(k//12)+'.png'))
