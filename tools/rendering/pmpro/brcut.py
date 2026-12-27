import json,base64,sys,subprocess as sp,numpy as np
num=sys.argv[1]
data=json.load(open('bridge/mix/c'+num+'.json'))
track=np.frombuffer(sp.check_output(['ffmpeg','-nostdin','-v','error','-i','bridge/hq/c'+num+'.mp4','-map','0:a','-ar','16000','-ac','1','-f','f32le','pipe:1']),'<f4')
slots=[o for o in data['items']if o['length']]
import pathlib
out=pathlib.Path('bridge/listen')
out.mkdir(exist_ok=True)
for i in range(0,len(slots),7):
 group=slots[i:i+7]
 cut=np.concatenate([track[round(16000*(o['t'][0]/12+.25)):round(16000*(o['t'][0]/12+o['length']+.87))]for o in group])

 (out/(num+'_'+str(i)+'.mp3')).write_bytes(sp.check_output(['ffmpeg','-v','error','-f','f32le','-ac','1','-ar','16000','-i','pipe:0','-af','atempo=1.10','-b:a','40k','-f','mp3','-'],input=cut.tobytes()))
