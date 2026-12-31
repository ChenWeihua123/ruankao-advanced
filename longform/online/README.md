# 小签的项目课 · 在线发布

[24 章选课](https://zhixu-pm-longform.lattercroft2.chatgpt.site/) · [《找回那一分》](https://zhixu-pm-longform.lattercroft2.chatgpt.site/#chapter=0) · [第 10 章关键路径](https://zhixu-pm-longform.lattercroft2.chatgpt.site/#section=10.7.2) · [返回高项专题](https://zhixu-ruankao-studio.lattercroft2.chatgpt.site/#pm/major)

## 两套课堂各自独立

主站保留[小约的项目课](https://zhixu-pm-route.lattercroft2.chatgpt.site/)的主入口、侧栏、章入口和小节入口。在同一篇讲义里，可以分别看小约的三馆项目和小签的整章讲解。

| 学习位置 | 小约 | 小签 |
| --- | --- | --- |
| 全部课程 | [项目路线](https://zhixu-pm-route.lattercroft2.chatgpt.site/) | [教材选章](https://zhixu-pm-longform.lattercroft2.chatgpt.site/) |
| 第 10 章 | [本章项目课](https://zhixu-pm-route.lattercroft2.chatgpt.site/#chapter/10) | [整章视频](https://zhixu-pm-longform.lattercroft2.chatgpt.site/#chapter=10) |
| 10.7.2 | [第 23 集 01:15](https://zhixu-pm-route.lattercroft2.chatgpt.site/#unit/10.7.2) | [第 10 章 29:18](https://zhixu-pm-longform.lattercroft2.chatgpt.site/#section=10.7.2) |

进入小签后，按播放键开始。可用 `#chapter=7&t=95` 跳到第 7 章的第 95 秒，或用 `#section=10.7.2` 查小节。小签用自己的站点和浏览器存储项 `zx.longform.v1` 保存进度。主站、小约和小签都有各自的发布历史，站点沿用原账号登录限制。

## 来源与恢复

- 复用[离线版播放器](../guide/player.js)和完整成片包里的目录、字幕、问答与播放时间。制作方法见[工程说明](../README.md)。完整解压后，`delivery` 下应有「选课.html」「文件校验.sha256」「章节」「字幕」「封面」和「学习手册.pdf」等。仓库不含媒体原件。分章小包缺少部分资源，请使用全集。
- 在线版本共 107 个文件。25 部完整影片、15 秒开场及对应的 26 份字幕，25 张封面、25 张缩略图，一份手册，以及网页、播放器脚本、样式、图标。首次发布的数据共 4,643,601,865 字节。
- 视频存入小签站点自己的 R2 存储桶，绑定名为 `BUCKET`。按内容摘要存储对象，发布版 Worker 按清单提供读取和下载。文件名变化不影响旧版本引用的对象。回退时在同一站点恢复原只读版本，并保留它引用的存储对象。

## 构建与自检

在仓库根目录操作，准备 Python 3.11+ 和 Node.js 22+。在同一台机器检出小签的 Sites Worker 项目，将它的绝对目录设置为 `SITE`。确认检出目录属于小签并绑定自己的 `BUCKET`。主站和小约均无需运行此构建。

```sh
DELIVERY="$PWD/longform/delivery"
STAGE="$PWD/longform/work/online"
python3 -B longform/online/prepare.py "$DELIVERY" "$STAGE" "$SITE"
npm ci --prefix tools --ignore-scripts
npm test --prefix tools
node longform/online/verify-links.cjs web "$STAGE"
```

构建产物是 `$SITE/worker/index.js`。构建会先核验成片包中的摘要，生成网页和临时清单 `$STAGE/upload.json`。清单包含本机路径，仅保留在工作目录。播放器和样式表带内容摘要，主页面每次访问重新验证。未打开导入功能时，打包后的 Worker 仅支持 GET 和 HEAD。

在完整仓库中执行链接检查。检查会加载实际页面脚本，核对两套课和趣味讲义的 429 个小节入口、全书章入口、宣传片、下载、手册页码、搜索与每个视频落点。若只需检查主站，可省略最后的暂存目录参数。对线上主站的待发目录再执行一次，首个参数改成它的 `dist` 绝对路径。主站线上版本使用现有小约网址和 `media/pm-route.webp`，本地版保留 `route/index.html` 和 `route/art/mark.webp`。这组测试模拟媒体时钟，另用线上检查核对真实文件。

## 首次导入或恢复丢失的对象

现有站点已发布只读版本。只读核验请直接跳到下一节。需要导入时先确认小签仍只有所有者可访问。工具仅向上方列出的小签域名发请求，拒绝跟随重定向。

1. 通过 Sites 管理运行时密钥，临时加入一次性 `LIBRARY_IMPORT`。通过私密终端提供平台给本课堂的服务凭据和临时密钥。不要把凭据写入命令、清单、客户端或版本库。
2. 给上面的构建命令追加 `--ingest`，在小签项目运行 `bash scripts/build.sh` 和 `node scripts/validate-artifact.mjs`。用平台的私有发布流程发布这个临时版本。检查发布结果和实际域名。
3. 安装 `httpx==0.28.1` 后运行下方导入命令。客户端传输前复核本地分片，服务端仅接受清单内的摘要和长度。大文件每片 8 MiB。重复执行会跳过已完整保存的对象并重新读取核验。全部依赖通过后才发送首页。
4. 导入结束后移除临时密钥。重新生成默认只读版本，完成相同的构建、校验和私有发布。若中断，先关闭临时密钥，必要时恢复上一只读版本。媒体无需提交到 Git。

```sh
python3 -B longform/online/transfer.py upload "$STAGE"
python3 -B longform/online/prepare.py "$DELIVERY" "$STAGE" "$SITE" --reuse
```

仅在原始成片和目录均未变化时使用 `--reuse`。只改教学内容时，在新的暂存目录中重新生成清单。

## 只读核验

```sh
python3 -B longform/online/transfer.py smoke "$STAGE"
python3 -B longform/online/transfer.py verify "$STAGE"
```

两条命令只需本课堂的服务访问凭据。第一条检查登录限制、导入入口关闭、首页、下载名称、缓存和合法及越界的分段请求。第二条还会逐片读回 107 个文件，核验类型、长度、分片和整文件 SHA-256，预计读取约 4.65 GB。课程主页的播放和下载需用有访问权限的账号。
