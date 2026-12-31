# 启动、检查与恢复

## 首次打开

本项目是静态网页。直接用浏览器打开根目录的 `index.html`，或在仓库根目录启动一个本地 HTTP 服务。

```bash
python3 -m http.server 8000 --bind 127.0.0.1 --directory web
```

打开 [高项专题](http://127.0.0.1:8000/#pm/major)、[系统架构设计师](http://127.0.0.1:8000/#arch) 或 [系统分析师](http://127.0.0.1:8000/#sa)。按 Ctrl+C 停止服务。静态站点只需提供 `web/` 内容，保留原文件名及相对路径。部署站点前单独配置访问权限，避免暴露仓库根目录、制作工程和个人文件。

新克隆的副本可以使用课程文字、讲义、题库、计算、案例、论文训练和打印功能。缺失视频文件时，播放器和相关下载链接不能完整工作。要恢复媒体，先看 [Instrucation.md](Instrucation.md)。网站的本地存储按浏览器和来源隔离，切换端口或域名之前请导出学习备份。

## 小约的项目课

可直接打开 [web/route/index.html](web/route/index.html)，或使用上方服务进入[第一集](http://127.0.0.1:8000/route/#film/01/0)。初次观看可先打开[先导片](http://127.0.0.1:8000/route/#welcome)，点阶段名定位演示，点集号进入正课。按小节定位可试 [10.7.2](http://127.0.0.1:8000/route/#unit/10.7.2)，完成后进入[阶段实作](http://127.0.0.1:8000/route/#practice)。[第 4 版对照表](信息系统项目管理师/小约的项目课/教材内容对照表.md)附各学习项的集号与分秒。

搜索“RBS”可以区分资源分解结构和风险分解结构。打开[术语索引](https://zhixu-pm-route.lattercroft2.chatgpt.site/#glossary)可按章筛选。[第 23 集的变式](https://zhixu-pm-route.lattercroft2.chatgpt.site/#change/23)会在提交后演示共同活动缩短一天的影响。同步更新课程时，保留 `terms.js`、`read-index.js`、`transfer.js` 和 `variant.*`。

用[辨析短片 144](https://zhixu-pm-route.lattercroft2.chatgpt.site/#concept/144)核对预算 60 万元时 PV、EV、AC 分别为 30 万、24 万、27 万。点击[术语直达](https://zhixu-pm-route.lattercroft2.chatgpt.site/#concept/144/220)应停在 PV 这一幕。可用空格播放或暂停，左右键跳转五秒。回正课后从原观看位置继续。

可从[再问一步](https://zhixu-pm-route.lattercroft2.chatgpt.site/#cases)搜索“第 639 页”，应有三段推演。点[第 188 段第三步](https://zhixu-pm-route.lattercroft2.chatgpt.site/#case/188/3)应定位到试算折现率，点“查看完整图解”在曲线画完后暂停。同步更新时也要保留 `cases.js`、`case-art.js`、`lens.js` 与 `lens.css`。

从[按页推演](https://zhixu-pm-route.lattercroft2.chatgpt.site/#pages)输入“639”，应能打开[内部收益率复核](https://zhixu-pm-route.lattercroft2.chatgpt.site/#study/639/21.3)。点击第三步看原表精算值与教材选项的差别。点正课回看后应定位到 21.3。发布时包含 `pages.js`、`pages.css`、`page-art.js`、`page-stories.js` 及共用的动画组件。

测试本集连播时，打开[第 01 集](https://zhixu-pm-route.lattercroft2.chatgpt.site/#film/01)的“看配套短片”，勾选“连播本集短片”。两段概念辨析后接两段推演，最后一段停住。点“做本集两道题”，应回到第 01 集的题目。到复习清单检查短片的独立进度。点步骤、拖动时间轴和看答案不应写入看完标记。

新克隆含时间线、字幕、动画、笔记与自测数据，可无声学习。语音需要按[恢复说明](Instrucation.md#小约的项目课)补齐，完整离线课堂包解压后已包含先导片与 76 集的全部音轨。分发给学员时使用独立项目课包，勿将个人笔记或生成中间件打进课堂。

## 小签的项目课

知序主站的学习总览和高项专题提供[在线选课](https://zhixu-pm-longform.lattercroft2.chatgpt.site/)，专题页还可进入[网站宣传片](https://zhixu-pm-longform.lattercroft2.chatgpt.site/#chapter=0)。试着在第 10 章讲义点“小签讲本节”，或从[教材 10.7.2](https://zhixu-pm-longform.lattercroft2.chatgpt.site/#section=10.7.2)进入。片内位置应为 29 分 18 秒左右。浏览器会等你点播放再出声。

媒体放在小签课堂的私有存储中，与主站、[小约的项目课](https://zhixu-pm-route.lattercroft2.chatgpt.site/)各自独立。单独部署主站时，保留现有线上小约入口与图标，并补齐主站原媒体。请勿用缺媒体的 Git 副本直接覆盖在线站点。[在线构建与核验](longform/online/README.md)包含读写分离、恢复说明和两套课程的跳转检查。[成片清单](docs/longform-films.tsv)列出 24 章和宣传片的文件名、片长、帧数、字幕数、字节数及 SHA-256。

## 独立课堂

在另一个终端从仓库根目录启动课堂，主站与独立课堂的静态资源分别保存在 `web/` 和 `classroom/`。

```bash
python3 -m http.server 8001 --bind 127.0.0.1 --directory classroom
```

打开[课堂首页](http://127.0.0.1:8001/)或[动手算](http://127.0.0.1:8001/#lab)。可直接阅读[逐章 Markdown 讲义](信息系统项目管理师/趣味讲义-从入门到精通/讲义/)。听讲前按[独立课堂音轨恢复步骤](Instrucation.md#独立课堂的本地资源)补齐本地音轨。主站中的在线课堂链接沿用原站地址，单独启动的本地课堂使用 8001 端口。

## 验证代码备份

Python 3.11 及以上版本可以直接检查 Git 索引内的路径、大小、媒体特征、部分常见密钥格式、PDF 摘要、字幕顺序和链接。该检查读取即将提交的版本。修改文件后先将预期版本加入暂存区，再做检查。

```bash
python3 -B tools/validation/check_backup.py
python3 -B tools/subtitles/restore_timings.py
```

网页测试使用 Node.js 20 及以上版本，备份时使用 Node.js 24。以下命令只安装工具依赖，不要求复制音轨。动画测试会在内存中抽取每段分镜的中间帧，核对 26 份主课与 1 份加讲的网页数据、分镜和配套字幕。课堂测试模拟浏览器播放事件，验证 429 个教学单元和 35 道交互练习。音轨完整性由媒体脚本独立检查。

```bash
cd tools
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run test:animation
npm run test:classroom
npm run test:route
node route/guide.cjs --check --text
node route/qa-frames.cjs
node rendering/pmpro/deep/testpack.cjs
```

如需重建课程数据包，在 `tools/` 下运行 `python3 -B rendering/pmpro/deep/compress.py`，输出在 `rendering/pmpro/deep/pack/`。脚本会比较 22 张课程表的原始内容与解压内容。仅在有意更新课表时追加 `--install`，该选项会替换网页数据文件。不同压缩器版本可能产生不同的编码结果，以解压后的内容比对为准。

## 恢复随身讲义

在项目根目录运行以下命令。该生成器只使用库内素材，无需媒体、模型或联网。

```bash
python3 -B tools/rendering/pmpro/pocket/make.py
cd tools/rendering/pmpro/pocket
node tests.cjs 高项随身讲义.html file ui
```

打开同目录的 `高项随身讲义.html` 即可独立阅读。生成的 `index.html` 适用于同目录有“讲义”子目录的轻量包。要还原原始轻量包，请使用云端留存的 ZIP，详见[导出清单](docs/local-exports.tsv)。

## 制作工具

使用 [tools/README.md](tools/README.md) 找到渲染、字幕、配音参数和校验入口。成片渲染依赖原始录音和字体。旧制作脚本还可能使用特定的工作路径，启动网站和检查备份均不需要执行这些脚本。发布凭据和用户记录不在仓库中。
