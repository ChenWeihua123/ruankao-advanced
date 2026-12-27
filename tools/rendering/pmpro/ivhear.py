import json,base64,sys,subprocess as sp,numpy as np
num=sys.argv[1]
data=json.load(open('weave/mix/p'+num+'.json'))
track=np.frombuffer(sp.check_output(['ffmpeg','-nostdin','-v','error','-i','weave/hq/p'+num+'.mp4','-map','0:a','-ar','16000','-ac','1','-f','f32le','pipe:1']),'<f4')
cut=np.concatenate([track[round(16000*(o['t'][0]/12+.25)):round(16000*(o['t'][0]/12+o['length']+.87))]for o in data["items"][:3]])
print(" / ".join("".join(s[2]for s in o['subs'])for o in data["items"][:3]))
print(base64.b64encode(sp.check_output(['ffmpeg','-v','error','-f','f32le','-ac','1','-ar','16000','-i','pipe:0','-af','atempo=1.04','-b:a','40k','-f','mp3','-'],input=cut.tobytes())).decode())
