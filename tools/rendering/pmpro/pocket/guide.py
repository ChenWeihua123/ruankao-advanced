from readme import *
def guide():
 tips=ast.literal_eval(Path('pocket.js').read_text().split('const bookTips=')[1].split(';')[0])
 assert len(tips)==14==len(d['books'])
 g=['# 选印指南','',
 '[回到说明](README.md)　·　[打开讲义架](index.html#shelf)　·　[打印当天小测](index.html#sheet/60/1)　·　[单独核对](index.html#sheet/60/1/answers)','',
 '分册采用 A4 版式。表中均按阅读器从 1 起算的 PDF 页码填写，可直接输入打印范围。文档链接只定位首页，打印时还需填写末页。第 1 章教材含章首页，末尾参考文献另列。大纲第 25、26 项为补充内容。','',
 '## 先印哪几页','',
 '- 从案例入手，可先打印第 09 册第 4 页，用 P01、P02 两道情境题检验自己能否指出依据和影响。再分别查第 54、55 页。','- 要攻克进度计算，可先看第 01 册第 222–249 页，再在[第 10 章选印页](index.html#print/10)找计算题与推导。阅读器不识别定位时，按对应册号打开后输入页码。','- 要准备一场三科模拟，先印第 13 册第 5–24 页。交卷后另开第 125–136 页，按错因订正。','- 只用手机时，直接打开[每日任务](index.html#days)，可选空白小测或带答案的版本。','',
 '## 按册查找','',
 '| 册号及页数 | 内容 | 分段页码 |','| --- | --- | --- |']
 for i,((t,n),row) in enumerate(zip(d['books'],tips),1):
  div=[]
  for k in range(1,len(row),3):
   cap,a,b=row[k:k+3]
   assert 1<=a<=b<=n
   div.append(mlink(cap+' '+rng([a,b]),vol(i)+f'#page={a}'))
  g.append(f'| [{i:02d} {t}]({vol(i)}) · {n} 页 | {row[0]} | ' + '，'.join(div) + ' |')
 g+=['','## 按章选印','','以下斜线左侧是题纸页码，右侧是解析页码。第 01 册只列讲义。点章名可查其余分册，点数字可定位。第 14 册每篇各有一页题目和一页解析。相邻内容共页时，整页打印即可。','',
 '| 章或大纲项 | 教材印刷页 | 01 精讲 | 02 考纲 | 03 辨析 | 04 逐页默写 | 14 英语 |','| --- | --- | --- | --- | --- | --- | --- |']
 def pg(i,arr):
  if not arr:return '—'
  assert min(arr)>0 and max(arr)<=d['books'][i-1][1]
  a=sorted(set(arr));cuts=[]
  for v in a:
   if not cuts or v!=cuts[-1][-1]+1:cuts.append([])
   cuts[-1].append(v)
  return '、'.join(mlink(rng(vals),vol(i)+f'#page={vals[0]}') for vals in cuts)
 def pair(i,arr,j):return pg(i,[t[j] for t in arr])+' / '+pg(i,[t[j+1] for t in arr]) if arr else '—'
 for k,title in d['chapters']:
  ns=[u for u in d['notes'] if u['n']==k];ids=set(t['c'] for t in ns)
  ts=[t['test'] for t in ns if t.get('test')]
  phys=[p for p in d['physical'] if p[1] in ids];eng=[r for r in d['english'] if r[0]==k]
  assert len(eng)==1
  g.append('| '+' | '.join([view(f'{k:02d} {title}',f'print/{k}'),rng([t[0] for t in phys]) if phys else '—',pg(1,[p for r in ns for p in range(r['ws'][0],r['ws'][1]+1)]),pair(2,ts,10),pair(3,[t['check'] for t in ns],5),pair(4,phys,6),pair(14,eng,6)])+' |')
 g+=['','## 整卷训练','','第 13 册按卷分开，先列全部题本，再列各卷解析。卷后第 197–208 页用于查考纲和订正。','','| 套卷 | 题本 | 解析 |','| --- | --- | --- |']
 for i,(title,(a,b,c,f)) in enumerate(zip(d['papers'],d['sets']),1):
  g.append('| '+' | '.join([view(f'第 {i} 套 · {title}',f'paper/{i}/subject'),pg(13,list(range(a,b+1))),pg(13,list(range(c,f+1)))])+' |')
 g+=['','## 每天的小测','','点击当天序号打开空白卷，点击“解”打开同一天的参考答案。两栏分属不同计划。需记录练习结果时，可在当天学习页逐项作答。','','| 天数 | 30 天强化 | 60 天稳步 |','| --- | --- | --- |']
 for i in range(1,61,5):
  g.append('| '+rng([i,i+4])+' | '+' | '.join('　'.join(view(str(j),f'sheet/{n}/{j}')+'·'+view('解',f'sheet/{n}/{j}/answers') for j in range(i,i+5)) if i<=n else '—' for n in [30,60])+' |')
 (root/'打印指南.md').write_text('\n'.join(g)+'\n')
 print('print guide ready',len(g))
if __name__=='__main__':guide()
