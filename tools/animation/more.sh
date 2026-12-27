python - <<'PY'
from words import *
for k in ['@1.2.2','@1.2.3','z99.1.2.2','z91.31r','z97.2.2','1.4.4']:
 z=info(k);print(k,' '.join(str(c)+str(t)for c,t in zip(z['tokens'],z['ts']))[:350])
print('cue',[(k,main['q'+k][1])for k in ['1.1.1','1.1.2','1.1.3','10.7.2']])
save('draft/check2.wav',seq([('@1.2.2',0,23),('@1.2.3',0,21),('@1.3.1',0,21),('@1.3.2',0,22),('z99.1.2.2',5.5,9.5),('1.4.4',0,1),('z97.2.2',0,1.65)]))
PY
