from pathlib import Path
import re,os,json
os.chdir(Path(__file__).parent)
book=Path('../pm-readme.md').read_text()
extra=Path('/workspace/ruankao-advanced/信息系统项目管理师/考试大纲.md').read_text()
toc=[dict(code=n,title=t,page=int(p))for n,t,p in re.findall(r'^ *- (?:\*\*)?([0-9.]+) (.+?)(?:\*\*)?（第 (\d+) 页）',book,re.M)]
lst=extra.split('### 综合知识\n')[1].split('### 案例分析\n')[0]
outline=[dict(code=n,title=t)for n,t in re.findall(r'^ *- (?:\*\*)?([0-9.]+) (.+?)(?:\*\*)?$',lst,re.M)]
parents=dict(re.findall(r'^#### (\d+)\. (.+?)$',lst,re.M))
def leaf(ls):return [x for x in ls if not any(z['code'].startswith(x['code']+'.')for z in ls)]
print('教材',len(toc),'leaf',len(leaf(toc)),'大纲',len(outline),'leaf',len(leaf(outline)),len(parents))
assert len(toc)==542 and len(leaf(toc))==426 and len(parents)==26
def num(x):return list(map(int,x['code'].split('.')))
for row in outline:
 t=next((x for x in toc if x['code']==row['code']),None)
 if not t or t['title']!=row['title']:print(row,t)
tmap={x['code']:x for x in toc}
for i,r in enumerate(toc):
 n=num(r);r['chapter']=n[0];r['section']='.'.join(r['code'].split('.')[:2]);r['kind']='exercise' if r['title']=='本章练习' else 'book'
 nextrow=next((a for a in toc[i+1:]if len(num(a))<=len(n)),None)
 r['end']=nextrow['page']if nextrow else 730
 if len(n)==3:r['parent']=tmap[r['section']]['title']
for r in leaf(toc):
 link=next(x for x in leaf(outline)if r['code']==x['code']or r['code'].startswith(x['code']+'.'))if r['kind']=='book'else None
 if link:r['scope']=link['code']
scopes=leaf(outline)+[dict(code='25',title=parents['25'])]
scopes.sort(key=num)
total={'outline':outline,'chapters':parents,'toc':toc,'leaves':leaf(toc),'exam':scopes}
Path('indexbook.json').write_text(json.dumps(total,ensure_ascii=False))
for t in ['toc','outline','exam','leaves']:
 Path(t+'.txt').write_text('\n'.join(' '.join(str(row.get(k,''))for k in ['code','parent','title','page','end'])for row in total[t])+'\n')
