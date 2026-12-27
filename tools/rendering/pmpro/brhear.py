import json,base64,sys,subprocess as sp,numpy as np
num=sys.argv[1]
data=json.load(open('bridge/mix/c'+num+'.json'))
track=np.frombuffer(sp.check_output(['ffmpeg','-nostdin','-v','error','-i','bridge/hq/c'+num+'.mp4','-map','0:a','-ar','16000','-ac','1','-f','f32le','pipe:1']),'<f4')
slots=[o for o in data['items']if o['length']][int(sys.argv[2]):int(sys.argv[3])]
cut=np.concatenate([track[round(16000*(o['t'][0]/12+.25)):round(16000*(o['t'][0]/12+o['length']+.87))]for o in slots])
print(" / ".join("".join(s[2]for s in o['subs'])for o in slots))
print(base64.b64encode(sp.check_output(['ffmpeg','-v','error','-f','f32le','-ac','1','-ar','16000','-i','pipe:0','-af','atempo=1.10','-b:a','40k','-f','mp3','-'],input=cut.tobytes())).decode())
