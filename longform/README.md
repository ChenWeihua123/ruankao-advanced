# 小签的项目课

这个目录是独立的 Remotion 电影工程。提供《信息系统项目管理师教程》第 4 版全 24 章课程和知序研习室的 10 分钟宣传片。影片内容基于仓库版本 d8ac7c3。渲染和离线打包都在本目录完成。发布工具和线上版本另见[在线课堂说明](online/README.md)。

## 观看

[在线选课](https://zhixu-pm-longform.lattercroft2.chatgpt.site/) · [宣传片](https://zhixu-pm-longform.lattercroft2.chatgpt.site/#chapter=0) · [第 7 章](https://zhixu-pm-longform.lattercroft2.chatgpt.site/#chapter=7) · [第 10 章关键路径](https://zhixu-pm-longform.lattercroft2.chatgpt.site/#section=10.7.2)

成片包解压后打开「选课.html」，或直接播放「章节」中的 MP4。二维码指向原站点的赶工实验，访问受原站点权限控制。用不了本地网页的浏览器可在解压目录运行下面的命令。

```sh
python3 本机播放.py
```

这个小程序只使用标准库，监听本机回环地址。需要 Python 3.9 或更高版本。换端口时本地播放记录也会换存储空间。手机可直接使用支持 H.264 和 AAC 的视频播放器。

片中「重点 1」至「重点 3」与手册每章三个辨析主题对应。目录中的「案例高频」可直接定位 51 个讲解片段。13 组主题依据 58 条案例分析记录梳理，用于安排复习，不能据此推断命题概率。

想先算一道题再看讲解，可以在选课页开启「遇题暂停」。它会在 1,116 道带倒计时的题目揭晓前留出作答时间。可直接选答案，或者先在纸上推算，再点「核对答案」。点「继续听讲」回到原片。全屏时可退出全屏看作答区，也可用视频的播放键继续。49 道流动图书馆案例从问题讲到决策，保留连贯口播，可另在「自测」中单独练习。此功能默认关闭，直接播放 MP4 时视频始终连续播放。

全套课程的片内时间按小节、章末案例、考点加练、三问快测和回顾分段。印刷页与教材电子页有偏移。第 4 版项目文件的印刷第 332 页对应电子第 347 页。搜索时可以输入「10.7.2」「第 332 页」或「PDF 347」。

- 课程 1,194,924 帧，共 13 小时 49 分 48.5 秒。最短的一章约 14 分 36 秒，最长的一章约 56 分 59 秒。
- 宣传片《找回那一分》18,000 帧，30 帧/秒，整片 600 秒。独立开场剪辑为 450 帧，音尾另作淡出。
- 全部视频 1920 × 1080，逐行 H.264、YUV 4:2:0、AAC 48 kHz。课程为每秒 24 帧与单声道混音。宣传片为每秒 30 帧与立体声混音。均有画面字幕和另存的 UTF-8 SRT。
- 第 1 至 24 章与第 4 版目录一一对应。额外的专业英语和职业道德分别放在第 12、19、24 章。片中的例子是教学改编。历年考情包含旧版时期和考生回忆，归纳只用于分配复习时间，不能当作出题概率。
- 选课页按 2023 版考纲整理 271 项映射，含历年考点、49 个管理过程和 1,165 道片中自测。其中选择 428 道、判断 260 道，可自动核对。另有 83 道考点加练、72 道快测、234 道情境简答、49 道过程案例和 39 道绩效域演算，可先作答再展开依据，直接回到原片。手册第 3 至 26 页每章一页，最后两页是与宣传片同步的赶工实验。

每章三问快测前是一段可独立作答的「考点加练」。每一步先留约五秒看题，再分两次揭示解法。这个环节使用原创配乐、提示音、图示和文字，不加旁白。题设和详细解题笔记在「自测」分类和「目录/13-考点加练.tsv」里。

## 工程包快速开始

完整工程包内含相邻的 `tools/animation` 资源目录、`longform` 工程和定稿混音。压缩包不包含网站、教材 PDF、依赖目录、课堂原音轨、单独的配乐录音或剪辑废稿。所有可重建的镜头使用同一套可编辑矢量绘制函数。

使用 Node.js 22 以上、Python 3.11 以上、FFmpeg / FFprobe、Chromium、Noto Sans CJK SC。Linux 分段渲染需有 `libyuv.so.0`。本次构建采用 Node 24、Python 3.12、React 19.2.4 和 Remotion 4.0.551。安装依赖需要访问 npm 源或使用已有缓存。

```sh
cd longform
npm ci
npm run setup
npm run list -- --browser-executable=/usr/bin/chromium --timeout=240000
npm run studio
```

Studio 默认只启动本地服务。按终端给出的地址打开编辑界面。在已装其他浏览器的位置，请把示例中的可执行文件路径改成实际路径。合成 ID 为 `Ch01` 到 `Ch24` 以及 `Promo`。

仅检出 Git 代码时，混音不随 Git 保存。用已解压的成片包把音轨无损取回，脚本会跳过已有文件、核对 AAC 音频包，再重新生成注册表。也可依次填多个解压目录，或把已有的授权定稿混音按同名放进 `public/mix`。

```sh
python3 scripts/recover-mix.py /absolute/path/to/unpacked-collection
npm run setup
```

`npm run setup` 会从章节脚本重建时间线。若你直接编辑了 `work/plans` 中的时间线，请先把修改归入源稿或另存。只调整镜头的构图、色彩、动效后，运行 `npm run prepare-scenes` 即可。

## 导出与验证

使用标准 Remotion CLI 检查一帧、导出一个片段或完整合成。

```sh
npm run still -- Ch10 work/still.jpg --frame=43748 --browser-executable=/usr/bin/chromium --timeout=240000
npm run render -- Promo work/first15.mp4 --frames=0-449 --browser-executable=/usr/bin/chromium --timeout=240000
npm run render -- Ch07 work/Ch07.mp4 --browser-executable=/usr/bin/chromium --timeout=240000
```

上述命令把渲染等待时间设为 240 秒。Remotion 4.0.551 另有 25 秒的浏览器启动时限。若启动超时，等其他渲染任务结束，或降低并行负载后再运行。较小的机器还可在导出命令末尾加 `--concurrency=1`。

每章定稿混音是单声道。这个版本的 Remotion CLI 会将它复制到左右两路，分段渲染脚本则直接保留单声道 AAC。校对声音时，取标准 CLI 输出的左声道或右声道与成片比较。按等功率方式将两路叠成单声道后，测得的信号幅度可能比原来高约 3 dB。宣传片的混音在两种导出方式下都保留立体声。

标准 CLI 为普通视频导出。要生成带原生章节书签、另存字幕、可断点恢复的分发版本，使用下列流程。单集也可以独立执行。先做一小段检查时，`slice.cjs` 的两个帧参数是左闭右开的区间，该脚本只画画面，合成音轨由 `produce.py` 处理。

```sh
node --expose-gc scripts/slice.cjs Ch07 work/first-2s.mp4 0 48 1920 veryfast 19 2
python3 scripts/produce.py Ch07 Promo
python3 scripts/opener.py
python3 scripts/verify.py Ch07 Promo
```

批量导出 24 章时省略 `produce.py` 的合成 ID。宣传片单独指定 `Promo`。每条分段任务首次运行时，将当次镜头脚本和时间线锁定在 `work/reels/合成ID`，避免渲染途中误用正在编辑的另一版素材。中断后重复原命令，已验证的整段可继续使用。输出和分段所在文件系统需保留足够空间。做新版本时建议复制一份独立的源工程，避免复用上次的锁定镜头和成片。单纯更新混音且总长不变时，可以运行 `python3 scripts/produce.py sync Ch07` 重新封装。

导出最终教材索引、手册和压缩包时，先安装可选的 Python 包，并确保系统有 Poppler 命令行工具与 Noto CJK 字体。手册只嵌入实际使用的字形。

```sh
python3 -m pip install -r requirements-qa.txt
npm run guide
python3 scripts/test-coverage.py
python3 scripts/test-exercises.py
npm run book
python3 scripts/test-paper.py
python3 scripts/verify.py
python3 scripts/test-opener.py
python3 scripts/test-qr.py
python3 scripts/test-local.py
python3 scripts/guide-test.py --full
python3 scripts/materials.py all
python3 scripts/test-volumes.py
```

`verify.py` 检查同名文件、书签、媒体时基、字幕时间和完整解码，结果保存在 `work/production`。相同文件会根据摘要跳过重复解码。设置 `REDO_CHECK=1` 可重新运行。用 `--metadata` 只做快速检查。若修改教材、配音或时间点，请重新听审并核对成片与字幕。字幕和旁白不宜单独改动。

`test-coverage.py` 独立比对教材目录、原有课堂段落、音频剪辑点、片中书签、自测和字幕。若需要复现制作时的完整质检，先做整片解码、逐镜检查和本地转写，再加 `--masters` 检查这些结果与成片是否匹配。

`test-exercises.py` 检查自测题的唯一性、题型、选择项和视频跳转位置。它还根据题面复算第 18 章的 39 组数值，核对另外 85 道计算相关题目，并遍历教材赶工题中不超过既定费用的方案，复核 38 天与 42 天两种目标。改题、调序时请一起更新相应的验算条件。

「选课」还可按画面文字定位。比如第 15 章提到模拟结果的把握时，可以搜索「蒙特卡洛」，直接跳到动画。检索取自镜头采样，题目和答案单独收录在自测区。首次运行 `npm run guide` 时会生成图解文字索引，工程压缩包已附索引，输入未变时无需重算。更新画面并运行 `npm run prepare-scenes` 后再跑 `npm run guide`。要重新采集，可以运行 `node scripts/visual-words.cjs --force`，然后重建选课页。

`test-volumes.py` 会把各个分卷依次解压到临时目录，验证校验值、目录、检索、播放与片尾快测。可以用 `python3 scripts/test-volumes.py --preview 1 5 6 9` 在打包前试播前两辑。这种预检使用临时硬链接，要求成片和工作目录位于同一文件系统。

## 编辑入口

| 位置 | 用途 |
| --- | --- |
| `content/episodes.txt`、`content/recall.txt` | 24 个片头情境、片尾回顾以及 72 道三问快测 |
| `content/fieldwork.txt`、`content/challenges.txt`、`src/field.js` | 考点加练的图形参数、解题笔记、配乐段落、文字时间轴与动画 |
| `content/conditions.txt`、`content/answers.txt` | 选课页和第 13 张目录表中的加练题设与简答。单独做题时，先直接答第一问，再展示完整的解题思路 |
| `content/measurements.txt` | 第 18 章绩效域演算画面的已知条件、提问及其离线练习 |
| `content/library.txt`、`src/library.js` | 流动图书馆的 49 个管理过程案例，沿途标牌随讲解展示现场情况和应对方法 |
| `content/trailer.txt`、`content/hook.json`、`content/website.json` | 宣传片旁白、开场 15 秒和已核对的站内赶工实例 |
| `content/voice-plan.json` | 定稿配音的时间与文字。变更时需同时更新相应混音 |
| `content/handbook.txt`、`content/picks.json` | 每章三个回看点、教材小节和纸笔提示，以及高频主题的镜头索引。修改后先运行 `npm run prepare-scenes` 再运行 `npm run guide` |
| `src/Timeline.jsx`、`src/Root.jsx` | Remotion 时钟、Sequence、Track、画面与声音。注册表自动生成 |
| `src/world.js`、`src/openings.js`、`src/journey.js` | 蓝色书签角色、分层场景、片头、主讲与片尾 |
| `src/board.js`、`src/special.js`、各章节专题文件 | 练习、图表、演算与专题镜头 |
| `src/film.js`、`src/experiment.js`、`src/study.js`、`src/cases.js`、`src/after.js`、`src/close.js`、`src/show.js` | 宣传片角色、实验、学习路径、案例、收尾和分镜调度 |
| `scripts/compose.py`、`scripts/promo.py` | 逐帧编排镜头、字幕、音频决策表、书签和元数据 |
| `scripts/assemble.cjs`、`scripts/prepare.cjs` | 按固定顺序组合绘制函数，注册合成，生成 Node 渲染所用的同一时间线 |
| `guide`、`scripts/atlas.py`、`scripts/guide.py` | 离线选课页、检索、答题、播放列表及目录 |
| `scripts/paper-art.cjs`、`scripts/handbook.py` | 从片中图形生成手册插图，依照成片时码排版 |
| `work/plans` | 已导出的逐镜时间表和教材索引。工程包中已附定稿版 |
| `public/mix` | 定稿混音 Ch01.m4a 至 Ch24.m4a 和 Promo.m4a |

分段渲染通过 Remotion Player 的实际帧时钟驱动 React 组件，把动画画到原生 Canvas，再交给 FFmpeg 编码，按准确帧数拼接。画面文字用中文字体排版。不同系统的字体、浏览器和编码器可能造成细小的字宽、抗锯齿或色彩差异。站点数据是制作时的快照，原站后续变化不影响离线课程。

### 可选的检查和后期工具

- `node scripts/check-scene.cjs`、`node scripts/layout-audit.cjs` 和 `node scripts/actor-audit.cjs` 分别抽查每个镜头的绘制、文字边界和角色与文字的重叠。以实际画面复判候选项。
- `node scripts/proof.cjs Ch10 128,129 .18,.76 480 work/stills/lesson 2` 导出镜头采样图。时间参数在 0 至 1 时按镜头比率解释，大于 1 时按全片秒数解释。
- `node scripts/screen.cjs Ch07 review 384 3 work/stills/encoded` 从编码后的 MP4 抽帧。使用 `reels` 代替 `review` 可核对 3 分钟分段的接缝。
- `python3 scripts/test-frames.py --shots Ch07` 从成片逐镜抽帧，把解码出的画面和新画的 Remotion 帧比较。还会分别检查每道分段接缝两侧的画面。此工具需要 PyAV、NumPy 和分段渲染环境，适合检查同一台机器重新渲染的项目。
- `python3 scripts/test-opener.py` 对照宣传片前 450 帧和单独开场短片，核对画面相似度、旁白与配乐同步、独立淡出和前四条字幕。
- `scripts/extend.py` 和 `scripts/extend-mix.py` 用于制作期间向已核验的初剪加入考点加练。使用初剪版、无损分轨和相应的校验记录，可直接复用未改动的画面与音频包。普通渲染使用上面的完整时间线和定稿混音即可。
- `mix.py`、`score.py`、`splice.py`、`dialogue.py` 记录制作时的原创音频编排与修音方式，只有重新混音才需要相应授权分轨和原始录音。普通渲染只使用定稿混音。
- `speech-audit.py` 是本地语音转写比对工具，另需 sherpa-onnx、pypinyin 和本地 SenseVoice 模型。识别差异只提示人工复听，模型不随工程分发。转写后，`python3 scripts/cue-audit.py --all` 可比较音节与字幕时间，`python3 scripts/listen.py 7 --clips` 可提取第 7 章的候选片段。
- `site-sample.cjs` 与 `link-card.py` 在完整仓库里重新读取站点实验和链接。工程包已附确认过的数据和二维码矩阵，无需运行。若站点地址变化，应在核准目标后重做宣传片尾。
- `revise.py` 是已有分段成片的小范围返修工具。新工程直接渲染定稿画面即可，无需重复返修。

素材来自本项目课程、配套动画、合成旁白与为本片生成的原创音乐。未附教材扫描件。发布、转授权或商业使用前应核对相关内容授权及 [Remotion 许可](https://www.remotion.dev/license)。
