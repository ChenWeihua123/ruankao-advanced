"""Preview changes to a complete local course archive. Refuse partial inventories."""
from pathlib import Path
from collections import Counter
import argparse
import csv
import hashlib
import io
import os
import tempfile
from local_media import inventory, MANIFEST, BOOK, checked_path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, required=True, help='原始完整项目根目录')
    parser.add_argument('--write', action='store_true', help='确认后写入本仓库的清单')
    args=parser.parse_args()
    root=args.root.resolve(strict=True)
    old=inventory()
    before=MANIFEST.read_bytes()
    found={BOOK}
    for folder in ['web','信息系统项目管理师']:
        base=checked_path(root, folder)
        if not base.is_dir():
            parser.error('资料目录不存在 '+str(base))
        for p in base.rglob('*'):
            if p.suffix.lower() not in ('.m4a','.mp4'):
                continue
            name=p.relative_to(root).as_posix()
            if p.suffix not in ('.m4a','.mp4') or any(part.startswith('.') for part in Path(name).parts):
                parser.error('请先核对新增的路径或大小写 '+name)
            found.add(name)
    missing=sorted(set(old)-found)
    if missing:
        parser.error(f'缺少 {len(missing)} 个原有文件，保留清单不变。示例 {missing[:3]}')
    changes=Counter()
    table=io.StringIO()
    w=csv.writer(table, delimiter='\t',lineterminator='\n')
    w.writerow(['sha256','bytes','path'])
    for name in sorted(found):
        p=checked_path(root,name)
        if not p.is_file() or p.stat().st_size==0 or any(x in name for x in '\t\r\n\\'):
            parser.error('无效的本地文件 '+name)
        stat=p.stat()
        with p.open('rb')as f:
            checksum=hashlib.file_digest(f,'sha256').hexdigest()
        if (stat.st_size,stat.st_mtime_ns)!=(p.stat().st_size,p.stat().st_mtime_ns):
            parser.error('校验时文件发生变化，请待写入完成后再试 '+name)
        entry=(stat.st_size,checksum)
        if old.get(name)!=entry:
            action='新增' if name not in old else '变更'
            print(action,name)
            changes[action]+=1
        w.writerow([checksum,stat.st_size,name])
    print(f'已检查 {len(found)} 个文件，差异 {sum(changes.values())} 项')
    if args.write and changes:
        if MANIFEST.read_bytes()!=before:
            parser.error('清单刚被其他进程更新，请再次预检')
        with tempfile.NamedTemporaryFile('w',encoding='utf-8',newline='',dir=MANIFEST.parent,
                                         suffix='.tmp',delete=False) as out:
            out.write(table.getvalue())
        os.replace(out.name,MANIFEST)
        print('已更新',MANIFEST)
    else:
        print('未写入文件。')


if __name__=='__main__':
    main()
