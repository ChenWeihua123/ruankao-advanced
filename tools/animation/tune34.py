from tune33 import *
if __name__=='__main__':
 k='i9.4.3'
 orig=manual(k)
 orig['edits']=[a for a in orig['edits']if a[0]<6.3]
 orig['edits'].append([7.568,8.08,'@5.3.3',5.344,5.815])
 orig['edits'].sort(reverse=True)
 orig['trim']={'1':[None,12.454,'给需求一个编号，左连业务目标和提出人，右连设计、实现和测试。']}
 orig['rows']=[[0,2],[2,4]]
 fixdata(k,orig)
 k='b24.1.2'
 wordset(k,[[14.142,14.512,'@24.1.2',13.326,13.777],[14.512,14.949,'@20.1.1',15.412,15.933]])
 k='i11.6.2'
 cutfor(k,{'3':[None,13.356,'请专家判断是否可行。']},[[1,4]])
 audits('i9.4.3 b24.1.2 i11.6.2','t34x')

