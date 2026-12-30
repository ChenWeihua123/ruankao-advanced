# 备份与维护索引

| 需要查找的内容 | 打开这里 |
| --- | --- |
| 原机路径、未上传的资源、如何补齐视频 | [Instrucation.md](../Instrucation.md) |
| 各科网页、章节与题库 | [首页](../README.md) · [网页](../web/index.html) · [数据](../web/data/) |
| 教材目录与考试要求 | [教材目录](../信息系统项目管理师/README.md#教材目录) · [考试大纲](../信息系统项目管理师/考试大纲.md) |
| 每次半小时的全书精学课表 | [133 次学习与 24 次章末回顾](route-timetable.md) · [可打印课表](../web/route/timetable.pdf) · [课堂中的剩余课表](../web/route/index.html#mastery) |
| 小约的项目课、分镜、字幕与全书对照 | [学习路线](../信息系统项目管理师/小约的项目课/README.md) · [概念短片](../信息系统项目管理师/小约的项目课/概念辨析短片.md) · [追问推演](../信息系统项目管理师/小约的项目课/再问一步.md) · [项目课代码](../tools/route/README.md) · [课堂](../web/route/index.html) |
| 26 组主课与难点加讲的分镜和字幕 | [逐章索引](mg-scenes.md) |
| 启动、测试、重新生成随身讲义 | [部署说明](../DEPLOYMENT.md) |
| 动画引擎、音频时间表、讲义源文件 | [制作代码](../tools/README.md) |
| 项目开发说明 | [MG 制作规范](../AGENTS.md) · [进度](../PROGRESS.md) · [计划](../ROADMAP.md) |

## 清单约定

- [本地媒体](local-media.tsv)相对于项目根目录。每行依次是 SHA-256、字节数、原相对路径，包含官方教材的校验信息。
- [独立课堂音轨](classroom-voice.tsv)相对于 `classroom/`。可用 `python3 -B tools/validation/local_media.py --classroom` 检查已恢复的副本。
- [项目课音轨](route-voice.tsv)相对于 `web/route/`，按先导片 00 和第 01–76 集独立核对。使用 `python3 -B tools/validation/local_media.py --route`。各阶段压缩包另含相对路径校验表，音视频不进 Git。
- [项目课成片](route-video.tsv)和[压缩包](route-packages.tsv)中的路径相对于 `exports/`。230 部影片共 9.99 GB，18 个压缩包共 14.77 GB，其中有重复内容。只取 230 部成片时，下载全套视频包和六个短片包即可。
- [本地制作素材](local-production.tsv)按 `/workspace/scratch` 内的目录、后缀、文件数、逻辑字节汇总。硬链接、试听件和不同版本可能重复计数。
- [单独导出的离线包和打印稿](local-exports.tsv)以 `/workspace` 为基准记录，适合比对同名文件。
- [仓库自编讲义](workbooks.tsv)只列出经过核对的 19 份自编打印资料。其他 PDF 默认忽略。保留这 19 份可在无视频的克隆中直接使用打印功能。

主站的清单不包含 `web/route/` 的音轨。核对项目课原件用 `python3 -B tools/validation/refresh_media.py --root web/route --route`。确认替换内容前不要重写清单。每次替换都要同步核对相关集的时间线、字幕和成片。

## 下一次提交前

从完整的云电脑目录核对新增文件，按路径人工区分已发布内容、草稿和私有原件。使用 `python3 tools/validation/refresh_media.py --root <完整项目目录>` 预览本地媒体差异。独立课堂用 `python3 tools/validation/refresh_media.py --classroom --root <含有 voice 的完整课堂目录>`。确认内容后加 `--write` 更新对应清单。工具遇到旧清单缺失项时停止，避免用不含视频的新克隆误删清单记录。

检查 `git status --short` 和 `git diff --cached --stat`。将需要保留的文件逐一加入暂存区，运行 `python3 -B tools/validation/check_backup.py`。检查器针对暂存区读取原始字节，能发现被强制加入的媒体、未审核的 PDF、超过 8 MiB 的文件与部分常见凭据格式。对外上传前仍要人工核对新文件、仓库可见性及授权。超过约定大小的确属源文件时，先查明原因，再调整规则或拆分数据。

Git 的忽略规则对历史提交无效。若发现密钥泄露，先撤销并轮换密钥。旧提交不得作为可公开的备份重新分发。
