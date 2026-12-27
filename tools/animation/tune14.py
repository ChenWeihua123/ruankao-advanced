from tune13 import *
if __name__=='__main__':
 k='b6.1';s=bestsofar(k)
 # Use both words at the phrase boundary instead of a clipped final consonant.
 s['edits'][-1]=[3.416,3.943,'@6.4.4',4.155,4.566];s['edits'].append([3.943,4.477,'z91.56r',8.821,9.337]);s['edits'].sort(key=lambda v:-v[0])
 mk(k,spec=s)
 stitch('b6.2.3',[[1.215,1.852,'9.1.1d',1.622,2.198]])
 insert('b9.4.3',put=[['需要','@10.3.2',18.316,18.871]])
 k='b10.5.2b'
 base=bestsofar(k);base['trim']={'2':[None,18.33,'它只传递依赖关系，既不花时间，也不占资源。']};base['rows']=[[0,2],[2,3]]
 insert(k,base=base,de=[1,2],put=[['服务器','@2.1.3',5.043,5.623]])
 insert('b11.1.2a',put=[['打印','@19.2.1',1.807,2.244]])
 reviewit('b6.1 b6.2.3 b9.4.3 b10.5.2b b11.1.2a','t14x')

