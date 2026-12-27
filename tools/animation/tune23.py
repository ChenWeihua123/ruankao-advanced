from tune22 import *
if __name__=='__main__':
 k='b19.2.1';v=manual(k);v['edits'][0][4]-=.056;mk(k,spec=v)
 k='b19.1.1a';v=manual(k);v['edits'][4][0]=4.572;v['edits'][5][1]=4.572;v['edits'][5][3]=10.066;mk(k,spec=v)
 k='b21.1.2c';v=bestsofar(k);mk(k,spec=v,swap=[['净现值','@b21.1.2b'],['净现值','@b21.1.2b',1]])
 k='b21.2.1a';apply(k,[['数','@1.4.1',9.821,10.086]])
 reviewit('b19.2.1 b19.1.1a b21.1.2c b21.2.1a','t23x',False)

