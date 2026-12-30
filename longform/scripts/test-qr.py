"""Read the actual encoded video at downscaled sizes. Never visits the URL."""
from produce import *
sys.path.insert(0,'work/qrpkgs')
import zxingcpp
import numpy as np
from PIL import Image
plan=j('work/plans/Promo.json')
link=j('content/link.json')['url']
assert link==plan['link']['url']
decoded=[]
for t in [593.5,594,595,596,597,598,599,599.96]:
    frame=sp.check_output(['ffmpeg','-nostdin','-v','error','-threads','1','-filter_threads','1',
        '-ss',str(t),'-i',str(titlepath(plan)),'-map','0:v:0','-frames:v','1','-pix_fmt','gray','-f','rawvideo','-'])
    pic=Image.frombytes('L',(1920,1080),frame)
    for w in [1920,1280,960,640]:
        resized=pic.resize((w,w*9//16),resample=Image.Resampling.BILINEAR)
        codes=zxingcpp.read_barcodes(np.array(resized))
        assert len(codes)==1 and codes[0].text==link,(t,w,[c.text for c in codes])
        decoded.append((t,w))
    print('read at 4 sizes',t)
(LOG/'qr.json').write_text(json.dumps(dict(link=link,samples=decoded),ensure_ascii=False,indent=1)+'\n')
print(link,len(decoded),'successful QR reads')
