from pathlib import Path
import json,re,ast,shutil,hashlib
W=Path('/workspace')
orig=W/'ruankao-advanced'/'信息系统项目管理师'
d=json.loads(Path('lib.json').read_text())
meta=json.loads(Path('pt-source.json').read_text())
name="信息系统项目管理师-讲义轻量包"
root=Path('package')/name
def vol(i):return f'讲义/{i:02d}-{d["books"][i-1][0]}.pdf'
def mlink(label,dst):return f"[{label}]({dst})"
def view(label,url):return mlink(label,'index.html#'+url)
def rng(pages):
 a,b=min(pages),max(pages)
 return str(a) if a==b else f'{a}–{b}'
def build():
 (root/'讲义').mkdir(exist_ok=True,parents=True)
 for i,(t,n) in enumerate(d['books'],1):
  filename,size,sha=meta[str(i)]
  src=W/'output/pdf'/filename
  assert filename=='信息系统项目管理师-'+t+'.pdf' and src.stat().st_size==size and hashlib.sha256(src.read_bytes()).hexdigest()==sha
  shutil.copyfile(src,root/vol(i))
 shutil.copyfile('index.html',root/'index.html')
 shutil.copyfile(orig/'大纲样题解析.md',root/'大纲样题解析.md')
 sy=(orig/'考试大纲.md').read_text()
 sy=sy[:sy.index('[配套跟学讲义')]+'''[按考点查讲义](index.html#syllabus)　·　[8 道样题解析](大纲样题解析.md)　·　[案例训练](index.html#drills/case)　·　[论文批注](index.html#drills/essay)　·　[六套模拟卷](index.html#papers)

'''+sy[sy.index('## 一、考试说明'):]
 (root/'考试大纲.md').write_text(sy)
 toc=(orig/'README.md').read_text().split('## 教材目录\n',1)[1]
 toc=toc[toc.index('以下为《'):].replace('查阅上方 PDF 时','查阅所列教材电子版时')
 intro=f'''# 信息系统项目管理师 · 随身讲义

[打开随身版](index.html)　·　[考试大纲](考试大纲.md)　·　[样题解析](大纲样题解析.md)　·　[教材目录](#教材目录)　·　[打印指南](打印指南.md)　·　[在线课堂]({d["public"]}major/deep)

**第一次使用请先解压整个文件夹，再用浏览器打开 `index.html`。** 讲义、练习、图解与词卡均可离线使用。打开视频、教材来源和外部参考需联网，私人课堂需用有权限的账号登录。本包不含视频和教材原件。

## 从哪开始

- **先看一个项目**　打开[第 6 章](index.html#chapter/6)，想一想，公交系统临时加一项到站提醒时，谁能批准，凭什么验收？再看[整合](index.html#chapter/8)、[范围](index.html#chapter/9)和[进度](index.html#chapter/10)。把变更前后的依据和结果各写一句。
- **每天学一组**　可选[60 天稳步](index.html#days/60/1)或[30 天强化](index.html#days/30/1)。第 1 天试用[空白小测](index.html#sheet/60/1)，做完再开[参考答案](index.html#sheet/60/1/answers)。两套各自包含 429 道辨析、271 道考纲判断、372 张词卡及 26 篇阅读。闭卷小测选用前三类，阅读在当天学习页打开。
- **主攻案例**　先从[高频清单](index.html#drills/hint)和[每日默写](index.html#drills/recite)入手。做[案例联训](index.html#drills/evidence)时，按材料事实、对应依据、造成的影响、可落实的处理办法逐项作答。做[计算推演](index.html#drills/math)时先写公式和单位，再去[看图再算](index.html#drills/recalc)检验条件变化。回看[近五年考点](index.html#drills/past)时，记下误读的限定词。
- **写作与整卷**　选一则[项目材料](index.html#drills/studio)，列出与自己项目不同的地方。对照[论文批注](index.html#drills/essay)，用本人经历写清决策、依据和结果。用[六套模拟卷](index.html#papers)做三科训练，优先重做[错题](index.html#saved/wrong)。
- **查页与选印**　在搜索框试试 `教材 332 页`、`PDF 347`、`10.7.2`、`PDM` 或 `图10-14`。从[讲义架](index.html#shelf)打开分册，或按[章节](index.html#print/10)查看题纸和解析的起止页。阅读器若没有自动跳页，请手工输入标注的 PDF 页码。

## 保护学习记录

[学习记录](index.html#saved)可导出答题笔记和备份。笔记用于阅读，和原 HTML 放在同一目录可回到原题。恢复进度请使用 JSON 备份。随身版与在线课堂、含视频的完整离线版分别保存进度，随身版只导入同版式的备份。若浏览器限制本地存储，页面关闭后记录可能丢失。关闭、清理数据或移动目录前，先导出备份并妥善保管个人草稿。

## 备考范围

- 按[《信息系统项目管理师考试大纲》（2023 版）](考试大纲.md)公开整理版学习，包含考试说明、三科范围及 8 道样题。正文列出能力要求和知识范围，详细讲解见[考纲跟学](index.html#syllabus)。第 25、26 项是职业道德规范和专业英语。
- 配套官方教材为《信息系统项目管理师教程》（第 4 版，清华大学出版社）。[教材来源链接]({d["source"]})由使用者提供，教材请使用有权查阅的版本。
- 教学资料采用原创讲解、示意图和练习。近年考点与变式题按公开回忆和考情资料整理。模拟卷及参考答案供自测，正式考试安排和评分以官方发布为准。公开项目资料仅用于理解情境，论文请根据本人工作撰写。

## 教材目录

'''
 (root/'README.md').write_text(intro+toc)
 print('prepared',len(toc),len(sy),sum(n for _,n in d['books']))
if __name__=='__main__':build()
