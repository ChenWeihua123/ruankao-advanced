# 课程制作工具

备考主站入口为 [web/index.html](../web/index.html)，高项逐章讲义入口为 [classroom/index.html](../classroom/index.html)，独立项目课入口为 [web/route/index.html](../web/route/index.html)。这里是课程制作和备份的源文件，保留了不同阶段的制作脚本。浏览器不依赖这些脚本，也无需安装它们的依赖。

| 目录 | 作用 | 常用入口 |
| --- | --- | --- |
| [route](route/README.md) | 小约的项目课，按项目决策组织的独立动画路线、概念辨析、实作及纸质手册 | [路线](route/itinerary.txt) · [分镜](route/lessons/README.md) · [短片](route/concepts.txt) · [追问](route/cases.txt) · [渲染](route/render.cjs) · [验片](route/verify.cjs) · [打包](route/package.py) |
| [animation](animation/) | 趣味讲义的扁平 MG、分镜、旁白文字、录音选择和剪辑参数 | [动画装配](animation/runG.cjs) · [时间轴](animation/final/) · [渲染](animation/render.cjs) · [字幕对齐](animation/captions.py) |
| [rendering/video](rendering/video/) | 三科基础课的场景和讲稿 | [画面](rendering/video/make.py) · [台词](rendering/video/episodes.txt) |
| [rendering/pmpro](rendering/pmpro/) | 高项教学、计算与练习册的制作工程 | [逐章讲义](rendering/pmpro/book/) · [课程表明文](rendering/pmpro/deep/plain/) · [试卷](rendering/pmpro/fulltests/) · [随身讲义](rendering/pmpro/pocket/) |
| [subtitles](subtitles/) | 三科基础课字幕、语音核对时间表与复原程序 | [混音](subtitles/audio/assemble.py) · [复原脚本](subtitles/restore_timings.py) |
| [validation](validation/) | 暂存区、网页、MG 分镜和原机媒体核对 | [检查提交](validation/check_backup.py) · [核验与恢复媒体](validation/local_media.py) |

## 可直接复现的部分

先按[启动说明](../DEPLOYMENT.md)在本目录执行 `npm ci --ignore-scripts --no-audit --no-fund`。Node 依赖和版本分别在 [package.json](package.json) 和 [package-lock.json](package-lock.json)。动画需要的系统中文字体为 Noto Sans CJK SC。Python 依赖参考 [requirements.txt](requirements.txt)，仅制作时需要。若系统字体文件位于 /usr/share/fonts/opentype/noto，在 tools/animation/ 下可用 `python3 fonts/zh.py` 将系统 TTC 中的简体中文字体提取到本地，OTF 由 Git 忽略。

在 `tools/animation/` 中运行以下命令，可以从分镜文件恢复三张预览帧。原始 WAV、成片和语音服务均无需参与。

```bash
node runG.cjs final/ch01.json preview- 1 5 9
```

预览帧写入 `draft/`，课程稿件以 `draft/test1.json` 到 `draft/test26.json` 为序。同名 SRT 是对应的字幕草稿。每章用 `units` 组织学习项，用 `steps` 记录分镜和毫秒级的 `q` 字幕。优先使用[按章节索引](../docs/mg-scenes.md)确认版本。`final/ch01.json` 至 `final/ch26.json` 对应课堂主课，`final/ch27.json` 为加讲。每份均附同名 SRT。具备该版完整 WAV 后，可以在独立副本使用 `node render.cjs draft/test1 output.mp4` 合成，FFmpeg 需要提供 libx264 与 AAC 编码器。输出文件名应当使用新路径，以免覆盖已有成片。

## 可恢复的文本时间表

旧工作区的语音校验记录按组汇总为[时间表分片](subtitles/timings/)，以原文件名为键，保留 JSON 值、拼音、字词时间和剪辑参数。每个分片最多 400 项。下列命令仅新建 `tools/local/timings/`，目标已存在时会拒绝运行。

```bash
python3 -B subtitles/restore_timings.py --out local/timings
```

输出的 `mg/qa/` 和 `pmpro/sound/qa/` 与旧制作路径对应。文字、读音和时间值不能替代实际录音。原始 WAV 与同名 DAT 留在原云电脑。详见[资源说明](../Instrucation.md)。

## 旧工作区路径对照

| 原始来源 | 仓库内的副本 |
| --- | --- |
| `/workspace/scratch/mg/` | `tools/animation/` |
| `/workspace/scratch/pmpro/` | `tools/rendering/pmpro/` |
| `/workspace/scratch/video/` | `tools/rendering/video/` |
| `/workspace/scratch/audio/` | `tools/subtitles/audio/` |
| `/workspace/scratch/` 下的三科出题、导出和打印代码 | `tools/rendering/` |
| `/workspace/sites/zhixu-mg/dist/` | 独立课堂网页、分章数据和图像在 `classroom/`，配音单列在[音轨清单](../docs/classroom-voice.tsv) |
| `/workspace/sites/ke-du/dist/` | 以仓库 `web/` 为网页源文件，原线上版本另有压缩媒体 |

早期制作程序使用固定工作目录，部分脚本会重写生成物或调用 FFmpeg。若要重做完整课程，请在单独的工作副本内按原相对关系准备输入，并先检查目标路径。为隔离旧发布环境，备份未包含站点授权、历史 Git 推送脚本、缓存清理脚本、会话转储、逐页教材 OCR 和原始媒体文件。辨析课仅导出实际需要的剪辑参数到 `clinic/edits.json`。

已适配仓库相对路径的主要入口包括网页测试、MG 分镜检查、课表压缩与解压核对、单文件讲义生成、语音时间表复原及本地媒体核对。旧脚本还保留了当时的辅助检查和按批次调音步骤。它们适合按需选用，不能视作一条可从空目录生成全套视频的流水线。
