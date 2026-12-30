"""Check or restore listed media from a trusted local project directory. No downloads or overwrites."""
from pathlib import Path, PurePosixPath
from collections import Counter
import argparse
import csv
import hashlib
import json
import os
import re
import shutil
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[2]
MANIFEST = ROOT / "docs/local-media.tsv"
BOOK = "信息系统项目管理师/信息系统项目管理师第四版.pdf"
VOICE_MANIFEST = ROOT / "docs/classroom-voice.tsv"
ROUTE_MANIFEST = ROOT / "docs/route-voice.tsv"


def export_paths(index, bundles=False):
    """严格从当前课表推导可核对或恢复的相对文件名。"""
    name = "小约的项目课"
    films = index["films"]
    assert [f["id"] for f in films] == [f"{i:02d}" for i in range(1, 77)]
    video = {f"{name}/视频/{f['id']}.mp4" for f in films} | {f"{name}/视频/00.mp4", f"{name}/视频/49个过程贯通练习.mp4"}
    packages = {f"{name}-{title}.zip" for title in ["全套视频", "离线课堂", "变式练习", "概念辨析", "再问一步", "按页推演", "章末解题", "分步精讲"]}
    for i, stage in enumerate(index["stages"][:10], 1):
        title = f"{i:02d} {stage['name']}"
        if stage["id"] != i or any(c in title for c in "/\\:\n\r\t"):
            raise ValueError("项目课阶段名称无效")
        ids = [f["id"] for f in films if min(f["stage"], 10) == i]
        packages.add(f"分阶段视频/{title}（{ids[0]}-{ids[-1]}）.zip")
        for label in ["变式练习", "概念辨析", "再问一步"]:
            video.add(f"{name}-{label}/{title}.mp4")
    for film in films[:74]:
        title = f"{film['id']} {film['title']}"
        if re.search(r'[<>:"/\\|?*#\r\n\t]', title):
            raise ValueError("按页推演标题无效")
        video.add(f"{name}-按页推演/{title}.mp4")
    for j, chapter in enumerate(index["toc"][:24], 1):
        title = f"{j:02d} {chapter['name']}"
        if chapter["n"] != j or re.search(r'[<>:"/\\|?*#\r\n\t]', title):
            raise ValueError("章末解题标题无效")
        video.add(f"{name}-章末解题/{title}.mp4")
        video.add(f"{name}-分步精讲/{title}.mp4")
    if len(video) != 230 or len(packages) != 18:
        raise ValueError("项目课文件数与课表不同")
    return packages if bundles else video


def inventory(classroom=False, route=False, route_video=False, route_packages=False):
    if sum(map(bool, [classroom, route, route_video, route_packages])) > 1:
        raise ValueError("请一次选择一份资源清单")
    manifest = ROUTE_MANIFEST if route else VOICE_MANIFEST if classroom else MANIFEST
    exports = route_video or route_packages
    if exports:
        config = (ROOT / "web/route/index-data.js").read_text(encoding="utf-8")
        allowed = export_paths(json.loads(config.split("=", 1)[1].strip().rstrip(";")), route_packages)
        manifest = ROOT / ("docs/route-packages.tsv" if route_packages else "docs/route-video.tsv")
    result = {}
    with manifest.open(encoding="utf-8", newline="") as stream:
        for record in csv.DictReader(stream, delimiter="\t"):
            raw = record["path"]
            path = PurePosixPath(raw)
            if (not raw or path.is_absolute() or ".." in path.parts or "\\" in raw
                    or raw != path.as_posix() or raw in result or any(x.startswith(".") for x in path.parts)
                    or (classroom and not re.fullmatch(r"voice/ch[0-9]{2}\.m4a",raw))
                    or (route and not re.fullmatch(r"voice/[0-9]{2}\.m4a",raw))
                    or (exports and raw not in allowed)
                    or (not exports and not classroom and not route and (raw.startswith("web/route/") or path.parts[0] not in {"web", "信息系统项目管理师"}
                            or (path.suffix not in {".m4a", ".mp4"} and raw != BOOK)))):
                raise ValueError(f"清单路径无效或重复 {raw!r}")
            size, digest = int(record["bytes"]), record["sha256"]
            if size <= 0 or not re.fullmatch("[0-9a-f]{64}", digest):
                raise ValueError(f"校验信息无效 {raw!r}")
            result[raw] = (size, digest)
    if route and set(result) != {f"voice/{i:02d}.m4a" for i in range(77)}:
        raise ValueError("《小约的项目课》音轨清单与先导片及 76 集目录不符")
    if exports and set(result) != allowed:
        raise ValueError("项目课交付清单未包含全部预期文件")
    if not result:
        raise ValueError("缺少本地资源清单")
    return result


def checked_path(folder, raw):
    p = folder
    for part in PurePosixPath(raw).parts:
        p = p / part
        if p.is_symlink():
            raise ValueError(f"跳过符号链接 {p}")
    if not p.resolve().is_relative_to(folder):
        raise ValueError(f"路径超出指定目录 {p}")
    return p


def status(p, size, digest, quick=False):
    if not p.exists():
        return "缺少"
    if not p.is_file() or p.stat().st_size != size:
        return "大小异常"
    if not quick:
        with p.open("rb") as f:
            if hashlib.file_digest(f, "sha256").hexdigest() != digest:
                return "校验失败"
    return "正常"


def restore(src, dest, size, digest):
    """Install a verified copy only if the final path is still absent."""
    dest.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=dest.parent, prefix=".restore-", suffix=".tmp") as temporary:
        with src.open("rb") as stream:
            shutil.copyfileobj(stream, temporary, 1 << 20)
        temporary.flush()
        if status(Path(temporary.name), size, digest) != "正常":
            raise ValueError("复制的文件与清单不一致")
        os.link(temporary.name, dest)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    group = cli.add_mutually_exclusive_group()
    group.add_argument("--route", action="store_true", help="核验小约的项目课先导片及 76 集音轨，默认目录为 web/route")
    group.add_argument("--route-video", action="store_true", help="检查项目课 230 个 MP4，默认目录为 exports")
    group.add_argument("--route-packages", action="store_true", help="检查项目课 18 个离线压缩包，默认目录为 exports")
    group.add_argument("--classroom", action="store_true", help="只处理独立课堂音轨。默认目标是仓库的 classroom 目录")
    cli.add_argument("--root", type=Path, default=None, help="检查或恢复到此项目根目录")
    cli.add_argument("--source", type=Path, help="完整原目录。默认只预检，配合 --copy 才复制")
    cli.add_argument("--copy", action="store_true", help="按清单复制缺少的媒体，始终拒绝覆盖")
    cli.add_argument("--include-book", action="store_true", help="同时核验或恢复自有教材副本")
    cli.add_argument("--quick", action="store_true", help="仅检查存在和大小")
    args = cli.parse_args()
    if args.copy and (not args.source or args.quick):
        cli.error("--copy 要求指定 --source，不能与 --quick 一起使用")
    exports = args.route_video or args.route_packages
    if (args.route or args.classroom or exports) and args.include_book:
        cli.error("独立课堂选项不能与 --include-book 一起使用")
    default = ROOT / "web/route" if args.route else ROOT / "classroom" if args.classroom else ROOT
    if exports:
        default = ROOT / "exports"
        if args.copy and args.root is None:
            default.mkdir(exist_ok=True)
    root = (args.root or default).resolve(strict=True)
    source = args.source.resolve(strict=True) if args.source else None
    counts = Counter()
    errors = []
    pending = 0
    for raw, (size, digest) in inventory(args.classroom, args.route, args.route_video, args.route_packages).items():
        if raw == BOOK and not args.include_book:
            continue
        try:
            dest = checked_path(root, raw)
            state = status(dest, size, digest, args.quick)
            if source and state == "缺少":
                src = checked_path(source, raw)
                state = status(src, size, digest, args.quick)
                if state == "正常":
                    if args.copy:
                        restore(src, dest, size, digest)
                        state = "已恢复"
                    else:
                        state = "可恢复"
                        pending += size
                else:
                    state = "源文件" + state
            counts[state] += 1
            if state not in ("已恢复", "正常", "可恢复"):
                errors.append(f"{state}  {raw}")
        except (OSError, ValueError) as exc:
            errors.append(f"{raw}  {exc}")
    print("仅检查大小" if args.quick else "核对 SHA-256", dict(counts))
    if pending:
        print(f"预检通过的文件共需 {pending:,} 字节。加 --copy 才会复制。")
    for line in errors[:10]:
        print(line, file=sys.stderr)
    if errors:
        print(f"有 {len(errors)} 项需要核对。未覆盖任何已有文件。", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
