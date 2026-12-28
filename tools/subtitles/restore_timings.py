"""Rebuild the original timing JSON layout under a new local directory."""
from pathlib import Path
import argparse
import json
import re

SOURCE = Path(__file__).resolve().parent / 'timings'
GROUPS = {
    'mg-basics': 'mg/qa/core',
    'mg-edits': 'mg/qa/fix',
    'mg-speech': 'mg/qa',
    'mg-v1': 'mg/qa/v1',
    'mg-v2': 'mg/qa/v2',
    'mg-extra': 'mg/qa/extra',
    'pmpro-speech': 'pmpro/sound/qa',
}


def records():
    paths = set()
    for key, folder in GROUPS.items():
        chunks = sorted((SOURCE / key).glob('*.json'))
        if not chunks:
            raise ValueError('缺少时间表 ' + key)
        for chunk in chunks:
            for name, value in json.loads(chunk.read_text(encoding='utf-8')).items():
                if not re.fullmatch(r'[a-zA-Z0-9_.-]+\.json', name) or name.startswith('.'):
                    raise ValueError('非法文件名 ' + name)
                path = Path(folder, name)
                if path in paths:
                    raise ValueError('重复文件 ' + str(path))
                paths.add(path)
                yield path, value


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, help='只向尚不存在的目录写入，默认只检查。')
    args = parser.parse_args()
    data = list(records())
    if not args.out:
        print(f'已核对 {len(data)} 份语音时间表和剪辑参数。未写入任何文件。')
        return
    args.out.mkdir(parents=True, exist_ok=False)
    for name, record in data:
        target = args.out / name
        target.parent.mkdir(parents=True, exist_ok=True)
        with target.open('x', encoding='utf-8') as f:
            json.dump(record, f, ensure_ascii=False, separators=(',', ':'))
    print(f'已将 {len(data)} 份时间表写入 {args.out}')


if __name__ == '__main__':
    main()
