from fxvideo import *
modes=sys.argv[1:];ks=[]
if "check" in modes:from quality import recognize,ratio,norm as qa_norm
for code,o in quizzes.items():
 if not (str(o['n']) in modes or code in modes):continue
 vs=items(code);a=[];labels=''
 for i,(v,s,ss,k,offset)in enumerate(vs):
  if i:a.append(np.zeros(round(R*.155)))
  a.append(v);labels+=s
 c=np.concatenate(a)
 if 'check'in modes:
  tok,times,raws=recognize(c[::3].astype(np.float32));score,dif=ratio(qa_norm(labels),qa_norm(tok))
  if score<.999 or dif:print(code,dif,tok,flush=True)
 x=np.r_[np.zeros(4400),c,np.zeros(9400)]
 with wave.open(str(work/(code+'.wav')),'wb')as w:
  w.setparams((1,2,R,len(x),'NONE','not compressed'))
  w.writeframes(np.round(x*32767).astype('<i2').tobytes())
 ks.append(code)
print(len(ks))
