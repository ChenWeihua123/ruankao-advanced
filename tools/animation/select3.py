from select2 import *
def s3():
 manual=read('manual.json')
 # Listen to the physics of the consonant attacks on either side of a joined word.
 a=manual['2.1.1']
 a['edits'][0]=[9.541,9.969,'z91.185',5.551,5.931]
 a['edits'].insert(0,[10.535,10.972,'z8.9.3',*best_ending('z8.9.3','保存')])
 mk('2.1.1',spec=a)
 # Concentrate on the input and the preventive plan when the conclusion is demonstrated in the previous example.
 mk('3.1.4',spec=manual['3.1.4'],rows=[[0,2],[3,5]],prune=[2])
 mk('8.8.2',rows=[[0,1],[3,4]],prune=[])
 mk('8.8.1',rows=[[2,4]],prune=[0,1])
 a=manual['9.4.3']
 a['edits'][1][0]=6.148
 a['edits'][1][3]=8.71
 a['edits'][1][4]=9.182
 mk('9.4.3',spec=a)
 mk('10.1.1',rows=[[0,4]],spec=dict(use='10.1.1',edits=bestsofar('10.1.1')['edits'],trim={'0':[1.018,None,'先选最快还是最省钱。']}))
 mk('13.4.3',rows=[[0,1]],prune=[])
 review(['2.1.1','3.1.4','8.8.2','8.8.1','9.4.3','10.1.1'],'s3',False)
if __name__=='__main__':s3()
