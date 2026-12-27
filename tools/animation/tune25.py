from tune24 import *
def saved(k):
 return read('plus-recipe.json')[k]
if __name__=='__main__':
 k='b5.1.1b';insert(k,put=[['及时更新','@13.7.3',21.294,22.312]])
 k='b6.4.4';insert(k,put=[['识别','@15.3.3',2.414,2.897],['干系人','@18.1.2',2.897,3.756]])
 k='b5.1.2c';mk(k,spec=saved(k),prune=[3,4,5,6,7,8],rows=[[0,4]])
 k='b5.2.2';mk(k,spec=saved(k))
 k='b23.3.3';v=manual(k);v['edits'][0][1]-=.155;mk(k,spec=v)
 k='b21.2.1a';v=manual(k);mk(k,spec=v,swap=[['把','@1.4.1',1]])
 k='b1.4.3';mk(k,spec=saved(k))
 reviewit('b5.1.1b b6.4.4 b5.1.2c b5.2.2 b1.4.3 b23.3.3 b21.2.1a','t25x',False)

