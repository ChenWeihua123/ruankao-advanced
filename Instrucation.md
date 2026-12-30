# 云电脑资源与恢复说明

这份清单对应 2026-12-28 00 时 39 分（UTC）的增量备份。首份快照为 [974d55a](https://github.com/ChenWeihua123/ruankao-advanced/commit/974d55a10de3d18fba51001eaa71163476097254)。完整项目当时位于 `/workspace/ruankao-advanced`。Git 中保留网页、三科讲义、题库、图示、字幕、动画与渲染代码、分镜数据和自编打印练习册。**视频、音轨、配音原件、教材原件仍在原云电脑。** 重新克隆可以打开网页、查资料和做题。播放和下载本地视频还需要补回媒体文件。

## 小约的项目课

2026 年 12 月新增的项目式学习路线独立于下方的原版存档。先看[完整导学](信息系统项目管理师/小约的项目课/README.md)，再按需选择一种方式。

| 用途 | 文件或入口 | 内容 |
| --- | --- | --- |
| 全部成品 | `exports/从这里开始.html` | 在有完整本地文件的电脑上直接打开。可按阶段、教材章或片名查找，另有 18 个压缩包的取用入口 |
| 在线顺序学习 | [项目课](https://zhixu-pm-route.lattercroft2.chatgpt.site/) | [先导片](https://zhixu-pm-route.lattercroft2.chatgpt.site/#welcome)、75 集主线、1 集选修、实作和可导出的个人进度 |
| [三馆项目档案](https://zhixu-pm-route.lattercroft2.chatgpt.site/#logbook/01) | 离线互动课堂的 `index.html#logbook/01`，或工作区的 `exports/三馆项目档案.html` | 每集的决定都能点回正课。工作区单页需与 `小约的项目课` 文件夹保持同级，才能调用影片、导览和手册 |
| [阶段导览](https://zhixu-pm-route.lattercroft2.chatgpt.site/#tour/1) | 全套视频包的 `阶段导览.html`，或在互动课堂分阶段观看 | 10 段无声动画贯穿一条发早的取书提醒。共 75 道衔接问题，可回看对应正课 |
| [全书精学](https://zhixu-pm-route.lattercroft2.chatgpt.site/#mastery) | 网页或离线课堂的首页 | 将正课、逐页动画、练习和实作排成一条路线。答对、看完与实作状态沿用同一份备份。可勾选“连播到练习前”，下一道题出现前自动停下。按章回顾排在本章最后一节正课之后。时间有限时，展开“这次有多少时间？”，按 15、30、45 或 60 分钟安排一组，学完回想一分钟 |
| [按顺序学](https://zhixu-pm-route.lattercroft2.chatgpt.site/#learn) | 网页或离线课堂的首页 | 从最早缺少的正课、课后两题或阶段实作继续。直接点“继续第几集”可续播 |
| [错题复习](https://zhixu-pm-route.lattercroft2.chatgpt.site/#mine/wrong) | 581 道选择题，每个错项各有一段补讲 | 先看所选答案的问题，跟着条件推导，再回原题重答。影片包内的课后两题也有补讲 |
| 离线课堂 | `exports/小约的项目课-离线课堂.zip` | 全部解压后打开 `从这里开始.html` 选课，也可直接用 `index.html`。动画、练习和语音均可在本地运行 |
| 已导出的影片 | `exports/小约的项目课/视频/` | 先导片为 `00.mp4`，再按集号查找 `01.mp4` 至 `76.mp4`。字幕在[字幕目录](信息系统项目管理师/小约的项目课/字幕/) |
| [分步精讲](https://zhixu-pm-route.lattercroft2.chatgpt.site/#details) | `exports/小约的项目课/分步精讲.html` | 覆盖 402 个正文学习项。由页面在本地绘制 487 段无声动画，支持定位讲义段落和分步回看 |
| 分步精讲视频 | `exports/小约的项目课-分步精讲.zip` | 24 部带字幕的无声 MP4，本地目录按教材小节查询，配套“小节与时间.tsv”可定位 1,700 个动作和 487 个全景 |
| 连续放映 | `exports/小约的项目课/按顺序看全套.html` | 从完整视频包打开。按项目推进，逐段看 2,057 个片段。阶段间停下来做手册实作。影片包自带配套动画，可另下载六套短片合集，在本机切换到 MP4。时间表为同目录下的 `全套影片时间表.tsv` |
| [书车结业推演](https://zhixu-pm-route.lattercroft2.chatgpt.site/#fieldwork) | `exports/小约的项目课/书车结业推演.html` | 第 75 集后选做。24 站、48 个判断与每站演示都能离线使用。浏览器保存首次和最近提交，记录与互动课堂分开 |
| 按阶段取用 | `exports/分阶段视频/` | 10 个独立压缩包，先导片随第一阶段、选修随第十阶段提供 |
| 影片合集 | `exports/小约的项目课-全套视频.zip` | ZIP64 包含离线选集页、变式题、概念短片、追问推演、播放列表、视频、SRT、手册和校验码 |
| 变式练习 | `exports/小约的项目课-变式练习.zip` | 每集改一个条件，76 道题分十段无声练习短片。可按题选播、暂停作答、逐步核对 |
| 概念辨析 | `exports/小约的项目课-概念辨析.zip` | 189 段无声字幕短片合为十部影片，可按术语、编号、算式定位。离线课堂也含全部短片 |
| 再问一步 | `exports/小约的项目课-再问一步.zip` | 191 段推演合为十部无声字幕影片。可按问题、教材编号与印刷页定位，逐段试答并核对 |
| 按页推演 | [788 段动画](https://zhixu-pm-route.lattercroft2.chatgpt.site/#pages) | 第 4 版正文逐页配题，按需选看。离线课堂直接进入，全套视频包中打开 `按页推演.html`。使用浏览器实时播放 |
| [细看](https://zhixu-pm-route.lattercroft2.chatgpt.site/#zoom) | 在课本索引中选页码，或直接按章复习 | 788 段无声动画，对应 730 页的全部页内问题。可搜小节号或术语，看完先回答追问，再展开思路。全套视频包在 `按页推演.html` 中提供 |
| 逐步看图 | 在先导片和正课中点“看清这一步”，在配套短片中点“逐步看图”，窄屏点“看图” | 可放大 4 倍、拖动或按字幕回看，点返回保留原进度。单独的 MP4 使用播放器自身的缩放功能 |
| 边看边练 | 网页或离线课堂的正课播放器下方 | 默认关闭。每小节讲完后做一道题，选错可看补讲或回看。开关及答题记录随学习备份转移 |
| [合书回想](https://zhixu-pm-route.lattercroft2.chatgpt.site/#pages/cards) | 按页推演里的“合书回想” | 按阶段、章、集、页码和术语选题。每道先自己想，再展开“核对思路”。点“还想再练”可收进[再练清单](https://zhixu-pm-route.lattercroft2.chatgpt.site/#pages/retry)，与观看状态分开保存 |
| 按页推演视频 | `exports/小约的项目课-按页推演.zip` | 74 部无声 MP4 和同名 SRT。书中页码和正课回看位置在“页码与时间.tsv”中，打开本包 `index.html` 可从问题选播 |
| 章末解题 | [按 24 章看 238 个讲解片段](https://zhixu-pm-route.lattercroft2.chatgpt.site/#exercises) | 用教材题号和印刷页查找。离线课堂在“教材索引”中选“章末解题”，全套视频包中打开 `章末解题.html` |
| 章末解题视频 | `exports/小约的项目课-章末解题.zip` | 24 部无声 MP4、SRT、播放列表和“题号与时间.tsv”。可从本包的 `index.html` 选题并展开教材核对 |
| 49 个过程贯通练习 | [一笔超时预约](https://zhixu-pm-route.lattercroft2.chatgpt.site/#relay) | 可在离线课堂逐段做决定，或解压全套视频包打开 `贯通练习.html` 及其中的 MP4 |
| 打印和勾选 | [44 页学习手册](web/route/workbook.pdf) · [17 页课表](web/route/timetable.pdf) | 试题与解答分开。课表列出 133 次学习的起点、停止位置和各章回顾时间。电子版可勾选另存，课堂链接需联网和访问权限 |

### 怎样选包

- **计划每天学一点**　取“离线课堂”（256 MB），解压后打开 `index.html` 选择“全书精学”。课程带语音、动画和题目，做完实作可以保存答案。换设备前先到“学习记录”导出 JSON，再到新设备的同一页导入。浏览器限制本地保存时，请在关页前导出。
- **用投影连续看**　取“全套视频”（4.64 GB），完整解压后打开 `按顺序看全套.html`。包内有 78 部 MP4，包括先导片、第 01–76 集与贯通练习。另有 1,969 段短片由放映页直接绘制，放映进度单独备份。只需某一阶段的正课，可以单独取对应阶段包。
- **在普通播放器上看全 230 部**　取“全套视频”加“变式练习”“概念辨析”“再问一步”“按页推演”“分步精讲”“章末解题”，共 7 包、约 9.95 GB。解压到七个并列文件夹，主包目录取名 `小约的项目课`，其余目录用压缩包去掉 `.zip` 的名字。若从放映页观看这些文件，勾选“短片优先用 MP4”。先导片和 76 集课程配有中文讲解，其余 153 部视频用字幕讲解。

### 核对成品与恢复语音

[成片清单](docs/route-video.tsv)列出 230 部 MP4（9.99 GB），[包清单](docs/route-packages.tsv)列出 18 份 ZIP（14.77 GB）。两份清单相对于 `exports/`。所有压缩包合计大小包含重复的正课。核对已有本地副本时，在项目根目录运行下列命令。

```bash
python3 -B tools/validation/local_media.py --route-video
python3 -B tools/validation/local_media.py --route-packages
```

转移到另一台电脑时，可借助压缩包内的 `校验码.sha256` 核对解压结果。复制了整个成品目录时，可以在 `exports/` 内运行 `sha256sum -c 交付校验码.sha256`。保留原相对路径。单独的成片和压缩包均不进 Git。

代码副本保留可播放的动画脚本、时间线、字幕、讲义、练习、手册和[音轨清单](docs/route-voice.tsv)。77 个 M4A 不在 Git 里。若要在克隆中恢复语音，先将离线课堂包全部解压，将 `ROUTE_SOURCE` 改成包含 `voice/` 的文件夹。脚本只补缺少的文件，现存文件不匹配时会报错。

```bash
ROUTE_SOURCE="/路径/项目课离线课堂"
python3 -B tools/validation/local_media.py --route --source "$ROUTE_SOURCE"
python3 -B tools/validation/local_media.py --route --source "$ROUTE_SOURCE" --copy
python3 -B tools/validation/local_media.py --route
```

当网络受限时，优先用离线课堂学习阅读、答题和实作。影片合集和阶段包中的 `index.html` 用来选集、按字幕回看、查术语和练习。变式短片与互动课堂的三步推演对应，另含倒计时和答案揭示。它们是同一组练习的两种使用方式。

若只有既有影片，可以直接播放，不需要单独下载音轨。若只有音轨和代码，按[项目课制作说明](tools/route/README.md)重新生成影片。学习记录存放在本浏览器，迁移之前请在课堂的“学习记录”页导出备份。

## 先找哪些文件

| 内容 | 原云电脑位置 | 恢复时的用途 |
| --- | --- | --- |
| 课程成片 | 项目根目录下的 `web/{media,series,solutions,clinic,workshop,evidence}/` | 277 个 MP4，供网页播放器读取 |
| 动画讲师音轨 | `web/{atlas,weave,board,bridge,deep,reading}/` | 158 个 M4A，配合网页动画和字幕 |
| 高项专题成片 | `信息系统项目管理师/高项专题/{全章串讲,图表精讲,过程拆解,绩效推演,考纲跟学,英语精读}/视频/` | 159 个 MP4，用于分章离线观看 |
| 趣味讲义主课 | `信息系统项目管理师/趣味讲义-从入门到精通/视频/` | 26 个 MP4，按教材 24 章和两组大纲补充排列。对应的[讲义](信息系统项目管理师/趣味讲义-从入门到精通/讲义/)和[字幕](信息系统项目管理师/趣味讲义-从入门到精通/字幕/)已入库 |
| 难点加讲 | `信息系统项目管理师/趣味讲义-从入门到精通/加讲/难点加讲.mp4` | 1 个 MP4，时长约 31 分 43 秒，对应原课 33 个单元 |
| 趣味讲义试播 | `信息系统项目管理师/趣味讲义-从入门到精通/先看两节/` | 2 个 MP4，分别讲信息与比特、关键路径与资源优化 |
| 教材原件 | `信息系统项目管理师/信息系统项目管理师第四版.pdf` | 第 4 版教材本地副本，147,949,038 字节。[书目信息](信息系统项目管理师/README.md#备考范围) |
| 离线包 | `/workspace/知序-软考高级研习室-离线版.zip` | 校验时含 436 个 MP4、158 个 M4A，均与原目录逐文件匹配。未含趣味讲义的 29 个视频及官方教材 |
| 随身讲义 | `/workspace/信息系统项目管理师-随身讲义.html` 和 `/workspace/信息系统项目管理师-讲义轻量包.zip` | 独立阅读版和带打印册的轻量包，可从[随身讲义源码](tools/rendering/pmpro/pocket/)继续维护 |
| 打印原稿 | `/workspace/output/pdf/` | 14 份高项独立打印稿。仓库另有 17 份[网页配套的自编 PDF](web/print/)，包括架构和系分 |

[项目媒体明细](docs/local-media.tsv)列出每个文件相对于项目根目录的路径、字节数和 SHA-256。共 465 个 MP4、158 个 M4A 和 1 份教材，文件数包含多种课程版本。音视频合计 3,739,374,515 字节，独立课堂的 27 个音轨另列。[离线导出清单](docs/local-exports.tsv)的路径相对于 `/workspace`。[打印册清单](docs/workbooks.tsv)列出随代码保留的自编练习册。

## 如何恢复已有视频

1. 如只需要做题或读讲义，打开项目根目录的 `index.html` 即可。浏览器的播放进度、错题和笔记需要另行导入。
2. 拿到原云电脑目录或它的完整副本后，在新仓库根目录运行下列命令。将第一行改为旧目录的实际路径。源目录内应该直接看到 `web/` 和 `信息系统项目管理师/`。
3. 第一次运行仅核验。第二次运行只复制缺失项，并对复制内容重新计算 SHA-256。已有同名文件若内容不同，会报告冲突并保留原文件。文件数量较多，建议保留至少 5 GB 可用空间。

```bash
SOURCE=/workspace/ruankao-advanced
python3 tools/validation/local_media.py --source "$SOURCE"
python3 tools/validation/local_media.py --source "$SOURCE" --copy
python3 tools/validation/local_media.py
```

工具使用 Python 3.11 或以上版本。若在原项目上只核验，可使用 `--root "$SOURCE"`。加 `--quick` 只核对大小，加 `--include-book` 才检查或从本地复制自有教材。脚本不会联网、上传或覆盖。

若只有主站离线 ZIP，先解压到空目录，把 `SOURCE` 设为解压后的 `知序-软考高级研习室`。这个版本的离线包可恢复 594 个媒体文件，工具仍会报告 26 个章节视频、两节试播及一节难点加讲缺失。它们保存在原云电脑的“视频”“先看两节”和“加讲”目录。若旧版本校验值和清单不同，请保留两份并先核对版本。

## 独立课堂的本地资源

[独立课堂](classroom/)的网页、图像、动画引擎、讲义数据和分镜均在 Git 中。[音轨清单](docs/classroom-voice.tsv)另列 27 个 M4A，共 256,346,918 字节。音轨路径相对于原云电脑的 `/workspace/sites/zhixu-mg/dist/`，恢复到新副本的 `classroom/`。在新仓库根目录运行下面的命令，先核对，再按需复制。不会覆盖已有文件。

```bash
CLASS_SOURCE=/workspace/sites/zhixu-mg/dist
python3 -B tools/validation/local_media.py --classroom --source "$CLASS_SOURCE"
python3 -B tools/validation/local_media.py --classroom --source "$CLASS_SOURCE" --copy
python3 -B tools/validation/local_media.py --classroom
```

`voice/ch01.m4a` 至 `voice/ch26.m4a` 对应 429 个主课单元。`voice/ch27.m4a` 对应“难点加讲”。仓库保留了它的[字幕](信息系统项目管理师/趣味讲义-从入门到精通/加讲/难点加讲.srt)、[分镜](tools/animation/final/ch27.json)和[课件数据](classroom/more.js)。本次已核对加讲 MP4 和配音文件，课堂首页尚未接入该课件。

原项目的 `信息系统项目管理师/趣味讲义-从入门到精通/` 内有两个导出包，大小和 SHA-256 见[离线导出清单](docs/local-exports.tsv)。原始[章节目录](信息系统项目管理师/趣味讲义-从入门到精通/README.md)和讲义中的 ZIP、MP4 链接供完整的本地资料目录使用，GitHub 上只保留文件清单。

- `离线课堂.zip` 可以恢复前 26 个音轨，已逐个核对与原件一致。解压后将上方的 `CLASS_SOURCE` 改为含 `voice/` 的目录。脚本会报告仍缺少第 27 个音轨。压缩包中的 `motion.js` 版本较早，保留 Git 中的新版即可。
- `全书讲义与字幕.zip` 包含导出时的文档和字幕。解压后的章节文件可以通过[原始校验表](信息系统项目管理师/趣味讲义-从入门到精通/SHA256SUMS.txt)核对。校验表还列出了本地视频及压缩包，仅含代码的克隆不能通过全套文件校验。

## 如何找到配音和制作材料

[制作目录清单](docs/local-production.tsv)按目录和扩展名汇总音视频、模型、字体与配音附属文件。路径相对于 `/workspace/scratch`，通配符代表同类工作目录。部分记录是硬链接或不同编码版本，字节数不能直接当作独占磁盘空间。课程仍在制作，清单只反映采集当时的文件。

| 路径 | 本地内容 | 仓库中对应的可编辑材料 |
| --- | --- | --- |
| `mg/takes/`、`mg/draft/`、`mg/final/` | 趣味讲义配音、配套 DAT、混音、渲染草稿 | [分镜、字幕、台词与剪辑参数](tools/animation/) |
| `mg/qa/listen/`、`mg/clips-save/` | 试听片段、临时渲染分段与恢复信息，可能随制作进度变化 | [文字时间表](tools/subtitles/timings/)与[逐章分镜](docs/mg-scenes.md) |
| `mg/fonts/` | 中文字体，渲染时使用 SC-Regular 和 SC-Bold | [字体准备脚本](tools/animation/fonts/zh.py) |
| `pmpro/sound/takes/`、`pmpro/work/` | 高项录音、配套 DAT、147 节基础课的混音 | [高项制作程序](tools/rendering/pmpro/) |
| `pmpro/{clinic,exercise,solutions,trial,charts,weave,board,bridge,deep,terms}/` | 各课程的音轨、合成片、预览片和中间件 | 同名程序目录中的讲稿、题目、时间轴和渲染配置 |
| `audio/takes/`、`audio/tracks/`、`novocal/` | 三科基础微课的语音、混音和无声画面 | [字幕与混音](tools/subtitles/audio/)及[基础动画](tools/rendering/video/) |
| `audio/model.int8.onnx`、`audio/tokens.txt`、`asr/`、`asr-core/` | 语音时间校对模型、词表、环境依赖 | [语音核验程序](tools/animation/voice.py)与[复原时间表](tools/subtitles/) |

原音色服务的授权、原始音频、配套 DAT 与本地模型无法从字幕重建。请成对保留同名 WAV 与 DAT。恢复制作环境时优先保留原目录。不要用本仓库内容直接覆盖正在使用的工作目录。

## 其余未提交资料

- 本地参考资料与教材抽取文本存放在 `/workspace/scratch/{pm,arch,sa,sets,more,research}/` 等目录。原始试卷、外部资料、教材 OCR、`pmpro/bridge/idx*.json`、`pmpro/charts/lines.json` 和 `pmpro/weave/raw.json` 均不随代码发布。备考站保留目录、出处、考点整理和原创练习。
- 网站发布工作区在 `/workspace/sites/ke-du/` 和 `/workspace/sites/zhixu-mg/`。站点授权、历史构建归档、部署凭据、原始附件、会话缓存、安装包和本机调试日志不在 Git 中。仓库权限与已发布站点的访问权限分别管理。
- 学习记录、错题、草稿和笔记存放于当前浏览器，站点使用 `zhixu-study-v1`。请在原浏览器的“学习设置”选择“导出备份”，将 JSON 单独保存。导入会替换新浏览器中已有的学习记录。
- 独立课堂使用单独的浏览器存储项 `zx-mg-class-v1`，可在“学习记录”中导出 `知序-趣味讲义-学习记录.json` 和 `我的高项笔记.md`。单节导出的 Markdown 也可能包含个人笔记。请将个人导出文件放在仓库外或 `private/` 目录。
- 原云电脑被回收时，清单本身不能还原遗失的字节。离线 ZIP 与原件位于同一个工作区，也会受到同一环境故障影响。

[返回资料首页](README.md) · [启动与验证](DEPLOYMENT.md) · [备份范围和维护说明](docs/README.md)
