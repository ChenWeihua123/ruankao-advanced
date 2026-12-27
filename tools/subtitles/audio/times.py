import json,sys
for k in sys.argv[1:]:
 d=json.load(open('checks/'+k+'.wav.json'))['segments'][0]
 print(k, ' '.join(t+str(round(s,2))for t,s in zip(d['tokens'],d['t'])))
