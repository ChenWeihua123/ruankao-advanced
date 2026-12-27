from tune34 import *
if __name__=='__main__':
 k='b24.1.2'
 v=read('plus-recipe.json')[k]
 v['edits']=[e for e in v['edits'] if e[0]<13 or e[0]>15]
 v['edits'].append([13.821,15.103,'@b24.1.2',14.079,14.151]);v['edits'].sort(reverse=True)
 v['trim']={'1':[None,None,'开标之后，谁对照已公布的标准和方法进行评审？是评标委员会。']}
 fast(k,src=v)
 k='i11.6.2'
 cutRows(k,[1,3])
 k='i14.3.3';cutRows(k,[0,3])
 k='i14.4.2';cutRows(k,[0,3])
 k='i14.5.2';fast(k,[[0,1],[2,4]])
 k='i14.5.3';wordset(k,[['请求',1,8.974,9.565,-.081,-.069]],[[0,3]])
 audits('b24.1.2 i11.6.2 i14.3.3 i14.4.2 i14.5.2 i14.5.3','t35x')

