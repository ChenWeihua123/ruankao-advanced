from improve import *
def s2():
 def pure(k,pairs):
  mk(k,spec={'use':k,'edits':[]},rows=pairs)
 def narrow(k,pairs):
  mk(k,rows=pairs)
 a=first('2.1.1')
 a['edits'][0]=[9.651,9.95,'z91.185',5.552,5.98]
 a['edits'][1][0]=5.27
 a['rows']=[[0,4]]
 mk('2.1.1',spec=a)
 mk('2.2.6',rows=[[0,1],[2,3]],prune=[0])
 s=loadif('manual.json')['3.1.4']
 s['edits'][2]=[3.391,3.768,'z95.24',1.179,1.561]
 mk('3.1.4',spec=s)
 mk('6.2.6',rows=[[0,2],[3,4]],swap=[['的资源','z97.6.4r']])
 mk('6.4.1',rows=[[0,3],[4,5]],prune=[])
 a=bestsofar('6.4.3')
 a['edits'][2]=[6.196,6.632,'z96.80',8.397,8.925]
 a['edits']+=[[1.304,1.796,'z96.80',8.393,8.955]]
 a['edits'].sort(key=lambda s:-s[0])
 a['rows']=[[0,2]]
 mk('6.4.3',spec=a)
 mk('8.4.2',rows=[[0,1],[2,4]],prune=[])
 mk('8.6.2',rows=[[0,1],[2,4]],prune=[])
 s=loadif('manual.json')['8.8.2']
 s['edits'][0]=[8.989,9.303,'z91.121r',0.0,.2]
 x=findrange('z91.121r','请')
 s['edits'][0][3:]=[bound('z91.121r',x[0],True)-.01,bound('z91.121r',x[1],False)]
 mk('8.8.2',spec=s)
 mk('9.4.3',rows=[[0,3]],swap=[[6.185,6.678,'z96.13r',8.655,9.257]],prune=[2,3,4])
 mk('9.6.2',rows=[[0,2],[3,4]],prune=[])
 mk('10.1.1',swap=[[.704,1.067,'z92.8',*best_ending('z92.8','航')]])
 mk('12.5.1',rows=[[0,1],[2,4]],prune=[0])
 mk('13.2.2',rows=[[0,1],[2,4]],prune=[])
 mk('13.3.2',rows=[[0,2],[3,4]],prune=[])
 mk('13.6.2',rows=[[0,2]],prune=[])
 mk('14.2.2',swap=[[9.135,9.778,'z91.151',1.424,1.943]])
def best_ending(k,s):
 a,b=findrange(k,s)
 return [bound(k,a,True),bound(k,b,False)]
if __name__=='__main__':
 s2()
 review("2.1.1 2.2.6 3.1.4 6.2.6 6.4.3 8.8.2 9.4.3 10.1.1 14.2.2".split(),'touch',False)
