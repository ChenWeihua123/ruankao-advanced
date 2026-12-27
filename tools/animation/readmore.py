from prep import *
for i in [1,10]:
 a=read(P/f'solutions/work/{i}.json')
 print('1',a['scenes'][2],a['questions'][0])
 print('s',a['subs'][:2])
print('V',str(read(P/'charts/mix/a1.json')['items'][0])[-436:])
a=json.loads((P/f'deep/plain/workshop.js').read_text().split('=',1)[1].strip().rstrip(';'))
print('w',len(a),sum(len(z['items'])for z in a),len(list((P/'exercise/work').glob('*.wav'))))
print('heads',[(k,B[k].get('s'),B[k]['title'],texts[k].get('parent'))for k in ['1.1.1','10.7.2','25','26.2']])
print('figs',fig['10.7.2'][1][7:10])
print('chap',[(i,len(v["tasks"]),v["w"])for i,v in B.items() if 'w'in v][:3])
print('bookitem',[(c,series[c]['name'])for c in ['1.6','10.9']])
print('time',str(main['u10.7.2'])[:240])
print('period',[(c,t['p'],t['e'])for c,t in B.items()if t.get('e',0)<t.get('p',0)][:6])
