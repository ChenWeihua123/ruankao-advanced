# 小约的项目课 · 制作与验收

[学习入口](../../web/route/index.html) · [逐集导学](../../信息系统项目管理师/小约的项目课/README.md) · [分镜写法](lessons/README.md) · [媒体恢复](../../Instrucation.md#小约的项目课) · [动画规范](../../AGENTS.md)

## 课程怎样组成

先从晚高峰排队的实际问题出发，让读者、馆员和项目经理一起界定成功。再从授权、范围走到工期、预算、技术、团队和风险。试运行之后用实测数据判断变更与验收，最后独立复盘。第 01–75 集构成主线，第 76 集补充大纲中的职业道德和英语。

每个知识对象随小约移动，画面的上方标签说明动作及原因，片尾拉远看全景。网页和成片根据同一份时间线绘制。讲义、术语辨析和随堂题可以展开阅读。逐集变式题在提交后用新的三步动画说明条件改变的影响。阶段实作要求学员先写下自己的决定，再逐项核对。

| 修改范围 | 原始输入与处理 | 生成物 |
| --- | --- | --- |
| 先导片 | [练习与分镜](welcome.txt)、[音轨组装](welcome.py)、[道具](../../web/route/welcome-art.js) | [00 号时间线](../../web/route/films/00.js)独立于 76 集主线和选修，从十个导学场景进入正课 |
| 全书与路线 | [教材课程数据](../rendering/pmpro/deep/plain/)、[编号展开](plan.cjs)、[学习路线](itinerary.txt)、[全景道具](recaps.txt) | 10 个学习阶段及 1 集选修 |
| 分镜与讲解 | [分镜](lessons/)、[各章实作场景](workshop.txt)、[讲解细节](depth.cjs)、[标注](focus.txt)、[步骤节奏](beats.txt) | 时间线中的镜头、动作、图表、计算与讲解 |
| 播放 | [动画绘制](../../web/route/movie.js)、[播放器](../../web/route/player.js)、[页面](../../web/route/course.js) | [每集时间线](../../web/route/films/)与本地编码的视频 |
| 讲义与检索 | [索引生成](compile.cjs)、[术语源稿](terms.txt)、[术语索引](terms.cjs) | [讲义](../../web/route/notes/)、章节、页码、大纲、字幕和讲义正文检索 |
| 概念辨析 | [问题与分镜](concepts.txt)、[组装脚本](concepts.cjs)、[算式绘图](../../web/route/lens-art.js)、[短片页](../../web/route/lens.js) | [189 段、557 步](../../信息系统项目管理师/小约的项目课/概念辨析短片.md)，537 个术语各有对应的动画步骤 |
| 再问一步 | [情境、图解与追问](cases.txt)、[短片时间线](cases.cjs)、[计算图解](../../web/route/case-art.js) | [191 段、652 步](../../信息系统项目管理师/小约的项目课/再问一步.md)，对应教材每一节 |
| 章末解题 | [三步动作](checkpoints.txt)、[组装与定位](checkpoints.cjs)、[取景](../../web/route/checkpoint-art.js) | [按教材题号复习](../../信息系统项目管理师/小约的项目课/章末解题.md)，24 章、238 段 |
| 按页推演 | [分镜](pages.txt)、[作图数据](page-art.txt)、[组装脚本](pages.cjs)、[取景与计算](../../web/route/page-art.js) | [正文 730 页](../../信息系统项目管理师/小约的项目课/按页找课.md)共 788 段、2,364 步 |
| 分步精讲 | [24 章分镜](explain/)、[动画时间线](explain.cjs)、[图解动作](../../web/route/explain-art.js) | [487 段](../../web/route/index.html#details)，1,700 步，每一段正文细讲都能定位到动画 |
| 练习 | [本集一问](questions.txt)、[变式题](changes.txt)、[变式时间线](transfer.cjs)、[阶段任务](../../web/route/practice.js) | 581 道选择题、10 份实作和[可导出记录](../../web/route/notebook.js) |
| 导学与纸质资料 | [导学](guide.cjs)、[手册插图](workbook.cjs)、[手册组版](workbook.py) | [教材对照](../../信息系统项目管理师/小约的项目课/教材内容对照表.md)、[阅读指南](../../信息系统项目管理师/小约的项目课/README.md)、[手册](../../web/route/workbook.pdf) |
| 交付 | [编码](render.cjs)、[验片](verify.cjs)、[分阶段练习](drills.cjs)、[辨析短片](shorts.cjs)、[追问推演](cases-video.cjs)、[压缩与验证](package.py) | 先导片、76 集正课与选修、1 部贯通练习、10 部独立练习、10 部辨析合集、10 部追问合集、74 部按页推演、24 部分步精讲、24 部章末解题、全套放映页、字幕、选集页和校验码 |

第 4 版的 24 章含 144 节、398 个三级子节。有子节的节按子节计，没有子节的节按整节计，共 402 个正文学习项。另计 24 组章末习题、3 项大纲补充、导入和毕业推演 4 段，共 433 段。每集再有一个结尾全景，MP4 内共 509 个章节标记。索引中的页码均为正文印刷页码。课程是讲解、举例与演练，材料不含教材扫描页。

## 全书精学

[全书精学](../../web/route/index.html#mastery) 使用现有进度按集安排 2,639 步。75 集正课后分别做情境题、看辨析、追问、逐页练习和分步精讲、换条件再答、动手推演。第 76 集配套的一段辨析和五道题随选修一起单列。第 59 集后穿插 11 段过程贯通练习，另按阶段交十份实作。24 章的练习、练习页推演和章末解题汇总在对应章节最后一次授课之后。观看状态与答题结果分开计算，播放解题不代表独立答对。“按教材查缺”按章列出正课、辨析与追问、按页推演、分步精讲、随堂题、章末解题六项，各自从第一个空缺继续。跨章正课出现在涉及的各章，总进度只计一次。

“这次有多少时间？”可安排 15、30、45 或 60 分钟。先看预计学到哪儿，再点“按计划开始”。关掉页面后可以继续本次计划，最后一步留一分钟回想。若本次看过按页推演，先做其中一道回想题，优先复习标过“还想再练”的题。取消计划不会清空已学记录。按原速整段计算，作答额外预留时间。拟定时从全书首次缺项开始，按序跳过已完成项，在本阶段内优先停在问答或一组学习的结尾。单条内容过长时保留整条并提示可暂停。时间是估计值，用户可自行调整。恢复计划后不会因为提前答对几道题就自动延长计划。

在同一处选择时长后，展开“剩余课表”，查看尚未完成的阶段、实作与章末题。课堂用原有的停止规则依次安排所有待学步骤，换时长不写入学习记录。读到哪一条就从那一条继续，答错或补学后再估算。每次 30 分钟从头学约需 [133 次](../../docs/route-timetable.md)。离线课堂附“半小时课表.md”，链接直接打开同目录的课堂。

`node tools/route/timetable.cjs` 读取已发布的课表、讲义、镜头和练习来生成半小时课表。加 `--check` 可核对生成结果，逐条检查 426 处教材讲解与页内练习的对应、分步精讲动作数、按页推演和细看、章末题与阶段实作的先后顺序，并从空进度模拟四档时长。

“连播到练习前”默认关闭，在精学页和有下一段的短片下方都可以设置。只在同组内按序接播概念辨析、再问一步、按页推演与分步精讲，跳过看完的片段，沿用上一段的倍速。遇到答题就停，即使已经答对。限时计划还会在本次最后一步停下。只在片尾显示下一段提示，留 3 秒决定是否继续。点“先停在这里”、拖动进度、打开搜索、切换标签页或离开窗口会取消接播。标记看完不触发连播。

`node tools/route/testweb.cjs --flow` 检查全表的 1,227 处衔接和 427 个停止点，模拟八种衔接和暂停操作。加 `--full` 会在浏览器模拟环境按组逐段播放到片尾，并核对每段完成后的记录。

[顺序表](../../web/route/mastery.js) 由各课原始条目生成。入口 `#focus/study/185/6.2.1` 对应普通课堂的 `#study/185/6.2.1`。离开精学继续普通看片时，恢复原来设置的连续播放。全书精学只用于在线课堂和离线课堂 ZIP，独立 MP4 可以自行选择播放顺序。

`node --expose-gc tools/route/testweb.cjs --mastery --full` 验证每一个入口和前后步骤，跨章、阶段衔接，选修、已学和跳过的处理，题目订正、推演改条件及导入旧备份。省略 `--full` 检查整份顺序表和代表性的交互。

运行 `node tools/route/testweb.cjs --play` 可单测入口、选集、倍速、继续观看及搜索结果定位，含细看和结业推演的直达链接。

## 三馆项目档案

从 `#logbook/01` 逐集查看，或在正课下方展开对应记录。每条记录从一集的一个知识点切入，交代谁提出了什么问题、如何处理、后续哪一集会用到这个结果。第 75 集通向结业推演，第 76 集由选修入口单独进入。记录名是教学示例。遇到独立数据时，提示跟着字幕出现，跳过或看完例题后复位。

`logbook.txt` 的普通行对应 76 集，带加号的行用首尾字幕的序号与起始文字定位。这些行只读已发布的影片和检索表。要改提示，更新文本后执行以下检查。

```sh
node tools/route/logbook.cjs
node tools/route/logbook.cjs --check
node tools/route/testlogbook.cjs
node --expose-gc tools/route/testweb.cjs --logbook --full
```

离线互动课堂自带档案。全套资料还通过 `start.logbook` 生成一份同级的 `三馆项目档案.html`，与 `小约的项目课` 文件夹配合使用。页面内嵌数据和样式，不请求远程资源，不改动学习进度。浏览器测试覆盖全部决策记录、40 段提示和跨文件定位。

## 十段阶段导览

从[取书提醒](../../web/route/index.html#tour/1)追到新馆复用。每一段先看到上阶段留下的难题，跟随小约完成三至四个动作，再到全景观察因果关系。学习页按这些动作组织 75 个衔接问题，展开参考思路，或点时间从对应正课镜头回看。导览和阶段实作各用独立情境数据。

[导览原稿](overview.txt)里 `@` 是一段的开头，`>` 是一个动作，后接集号、正课知识项和衔接问题。每集在[参考思路](overview-answers.txt)里按编号对应一条解答。修改后重新编译，保证正课镜头、逐集问题、选择阶段与学习手册页码一一对应。短片总计 10,691 帧、7 分 25 秒，默认使用播放器现场绘制。独立的[影片包入口](overview.html)不依赖存储或网络。

```bash
node tools/route/overview.cjs
node tools/route/testoverview.cjs --full
node tools/route/testoverview.cjs --proof
node tools/route/testweb.cjs --overview --full
node tools/route/testoffline.cjs --overview
```

抽帧图在 `tools/local/route/proofs/tour-1.jpg` 和 `tour-2.jpg`。覆盖 32 处场景、10 处全景和各段片头示例。

## 顺序学习

首页保留直接续看，另可从 [按顺序学](../../web/route/index.html#learn) 查看当前进度。每集分为观看、本集一问、换个条件，每个阶段再做一份实作。未观看、两题中的第一项未完成、实作未完成依次给出建议。选修、随堂题、短片单独记录。仅在提交新答案后更新正确性，导入时按当前题库重新验证。

`node tools/route/testweb.cjs --learn --full` 逐个验证 235 个断点，另查跳集、旧记录恢复、看完后订正与完成。没有 Canvas 或 Path2D 的播放器会按同一条时间线逐帧绘制 SVG。

## 使用已有发布数据

下面的命令都从仓库根目录执行。静态课堂不依赖 Node.js。开发和测试需要 Node.js 20 以上、npm、Python 3.11 以上，影片生产还需要带 libx264 的 FFmpeg、ffprobe、Noto Sans CJK Regular 和 Bold。制作字体时使用 Python 的 fonttools，脚本读取 Debian 系统字体目录。

```bash
npm --prefix tools ci
(cd tools/animation && python3 -B fonts/zh.py)
node tools/route/plan.cjs
node tools/route/story.cjs
ROUTE_RELEASE=1 node tools/route/guide.cjs --check --text
npm --prefix tools run test:route
```

`ROUTE_RELEASE=1` 指定使用已发布的逐集时间线，避免本地试制文件干扰。音频原件、识别模型、剪辑缓存、原书和视频留在 Git 外。没有语音文件也能核对课程、目录、字幕、题库与网页。恢复语音时，在下一段把路径改成解压后的离线课堂目录，应能看到 `voice/01.m4a`。

```bash
ROUTE_SOURCE="/路径/解压后的离线课堂"
python3 -B tools/validation/local_media.py --route --source "$ROUTE_SOURCE"
python3 -B tools/validation/local_media.py --route --source "$ROUTE_SOURCE" --copy
python3 -B tools/validation/local_media.py --route
ROUTE_RELEASE=1 node tools/route/guide.cjs --check
```

[语音摘要](../../docs/route-voice.tsv)逐条列出先导片和 76 集的 77 个 M4A 的 SHA-256 和字节数。复制命令只补齐缺项，已存在但摘要不同的文件需要先核对。发布版所有影片可以从这组音频和仓库内时间线重新渲染。

课堂和离线影片目录用[同一个短片播放器](../../web/route/lens.js)，在每集内按概念辨析、再问一步、回到两道题的顺序学习。只在播放到结尾或手动确认时记录短片看完，点步骤、查术语或拖动滑块不会写入。勾选连播仅限本集。网页版学习记录的 `clips` 字段以完整短片路径作为键，导入旧记录时默认为空。离线影片的进度按包保存。

```bash
node tools/route/testweb.cjs --welcome
node tools/route/testweb.cjs --sequence
node tools/route/testoffline.cjs --sequence
```

## 导出和检查正课

```bash
export ROUTE_RELEASE=1
node tools/route/render.cjs frames 01 0 4.5 32.6
node tools/route/render.cjs sheet 00
node tools/route/render.cjs sheet 01
node tools/route/qa-frames.cjs
node --expose-gc tools/route/render.cjs export 01
node --expose-gc tools/route/verify.cjs 01
```

`frames` 的最后几个数字为秒，`sheet` 提供抽样拼图。图片保存在 `tools/local/route/proofs/`。检查主角、动作、箭头方向、中文标签、转场和字幕安全区。静音时仍应能顺着动作说明原因。使用以下命令处理全套。

```bash
ROUTE_RELEASE=1 node --expose-gc tools/route/render.cjs export
node --expose-gc tools/route/verify.cjs
```

输出目录为 `exports/小约的项目课/视频/`。默认 1920×1080、24 帧每秒、H.264 High、BT.709、AAC 单声道。每集带章节标记与画面内中文字幕，独立的 [SRT](../../信息系统项目管理师/小约的项目课/字幕/) 可检索。默认复用指纹与摘要都匹配的成片。编码未结束时可以使用 `verify.cjs --ready` 仅检查已有影片。指定 `--fresh` 可忽略本地验片报告。

先导片编号为 `00`。首次进入 `#welcome`，点阶段名即可回看对应的演示。`#welcome/4` 直接定位第 4 阶段。点集号转入正课。导学片长 2 分 39 秒，未计入 76 集的时长、进度或题库。完整影片包和阶段一都含 `视频/00.mp4` 与 `字幕/00.srt`。使用 `render.cjs export 00`、`verify.cjs 00` 可单独制作与验收。

验片检查每帧能否解码、异常亮度及连续静止画面，核对音频解码结果与原 M4A、字幕时序、章节起止、帧率和时长。每条字幕中点、动作和转场等关键帧还会与相同时间的课程绘图做像素比较。报告写入 `tools/local/route/verified/`。不同平台和 FFmpeg 版本可能产生字节不同的成片，请先看本次验片结果。

使用 [成片抽帧](proof-exports.cjs) 直接检查最终 MP4 的小屏效果。按每部影片的时间线取三帧，包括讲解、图示和收束。先核对 SHA-256 与总帧数，再核对 FFmpeg 解码的显示时间戳。每组最多七部，缩至 384 × 216 后写入 `tools/local/route/proofs/mp4-*.jpg`，图片下方标出从零开始的帧号。全量模式核对 230 部。`--plan` 在导出前检查每部有三个互异且有效的抽帧点。分批制作时可用 `--ready` 只取已有验片报告的文件。

```bash
node tools/route/proof-exports.cjs all --plan
node tools/route/proof-exports.cjs main 22 66
node --expose-gc tools/route/proof-exports.cjs all --ready
```

## 独立变式练习

```bash
node tools/route/drills.cjs proof 01 23 60 76
node --expose-gc tools/route/drills.cjs export
node --expose-gc tools/route/drills.cjs check
python3 -B tools/route/package.py drills
python3 -B tools/route/package.py drills --check
```

练习由相同的 76 个变式题生成。按十个学习阶段制作无声字幕版 MP4，阶段十的最后一题为选修。读题倒计时按字数变化，答案揭示后有三步推演及总结全景。独立练习共约 58 分 43 秒，其中约 30 分钟是互动课堂已有的推演，勿把两项重复相加。按题定位的[本地页](drills.html)与字幕均按实际帧号换算。导出时逐帧检查，使用 `recheck` 可重新解码。单独制作某个阶段可在 `export` 后追加阶段号。

## 概念辨析短片

[189 段短片](../../信息系统项目管理师/小约的项目课/概念辨析短片.md)按正课顺序分组。每段先给出问题，再跟随小约走完二至五步，最后展示全景。537 个术语沿用术语表的编号，20 个过渡步骤补足题设、比较或推算。课堂使用各段自己的时间轴，视频包把同阶段短片按顺序合并为一个 MP4，共 1 小时 49 分 44 秒。[离线目录](shorts.html)把术语查找结果换算为文件内的时间点。

```bash
node tools/route/concepts.cjs --check
node tools/route/shorts.cjs proof 001 144 182
node --expose-gc tools/route/shorts.cjs export
node --expose-gc tools/route/shorts.cjs check
python3 -B tools/route/package.py shorts
python3 -B tools/route/package.py shorts --check
```

[编码与验片](silent.cjs)供变式题、概念短片及追问共用。均为无声字幕版，每秒 24 帧。单阶段可传入编号，如 `shorts.cjs export 2`。强制复核使用 `recheck`。检查片长、章节、画面连续性、全景、中文与算式，时间和字幕由同一帧号生成。正课、变式、概念短片与追问分别计时，课堂和视频包中的对应内容相同。

## 再问一步

[191 段推演](../../信息系统项目管理师/小约的项目课/再问一步.md)覆盖第四版 144 节。各节按实际讲授位置映射到第 01–74 集，同一节分散在不同集时有各自的提问。共 158 组集号与节号配对，含 24 组章末练习。短片合计 1 小时 51 分 47 秒，学员可在 252 处专门图解完成后暂停核算。每段配一道可自行核对的追问。

[分镜](cases.txt)每段以教材编号、印刷页、全景关系、问题和结论开头。中间列出动作、标题、因果、小标签、字幕和可选绘图参数，末尾附追问与解释。修改时先运行 `node tools/route/cases.cjs`，再核查绘图位置、字体、例题和导学。保留旧的片段编号，以便已分享的地址继续可用。比如 `#case/188/3` 表示第 188 段的第三步。

```bash
node tools/route/cases.cjs --check
node tools/route/proof-cases.cjs examples
node tools/route/proof-cases.cjs diagrams assign cash mst regret
node tools/route/testcases.cjs
node --expose-gc tools/route/cases-video.cjs export
node --expose-gc tools/route/cases-video.cjs check
python3 -B tools/route/package.py cases
python3 -B tools/route/package.py cases --check
```

[独立复算](testcases.cjs)覆盖现金流、赶工、挣值、运输、指派、资源分配和决策等例题。第四版第 639 页现金流题同时标注参考选项 A 与根据表中数值求得的约 25.79%。独立短片的练习与说明随离线目录提供，纯 MP4 不记录答题结果。

## 动手推演

主线第 01–75 集各有一个可改条件的练习。[场景和计算](../../web/route/lab-scenes.js)、[图形](../../web/route/lab-art.js)与[交互](../../web/route/lab.js)在浏览器里按实际条件生成。共 22,574 种有效输入组合。每题先判断再看三步无声动画，最后拉远并显示结论。每个练习只保留最后一次判断。改条件以后可并排比较。第 76 集为选修，没有附加练习。

从 `#lab` 按阶段查找，从 `#lab/23` 直接进入一题。末尾附上用逗号分隔的整数可定位到同一组条件，例如 `#lab/23/6,2`。利率例题在内部以基点保存，界面按百分比输入。旧备份可以直接读取。课堂进度与动手推演分别记录。

```sh
node tools/route/testlab.cjs
node tools/route/testlab.cjs --all
node tools/route/testweb.cjs --lab --full
node tools/route/testoffline.cjs --lab
```

首项核验所有条件、逐条复算并检查代表性镜头与转场。第二项额外对每组条件分别抽查三个动作与全景。后两项检查课堂与完整 MP4 包内的[离线页面](lab.html)。动手推演随离线课堂和主线合集提供，单个视频文件本身不含互动控件。

## 书车结业推演

第 75 集之后可从[结业推演](../../web/route/index.html#fieldwork)进入周末书车项目。六幕各四站，每站对应一个不同的教材章。先完成两个判断，再看片段和解析，最后改变条件口述理由。根据首次和最近提交分别计算成绩。课程备份只读取两个有效答案对和一个看完标记。原课堂的学习进度与精学计划不变。

[分镜和选项](fieldwork.txt)每站一组。组内包含背景、两个问题、六条选项反馈、三个动作与一组追问。[绘图程序](../../web/route/fieldwork-art.js)画出 57 处情境图解，另 15 处复用正课的实物动作。24 段动画共 23,224 帧，在[交互页](../../web/route/fieldwork.js)和[离线页](fieldwork.html)中直接播放。全套影片的 2,057 段放映和 MP4 时长不含这组互动演示。

```sh
node tools/route/fieldwork.cjs --check
node tools/route/testfieldwork.cjs --full
node tools/route/testfieldwork.cjs --proof
node tools/route/testweb.cjs --fieldwork --full
node tools/route/testoffline.cjs --fieldwork
```

修改分镜后运行 `node tools/route/fieldwork.cjs`。校验程序复算金额、工期、概率、比率及最优组合。六张抽帧图写入 `tools/local/route/proofs/field-1.jpg` 至 `field-6.jpg`。互动课堂和全套影片需重新打包，分阶段影片保持原样。

## 逐步看图

在先导片和第 01–76 集的播放栏点“看清这一步”，窄屏点“看图”，也可按 V。进入时暂停，查看这一刻的图。用方向键或选单换镜，点字幕选中一句并查看它的画面。放大后可以触摸滑动、拖动或在图上按方向键。点“返回”保留原来停下的时间，点播放才从所选开头继续。

[停读分镜](../../web/route/still.js)从原始时间线取片头、动作、小节全景、图表及结尾回看。合计 3,491 镜。配套的 [CSS](../../web/route/still.css) 将图表条目和字幕排在放大图旁，窄屏时移到图下。画面直接用[正课画笔](../../web/route/movie.js)重绘，禁用转场翻页和画内字幕。39 道绩效域试算题在题干处停下时折叠演算与结论。该功能随网页和离线课堂交付。

12 类配套短片也可逐步看图。选取阶段导览、概念辨析、再问一步、按页推演、细看、分步精讲、章末解题、过程贯通、书车结业、错题补讲、变式题和动手推演后，点播放器里的“逐步看图”。用“动手推演”的初始条件统计，4,039 段共 18,722 镜、5,991 处特写和 23,126 句字幕。改条件时按本次试算重画。尚未提交判断时不展示答案动画。变式题与正课在同一页，点变式题自己的“看图”即可。直接打开独立 MP4 时，使用播放器自身的缩放和进度条。

[短片播放器](../../web/route/lens.js)和[离线影片适配器](pages-media.js)共用一份分镜。短片从首个动作开始时不加片头，片尾全景只占一项。MP4 合辑按片段内时间查图，选择播放时再加上整部影片中的起点。即便 Canvas 不可用，仍可用 SVG 逐步查看。更新停读脚本或样式后，也要重新打包正课、阶段包、按页推演、章末解题与分步精讲。

```bash
node tools/route/teststill.cjs --full
node tools/route/testweb.cjs --still --full
node tools/route/testclipstill.cjs --full
node tools/route/testweb.cjs --clip-still
```

先导和正课按半开区间核对全部 9,077 句字幕、每一步的文本与图形，检查各镜代表帧、字幕中点和试算结论。短片另核对 41,848 个画面，逐项检查 5,991 处特写是否应用各自的绘图方法。界面测试从播放器点入，核对上下步、字幕时间、答题暂停、全屏、关闭与离开页面后的状态。

## 边看边练

[播放器](../../web/route/player.js)下方的开关默认关闭。打开后只在正常播放越过[随堂题暂停点](../../web/route/in-film.js)时停下。每题设在下一小节或总览开始前 0.7 秒，全部附加图表和最后一句旁白均已放完。拖动进度、点字幕或用方向键跳过不会触发答题。第 00 集先导片和第 75 集结业回看没有随堂题，不显示此开关。

- 第 01–74 集共 426 题，第 76 集另有 3 题。选错后可按实际选项看补讲，再返回解析或重答。跳过或看完补讲均不会替学员提交答案。点“回看本节”会从本节开头重新播放，未答对的题将再次出现。
- 记录只用讲义里的 `u/小节号`，正确答案与全书精学同步。已答对的题不会再自动弹出。开关写入本机偏好，导出、导入时只接受布尔值。普通 MP4 无此功能。
- `node tools/route/testinfilm.cjs` 逐题核对时点、内容与两个错项。`node --expose-gc tools/route/testweb.cjs --in-film --full` 逐集重放、提交、订正并检查记录。快速复测时可去掉 `--full`。

## 错题补讲

76 道本集一问、76 道换条件练习和 429 道随堂题一共有 581 题。每题有两个错项，分别对应一段动画。答错后先解释这次误选，再让学员回到题设核对一个条件，看图推导之后才把正确判断带回原题。每段 23–37 秒，重答才改变答题记录。574 题另有同集的概念、案例或按页推演可继续看。

[错项对照](mistakes.txt)按题号和选项全文匹配个人选择，[分镜](repair.txt)分别定义两种误区、查证动作、判断、结论和图解数据，[查证与结论](challenge.txt)写明先查什么、如何推导。更改选项或答案后要重新核对这三处。执行 `node tools/route/mistakes.cjs` 生成 `web/route/mistakes.js`，同时验证关联短片属于同一集。

[图解](../../web/route/repair-art.js)与主课使用相同角色和运镜。短片按实际错项即时绘制，无声、带字幕和逐步文字。离线课堂收录全部分支，MP4 合集和分阶段的 `index.html` 只嵌入各自所含课后两题的补讲，供直接解压播放。另列的 MP4、时长和集数不含这些交互短片。

```bash
node tools/route/testmistakes.cjs
node tools/route/proof-repairs.cjs --check
node tools/route/proof-repairs.cjs e/01 e/01:1 v/60 u/21.2.7
node tools/route/testweb.cjs --repair --full
node tools/route/testoffline.cjs --repairs
```

按题号选取分镜，后缀 `:1` 选第二个错项。测试会查错项、正确选项、字幕时序、数值画面、同集回看和本地记录。`--full` 会打开所有分支，默认网页测试抽查首尾及中间场景。

## 章末解题

[按题号查找](../../信息系统项目管理师/小约的项目课/章末解题.md)覆盖第 4 版 24 章已有的 238 项练习核对。按选择、判断、思考、问答、简答和案例归类，部分多空题和案例分几段。题号对应教材原题，影片用自主设计的提问和例子讲解。页码按题干或案例小问起始页，避免把有些跨页题定位到选项或题解。讲义段落使用完整标题匹配的编号生成链接。

- `#exercises` 按章、题型和页码筛选。`#solve/10/15` 表示第 10 章内的第 15 段，页面再标出书中题号。
- [逐题分镜](checkpoints.txt)分别给出开场问题、三步原因与字幕、全景结论与图示。[编译](checkpoints.cjs)沿用正课动作、标签和五种因果关系。[图解](../../web/route/checkpoint-art.js)补充计时、提前量、重叠和多路径压缩动画。
- [课堂界面](../../web/route/checkpoints.js)支持暂停、窄屏字幕、放大图示、教材核对与原讲义定位。连续播放到本章末尾停止。按章和章内序号记录观看状态，导入旧记录时保持原正课进度。
- 238 段共 714 步、284 幅专用图，179,935 帧，按 24 帧每秒约 2 小时 4 分 57 秒。[独立播放器](checkpoints.html)既可随全套视频在本地绘制，也可按教材 24 章直接读取独立 MP4。每道题的第一帧为关键帧，同包有 SRT、播放列表和逐步定位表。

```bash
node tools/route/checkpoints.cjs --check
node tools/route/testcheckpoints.cjs
node tools/route/testcheckpoints.cjs --proof 10-06 10-14 10-15 21-03
node tools/route/testweb.cjs --exercises --full
node tools/route/testpagesmedia.cjs --exercises --canvas --full
node tools/route/testpagesmedia.cjs --exercises --full
node --expose-gc tools/route/checkpoints-video.cjs export
node --expose-gc tools/route/checkpoints-video.cjs check
python3 -B tools/route/package.py exercises
python3 -B tools/route/package.py exercises --check
```

[独立核算](testcheckpoints.cjs)复核四条赶工路径、最小增费、现金流、线性约束与上界、最小生成树和后悔值。使用 `node tools/route/testcheckpoints.cjs --all` 可以逐帧检查绘制指令。MP4 校验另查逐帧时间戳、章节定位、画面、停帧和字幕。

## 按页推演

第 4 版正文的 788 道页内问题中，每道都有对应的提问、三个连续动作与一个全景。按课序合计 785,194 帧、9 小时 5 分 16 秒。网页与离线课堂均实时绘制，完整视频包单独提供 `按页推演.html`。动画可选择在同一集内连播。页码和小节号合并为稳定的定位键，用于进度、讲义、讲解及检索跳转。单段查看、跟着原顺序继续和复习某一章都可从目录进入。

[合书回想](../../web/route/page-recall.js)为每段推演另写了一个例子和参考思路，按 `页/小节` 对应。修改时一并核对标签、问题、答案和它指向的动画。用中文顿号分隔检索词，大小写、全半角与空格不影响搜索。目录的“还想再练”和学习记录中的“再练清单”共用 `retry` 集合，不改变 `pages` 观看记录。离线单页的清单也单独保存。测试覆盖每个检索词的准确命中、翻题后收起答案、移出清单、旧记录导入及浏览器禁用存储时的行为。

[播放器](../../web/route/pages.js)与概念、追问短片共用角色、运镜和字幕。[图解脚本](../../web/route/page-art.js)将表格、曲线、矩阵调整和计算过程放在对应的讲解时段。319 段内有 433 处专门图解。重建时先生成讲义，保留随课问题的排序，再重建分镜、索引和离线包。

```bash
node tools/route/pages.cjs --check
node tools/route/testpages.cjs
node tools/route/proof-pages.cjs --check
node tools/route/proof-pages.cjs 234 770 771 772 787
node tools/route/testweb.cjs --pages --full
node tools/route/testoffline.cjs --pages
```

[算例测试](testpages.cjs)从画面取数，独立核对 4×4 指派矩阵、正态分布、内部收益率和后悔值等例题。[抽帧检查](proof-pages.cjs)覆盖入场、三步转场、字幕起止、展开与全景，另外可按段号画出对照图。带 `--full` 的网页测试逐一打开 788 段动画，默认回归按组抽测。

### 细看

[细看](../../web/route/index.html#zoom)是按页推演中的选看片段。24 章 144 节共 788 段，和教材正文 730 页的 788 道页内问题一一对应。2,364 步中有 1,781 处特写，另有 4,728 条分句字幕和 788 道变换条件的追问。按每秒 24 帧播放，共 981,722 帧，约 11 小时 21 分 45 秒。可从随课讲义、按页推演、页码、术语或正课的侧栏找到。分步稿和图解能暂停查看。用“已看完”单独记录进度，保留原有精学步骤、主线进度和回想标记。全套影片与按页短片包将这部分动画放在各自的离线推演网页内。

同一页有多个学习项时，按页码和小节号一起定位。第 239 页的[管理计划和项目文件](../../web/route/index.html#zoom/239)沿用原有地址与进度，[知识交接](../../web/route/index.html#zoom/239-8.1.3)使用独立地址与进度。修改分镜时需要保留各页第一段的位置。按教材复习可在“细看”页直接输入 `9.6` 或 `9.6.2`。

[分镜](closeups.txt)每段五行。第一行给出印刷页码、必要的小节号、全景关系、题名、提问、结论和教材用语。接着三行是跟拍动作、短标签、原因和两句字幕，最后一栏可选配演算、网络、矩阵等特写。末行为口头追问与参考思路。[组装脚本](closeups.cjs)核对每一段对应的页码、小节与视频位置。[图解](../../web/route/closeup-art.js)只在跟拍时出现，结尾拉远到三个实物组成的全景。第 138 页用空心和实心菱形区分聚合与组合，第 306–309 页用时间轴解释活动约束，第 619–624 页用可行域、运输表和矩阵演示求解。[内容与画面测试](testcloseups.cjs)还会复算工期、报价、回收期和后悔值，检查四阶指派的全部 24 种排列并求出两种最优方案。

```bash
node tools/route/closeups.cjs
node --expose-gc tools/route/testcloseups.cjs --proof
node --expose-gc tools/route/testcloseups.cjs --full
node tools/route/testweb.cjs --zoom --full
node tools/route/testoffline.cjs --pages
node tools/route/testpagesmedia.cjs
```

### 按页推演的独立视频包

[导出程序](pages-video.cjs)将 788 道页内问题按所对应的正课编号合为 74 部 MP4。每部为 1280×720、24 帧每秒的 H.264，无声，带画内字幕和同名 SRT。每道题都在单独的章节和关键帧开始。外部字幕在题干和三步之外还列出全景结论，因此比画内分句多 788 条，共 6,123 条。[选片页](pages.html)可以查找印刷页、教材题目及学习项，[播放器](pages-media.js)按每道题的区间回放。如果 MP4 缺失，会从同一分镜绘制动画，无法绘图时仍可看文字讲解。随包的“页码与时间.tsv”按印刷页升序列出每道题在 MP4 中的起点、三步及全景时间。

```bash
node --expose-gc tools/route/pages-video.cjs export 01 02
node --expose-gc tools/route/pages-video.cjs export
node --expose-gc tools/route/pages-video.cjs check
node tools/route/testpagesmedia.cjs --full
python3 -B tools/route/package.py pages
python3 -B tools/route/package.py pages --check
```

导出时逐帧验证，并比对时间戳、关键帧、字幕、转场、画面亮度和重复帧。在工作副本中重新验片可用 `recheck`。每集通过后才替换原有文件。网页测试可以独立运行，无需本地成片。

## 分步精讲

[24 章分镜](explain/)按第四版的 402 个正文学习项编写。每个动作配一个标题和因果说明，对应 [随课讲义](../../web/route/notes/) 的一段细讲。分镜用 `>` 标先后，`=` 标比较，`+` 标合流，`?` 标分支，`@` 标循环。每段短片有 2 至 5 个动作，较长的学习项有多段，各段自带标题和结论。共 487 段、1,700 个动作，其中 692 处用专门图解。保留 147 张输入、工具与技术、输出清单的 668 个条目，按字幕推进指示位置。

[生成器](explain.cjs)把讲解分为 5,374 条字幕，按中文阅读和计算难度安排时长。总计 789,102 帧，24 帧每秒，约 9 小时 8 分钟。[播放器](../../web/route/explain.js)支持按章节、项目阶段、正课或关键词筛选。地址 `#explain/21.2.2/2/at/2` 会定位到运输题第二段的第二步，`#focus/explain/21.2.2/2` 从该精讲片头开始并保留精学导航。

```sh
node tools/route/explain.cjs
node tools/route/testexplain.cjs
node tools/route/proof-explain.cjs --check
node --expose-gc tools/route/testweb.cjs --explain --full
node tools/route/testoffline.cjs --explain
```

[核算](testexplain.cjs)独立枚举运输分配、指派、线性规划等例题并检查字幕逐段匹配，核对图上的数值。[画面检查](proof-explain.cjs)抽检入场、转场、字幕、全景与最小字号。可执行 `node tools/route/proof-explain.cjs 21.2.2/2:2 21.2.3:4` 在制作目录生成对照图。精讲在在线课堂、离线课堂和完整视频包的 `分步精讲.html`、`按顺序看全套.html` 内逐帧绘制。也可以使用按章整理的字幕版 MP4。

[精讲影片](explain-video.cjs)从每章的目录取出正文小节，按编号和分段顺序生成 24 部 1280×720 影片。每段第一帧均为关键帧。播放器仍按正课次序推荐下一段，可按章浏览。打开“小节与时间.tsv”能查到每一步和全景。校验用完整时间线检查每帧时间戳、每个章节标记，另比对 14,629 个画面，包含全部字幕中点和 668 次清单定位。

```sh
node tools/route/explain-video.cjs smoke
node --expose-gc tools/route/explain-video.cjs export
node tools/route/explain-video.cjs check
node tools/route/testpagesmedia.cjs --details --full
python3 -B tools/route/package.py details
python3 -B tools/route/package.py details --check
```

## 49 个过程贯通练习

[一笔超时预约](handoff.txt)用独立的项目数据串联 49 个管理过程。11 个情境共 50 步，整体变更获批后再次执行 8.5。网页和完整影片目录都支持逐题作答、复核和回看正课，单独保存练习记录。成片 14 分钟，内置倒计时和解析，随全套影片提供。分阶段包保持本阶段内的链接。

编译时从正课讲义逐个核对所选输入、工具与技术、输出及回看时间。页面用 [共用播放器](../../web/route/lens.js)，正课与不同练习共用 [绘制程序](../../web/route/movie.js)。全套包中的 `贯通练习.html` 直接引用同一份实例与动画，单独打开可用。

```bash
node tools/route/handoff.cjs --check
node tools/route/handoff-video.cjs proof
node tools/route/testweb.cjs --relay
node tools/route/testoffline.cjs --relay
node --expose-gc tools/route/handoff-video.cjs export
node --expose-gc tools/route/handoff-video.cjs check
```

## 连续放映与时间表

完整视频包解压后打开 `按顺序看全套.html`，或从 `index.html` 的“按顺序看全套”进入。先看先导片，再按全书精学的次序看 2,053 个主线片段。每阶段结束先停下来写手册。第 76 集与配套两段选修只能手动进入。放映页单独记录看过什么、上次停在哪里，支持导出和导入，不会改动课堂答题记录。要做随堂题、查看错项补讲和提交实作，请使用互动课堂。

[片段排程](screening.cjs)从[精学路线](../../web/route/mastery.js)取学习顺序，从各合辑和分步精讲的制作时间线取起止帧，汇成 2,057 段，累计 3,021,873 帧、24,377 条字幕。这 2,057 段可以在 230 部 MP4 中逐一定位，合计 34 小时 58 分 31 秒。每秒 24 帧，时间表中的帧号从零开始，结束帧不计入本段。第 1 至 24 章的学习项可以跨集，章末题随本章最后一次授课一起安排。放映页与时间表分列学习集号、原讲解集号和回看位置。共有 181 段安排在原授课集之后，例如第 10 章案例第 3.2 问在第 55 集后复习，可以直接回看第 23 集 05:56。除先导片外，每段可展开一道问题和核对提示。先独立回答，再展开“核对思路”。

[放映页](screening.html)用包内 MP4 播放 77 部先导、正课和选修，以及 1 部过程贯通练习。其余 1,969 段可用包内动画播放，包含 487 段分步精讲。用投影机连播时可选大字幕。要把配套短片也切换为成片，请将六个短片包分别解压到与主包目录同级的对应文件夹，再勾选“短片优先用 MP4”。原片路径见 `全套影片时间表.tsv`。没有额外文件可以继续看内置动画，无法显示画面时改为逐句字幕。

```bash
node --expose-gc tools/route/testscreening.cjs
node --expose-gc tools/route/testscreening.cjs --all-video
node --expose-gc tools/route/testscreening.cjs --all-drawing
```

[放映测试](testscreening.cjs)模拟媒体时钟与文件切换，检查进度、暂停、定位、切换播放方式和字幕。加 `--final` 直接测试最终的解压目录。成片的解码与画面对照另由各导出工具完成。

在解压后的根目录，用[成片跳转测试](testseek.py)对照放映页和时间表。它从真实 MP4 单独读取每段开头和正课回看点，再从本段结束前第 10 帧顺播，核对停留帧、末帧和接片位置。合辑内每个相邻片段的首帧须与直接跳到该片段得到的原始 YUV 数据完全相同。另查章节、音视频轨、帧数和文件头是否包含快启索引。

```bash
python3 -B tools/route/testseek.py --plan
python3 -B tools/route/testseek.py --ready
python3 -B tools/route/testseek.py
```

`--plan` 只需要已生成的全套影片时间表和放映页。`--ready` 允许略过制作中的影片。完整检查需要 FFmpeg、FFprobe 和 230 部影片。可以用 `--only film relay` 选查先导片、正课、选修和过程贯通练习。程序把每部的记录写在 `tools/local/route/seek/`，只有文件和定位数据都未变时才会复用。加 `--fresh` 重新解码。

## 打包与分发

```bash
python3 -B tools/route/package.py web
python3 -B tools/route/package.py stage 1 2
python3 -B tools/route/package.py all
python3 -B tools/route/package.py all --check
```

| 子命令 | 生成位置与用途 |
| --- | --- |
| `web` | `exports/小约的项目课-离线课堂.zip`，含 77 条语音和浏览器端动画、讲义、变式题、实作与手册 |
| `stage 1 2` | `exports/分阶段视频/`，只生成第一、二阶段。省略编号生成十包 |
| `folder` | `exports/小约的项目课/`，补齐本地选集、章节、字幕、全书对照与播放列表 |
| `video` | 在目录以外生成 `exports/小约的项目课-全套视频.zip`。超过 4 GiB 的包需要支持 ZIP64 的解压工具和文件系统 |
| `all` | 离线课堂、影片目录、影片合集与十个分阶段视频包 |
| `drills` | 另行生成 `exports/小约的项目课-变式练习.zip` 及同名文件夹 |
| `shorts` | 另行生成 `exports/小约的项目课-概念辨析.zip` 及同名文件夹 |
| `cases` | 另行生成 `exports/小约的项目课-再问一步.zip` 及同名文件夹 |
| `details` | 另行生成 `exports/小约的项目课-分步精讲.zip` 及同名文件夹 |
| `exercises` | 另行生成 `exports/小约的项目课-章末解题.zip` 及同名文件夹 |
| `pages` | 另行生成 `exports/小约的项目课-按页推演.zip` 及同名文件夹 |

课堂包与影片合集都带有[静态学习入口](start.html)，由[生成器](start.py)按教材、项目顺序与手册页号填充。打开“从这里开始.html”可按阶段找到每集、分章打开按页推演与细看、对照分步精讲与章末题或做手册上的实作。两类入口只引用包内资料。运行 `release.py --write` 会在 `exports/` 根目录生成第三个入口，附带 18 个压缩包的本地链接与实际大小。

视频打包前要有对应集数的成品验片报告。压缩包先写入临时文件，全部文件通过 CRC 和 SHA-256 核对后再替换原包。使用 `--check` 复核既有压缩包。完整解压后打开各自的 `index.html`。完整目录与阶段目录都包含相应正课的变式题、概念辨析、追问短片和文字讲解。在仅使用媒体播放器的设备上可直接打开 MP4 或播放列表。二维码、原逐章讲义等外部入口需要联网和相应访问权限。

交付前用[验收脚本](release.py)检查各视频的成片报告、画面、字幕、章节与打包内容。`--ready` 只列出已按本版校验的文件。完整制作后使用 `--write` 汇总 230 个 MP4 和 18 个压缩包，并在 `exports/` 中生成交付校验码。需要复查时改用 `--check`，逐一读取包内文件比对。

脚本按每段在合辑中的起始帧换算绝对时间，逐句核对整部 SRT 与播放器中的 24,377 条字幕。分步精讲还要核对各段开头的教材页码、分段号和每一步的图解标签。另查播放列表的文件顺序与时长、阶段包的选集页、全部离线课堂文件，以及解压目录与分发包是否一致。

```bash
python3 -B tools/route/release.py --ready
python3 -B tools/route/release.py --write
python3 -B tools/route/release.py --check
python3 -B tools/validation/local_media.py --route-video
python3 -B tools/validation/local_media.py --route-packages
```

## 修改教材索引、讲义和练习

```bash
export ROUTE_RELEASE=1
node tools/route/compile.cjs
node tools/route/terms.cjs
node tools/route/transfer.cjs
node tools/route/concepts.cjs
node tools/route/cases.cjs
node tools/route/handoff.cjs
node tools/route/pages.cjs
node tools/route/closeups.cjs
node tools/route/checkpoints.cjs
node tools/route/explain.cjs
node tools/route/fieldwork.cjs
node tools/route/mistakes.cjs
node tools/route/assets.cjs
node tools/route/guide.cjs
npm --prefix tools run test:route
```

保留已发布的集号、教材编号与术语条目顺序，便于旧的书签和学习记录继续使用。术语可用小节、图表或例题编号定位。讲义里的补充说明只链接到相关场景。每个变式和主问题使用同一教材编号。修改动效、讲稿或时长时，应先重建对应的时间线和音轨，再运行上面的索引生成流程。

[原书核对](checkbook.py)是可选的本地检查。提供与 `docs/local-media.tsv` 对应的第 4 版原书文件，安装 PyMuPDF 后执行以下命令。

```bash
python3 -B tools/route/checkbook.py "/路径/信息系统项目管理师第四版.pdf"
```

检查程序先匹配整本书的文件摘要，再核对书签、编号、标题、印刷页、图表与课程定位。已人工核对的扫描识别例外列在脚本开头，适用于该份扫描文件。检查结果写入 `tools/local/route/book-audit.json`。

## 讲解制作资料

先导片使用六段新合成的旁白。从 `tools/local/route/welcome/` 读取原始录音和分句对齐记录。第 2、4 段各用同一讲师的正课片语复核读音，第 6 段结尾使用重读的台词。`python3 -B tools/route/welcome.py` 仅在具备这些制作资料的环境装配。常规 MP4 导出无须重做这一步。

76 集的发布音轨有 431 段新录制的合成讲解和 1,058 处原逐章课堂选段。第 22 集的 13.4.1 与第 66 集的 23.1.2 分别留出约半分钟进行查验人数试算、岗位职责判断。两个片段按字幕与屏幕倒计时作答，随后继续语音讲解。术语优先核对文字。

[声音核对](audit_audio.py)只需已发布的音轨与课程数据。`python3 -B tools/route/audit_audio.py --fresh` 逐集执行 FFmpeg EBU R128 测量，检查响度、真峰值、尾帧与停顿。省略 `--fresh` 可复用音轨摘要匹配的测量缓存。先导片与课程共 9,077 条字幕，其中 17 条为限时练习。检查长停顿只能发现可能漏录的句子，专业词的读音仍需要听辨。

如需重做对齐，用 `python3 -B tools/route/align_model.py` 仅下载缺少的 SenseVoice 识别文件。程序从 sherpa-onnx 发布页读取 2024-07-17 版，校验下载包、模型和词表的长度与 SHA-256，拒绝覆盖已有文件。加 `--check` 可离线核验。识别工具须遵守模型的使用许可，不随课堂分发。

已有成片或 M4A 时，无需重建这些中间件。维护讲稿和声音时，保留 `tools/local/route/` 下的录音及校对数据。原讲义音轨位置默认是 `classroom/voice/`。本机对齐工具还用到 NumPy、pypinyin、sherpa-onnx 与配套的中文识别模型。参考 [listen.py](listen.py)、[bank.py](bank.py)、[dialogue.py](dialogue.py)、[refine.py](refine.py)、[master.py](master.py)。[录音选择](takes.json)和[剪辑记录](decisions.json)只描述取材位置、边界及核对数据。它们无法单独恢复缺失的录音。

具备完整且匹配的制作缓存时，`python3 -B tools/route/refine.py --replay tools/route/decisions.json` 可核对原始素材并复现剪辑。随后使用 [film.cjs](film.cjs) 装配时间线、[soundtrack.py](soundtrack.py) 拼接对应语音。仅在制作目录使用 `--draft`，它会写入试制时间线，不能用来导出正式影片。

## 手册及整体测试

[半小时课表](../../web/route/timetable.pdf)把精学路线分成 133 次学习，一行一个复选框。每个阶段的目标和实作都与学习手册对应，第 16 页按实际学完的顺序列出 24 章回顾。第 17 页留给结业复盘。蓝色课堂链接和二维码需要联网和访问权限。离线课堂中的 `半小时课表.md` 指向包内的相同位置。

制作 PDF 使用 PyMuPDF、fonttools、reportlab、pypdf、zxing-cpp、numpy。先准备插图和文字，再检查手册与课表。课表脚本调用 `timetable.cjs --print`，核对本次课堂数据与文字课表一致，检查可勾选项、文字、跳转、二维码和页面留白。去掉 `--check` 可生成新版。换版后同步更新 [练习册清单](../../docs/workbooks.tsv) 中的文件大小和摘要。

```bash
node tools/route/workbook.cjs
python3 -B tools/route/workbook.py --check
node tools/route/timetable.cjs --check
python3 -B tools/route/timetable.py --check
npm --prefix tools test
npm --prefix tools run test:classroom
npm --prefix tools run test:animation
npm --prefix tools run test:route
python3 -B tools/validation/check_backup.py
```

网页回归使用 JSDOM、Canvas 绘制与媒体事件模拟，覆盖新旧入口、检索、章节跳转、进度、错题、实作、标签切换、缺媒体提示、离线选题、术语直达、分步回放与连播停止条件。它不能替代实际浏览器上的播放与设备兼容性检查。备份检查读取 Git 索引，在暂存相关文件后执行。
