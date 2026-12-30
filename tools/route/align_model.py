"""恢复对齐旁白时用的 SenseVoice 文件。播放、打包、导出成片均无需模型。"""
from pathlib import Path
import argparse
import hashlib
import os
import tarfile
import tempfile
from urllib.request import urlopen


BASE = Path(__file__).resolve().parents[1] / 'local' / 'route' / 'asr'
NAME = 'sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17'
URL = f'https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/{NAME}.tar.bz2'
ARCHIVE = (163002883, '7d1efa2138a65b0b488df37f8b89e3d91a60676e416f515b952358d83dfd347e')
EXPECTED = {
    'model.int8.onnx': (239233841, 'c71f0ce00bec95b07744e116345e33d8cbbe08cef896382cf907bf4b51a2cd51'),
    'tokens.txt': (315894, 'f449eb28dc567533d7fa59be34e2abca8784f771850c78a47fb731a31429a1dc'),
}


def verified(stream, name, expected, target=None):
    size, digest = expected
    sha = hashlib.sha256()
    count = 0
    while chunk := stream.read(1 << 20):
        count += len(chunk)
        if count > size:
            raise ValueError(f'{name} 文件过大，停止读取')
        sha.update(chunk)
        if target is not None:
            target.write(chunk)
    if count != size or sha.hexdigest() != digest:
        raise ValueError(f'{name} 大小或 SHA-256 不符')
    print(f'{name} {count} 字节，SHA-256 一致')


def restore(place, check=False):
    missing = set()
    for name, spec in EXPECTED.items():
        item = place / name
        if not item.exists() and not check:
            missing.add(name)
        else:
            with item.open('rb') as f:
                verified(f, name, spec)
    if not missing:
        return
    place.mkdir(exist_ok=True, parents=True)
    with tempfile.TemporaryDirectory(dir=place) as directory:
        temp = Path(directory)
        path = temp / 'source.tar.bz2'
        with urlopen(URL, timeout=120) as src, path.open('xb') as dest:
            verified(src, path.name, ARCHIVE, dest)
        with tarfile.open(path, mode='r|bz2') as archive:
            for item in archive:
                name = item.name.rsplit('/', 1)[-1]
                if name not in missing or item.name != f'{NAME}/{name}' or not item.isfile():
                    continue
                with archive.extractfile(item) as src, (temp / name).open('xb') as dest:
                    verified(src, name, EXPECTED[name], dest)
                missing.remove(name)
                if not missing:
                    break
        if missing:
            raise ValueError(f'归档中缺少 {sorted(missing)}')
        for name in EXPECTED:
            if (temp / name).exists():
                os.link(temp / name, place / name)  # 仅新增，绝不覆盖原文件


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='仅核对现有文件，无网络请求')
    restore(BASE, check=parser.parse_args().check)
