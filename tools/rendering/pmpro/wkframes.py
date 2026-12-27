from PIL import Image
import io,json,subprocess as sp
from pathlib import Path
p=Path('exercise')
frames=[(10,13,'start'),(10,13,'nextstep'),(10,13,'review'),(9,9,'nextstep'),(15,5,'review'),(21,2,'nextstep'),(24,5,'start'),(24,5,'review')]
w=620;h=w*9//16
grid=Image.new('RGB',(w*2+6,h*4+18),'#808080')
for j,(n,i,tag)in enumerate(frames):
 f='e'+str(n)
 q=json.loads((p/'work'/(f+'.json')).read_text())['items'][i-1]
 secs=(q[tag]+12)/12
 frame=sp.check_output(['ffmpeg','-nostdin','-v','error','-ss',str(secs),'-i',str(p/'web'/(f+'.mp4')),'-frames:v','1','-f','image2pipe','-c:v','png','-'])
 im=Image.open(io.BytesIO(frame))
 grid.paste(im.convert('RGB').resize((w,h),Image.Resampling.LANCZOS),((j%2)*(w+6),(j//2)*(h+6)))
grid.save(p/'proof/finalweb.png')
