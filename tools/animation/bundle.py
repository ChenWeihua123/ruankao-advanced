"""Portable classroom and text-only pack. Keep installers out of the archive."""
from webdata import *
from zipfile import ZipFile, ZIP_STORED, ZIP_DEFLATED
import hashlib,sys,os,binascii
def pack(folder,items,zipname,how=''):
 dest=OUT/zipname;fn=dest.with_suffix('.working')
 items=sorted(set(items))
 assert items and all(x.is_file()and x.stat().st_size for x in items)
 with ZipFile(fn,'w',ZIP_DEFLATED,compresslevel=8,allowZip64=True)as bag:
  if how:bag.writestr('打开方法.txt',how)
  for p in items:
   assert p.suffix in ('.html','.css','.js','.m4a','.svg','.webp','.txt','.srt','.md','.csv','.png')
   bag.write(p,p.relative_to(folder).as_posix(),compress_type=ZIP_STORED if p.suffix in('.m4a','.webp','.png')else ZIP_DEFLATED)
 with ZipFile(fn)as bag:
  assert bag.testzip()==None
  assert len(bag.namelist())==len(items)+bool(how)
 os.replace(fn,dest)
 print(dest,len(items),dest.stat().st_size)
def app():
 for n in range(1,27):
  for sub,name0 in [('data',slug(n)+'.js'),('voice',slug(n)+'.m4a'),('images',slug(n)+'.webp')]:
   assert (site/sub/name0).is_file(),(sub,name0)
 files=[f for f in site.rglob('*')if f.is_file()and not f.name.startswith('.')]
 how="""知序 · 信息系统项目管理师
趣味讲义 · 从入门到精通

一、先解压
整个文件夹解压到本机，保留 data、images、voice 等目录与 index.html 之间的位置关系。
不要在压缩包里双击网页。

二、打开 index.html
建议用新版 Chrome、Edge、Safari 或 Firefox。在首页选章，再点播放。若浏览器限制自动播放，手动按播放即可。音频和动画均在包内，无须安装软件、输入账户或下载语音。网页跳转到原备考站、原专题的链接才需要联网。

三、使用按键
空格或 K 播放与暂停。左右键定位前后 5 秒。J、L 定位前后 10 秒。C 切换中文字幕，F 全屏。/ 搜讲义与字幕。播放页可以点任意一句字幕重听。播放器的标题栏可收藏，点笔记可保存本节时间。

四、学习进度
进度、答题、收藏和笔记由浏览器本地保存。有些浏览器在本地文件模式下可能临时保存或限制存储。用“学习记录”内的“备份与恢复”导出 JSON 后，才适合移动目录、更换浏览器或换设备。

五、其他格式
本包提供互动播放所需的音频、动画程序和课程资料。逐章 MP4、SRT 及 Markdown 在课程资料目录单独提供。

在线课堂　"""+public+'\n'
 pack(site,files,'离线课堂.zip',how)
def docs():
 files=[f for f in OUT.rglob('*')if f.is_file()and f.suffix in ['.md','.srt','.csv']]
 how="""趣味讲义 · 讲义与字幕

从 README.md 选择章节，或在“讲义”文件夹打开对应的 Markdown 文档。建议使用支持折叠区块的阅读器。
SRT 与章节 MP4 使用相同的起点。在线链接可跳到单元。离线视频链接须把 MP4 放进同级“视频”目录才有效。
本文件只收录讲义、索引和字幕。另有离线互动课堂、视频、教材和原专题资料。
在线课堂　"""+public+'\n'
 pack(OUT,files,'全书讲义与字幕.zip',how)
def check_links():
 import re
 from urllib.parse import unquote
 char={}
 nums=0
 for f in OUT.rglob('*.md'):
  text=f.read_text()
  for x in re.findall(r'\]\(([^)\n]+)\)',text):
   if x.startswith('http'):continue
   path,_,a=x.partition('#');link=(f.parent/unquote(path)).resolve()if path else f
   assert link.is_file(),(f,link)
   if a and a.startswith('u')and a[1:2].isdigit():
    if link not in char:char[link]=set(re.findall(r'<a id="([^"]+)">',link.read_text()))
    assert a in char[link],(f,a)
   nums+=1
 print(nums,'local Markdown destinations checked')
def manifest():
 dest=OUT/'SHA256SUMS.txt';entries=[]
 for f in sorted(OUT.rglob('*')):
  if f==dest or not f.is_file()or f.name.startswith('.'):continue
  with f.open('rb')as inp:entry=hashlib.file_digest(inp,'sha256').hexdigest()+'  '+f.relative_to(OUT).as_posix()
  entries.append(entry)
 dest.write_text('\n'.join(entries)+'\n')
if __name__=='__main__':
 for item in sys.argv[1:]:
  globals()[item]()

