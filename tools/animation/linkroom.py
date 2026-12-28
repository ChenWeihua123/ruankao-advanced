from webdata import *
from pathlib import Path
def linkroom():
 for d in [(W,'信息系统项目管理师/'),(W/'信息系统项目管理师','')]:
  file=d[0]/'README.md'
  s=file.read_text()
  marker='## 信息系统项目管理师 · 全书专题'
  prefix=d[1]+'趣味讲义-从入门到精通/'
  h='## 高项动画课 · 趣味讲义 · 从入门到精通'
  snippet='\n\n'.join([h,
  '[进入独立课堂]('+public+')　·　[从第一节看起]('+public+'#learn/1.1.1)　·　[动手算]('+public+'#lab)　·　[按考纲找课]('+public+'#outline)',
  '跟着图书馆、冷链、校园公交等项目学第 4 版教材。24 章核心内容、章末练习和两门大纲补充课共 429 个单元，均有普通话合成讲解、扁平动画和中文字幕。可点字幕回听，按小节保存进度和笔记。这些记录保存在独立课堂所在的浏览器，与下方原专题分开。',
  '[逐章 MP4 与讲义目录]('+prefix+'README.md)　·　[离线互动版]('+prefix+'离线课堂.zip)　·　[全书讲义与字幕]('+prefix+'全书讲义与字幕.zip)　·　[课程范围核对]('+prefix+'课程内容核对表.md)'])
  if h not in s:
   assert s.count(marker)==1
   file.write_text(s.replace(marker,snippet+'\n\n'+marker))
 outline=W/'信息系统项目管理师/考试大纲.md'
 t=outline.read_text()
 if public not in t:
  assert '## 一' in t
  t=t.replace('## 一','[按 271 项查找动画课]('+public+'#outline)　·　[大纲与教材小节对应表](趣味讲义-从入门到精通/考纲与课程映射.md)　·　[全书讲义](趣味讲义-从入门到精通/README.md)\n\n## 一',1)
  outline.write_text(t)
if __name__=='__main__':linkroom()

