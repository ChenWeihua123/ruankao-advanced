"""Send a verified edit during the private import window, or verify the read-only release.

Only this project's classroom receives the service credential. Read it from the
controlling terminal. Never follow redirects or print request objects or headers.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
from getpass import getpass
import hashlib
import json
from pathlib import Path
import re
import sys
import time
from urllib.parse import quote

import httpx

ORIGIN = 'https://zhixu-pm-longform.lattercroft2.chatgpt.site/'


def require(ok, description):
    if not ok:
        raise ValueError(description)


def digest(data):
    return hashlib.sha256(data).hexdigest()


class Library:
    def __init__(self, manifest, client, service, key=None):
        self.client = client
        self.service = service
        self.key = key
        self.files = manifest['release']
        self.sources = manifest['source']
        self.blocks = manifest['objects']
        self.size = manifest['part_size']
        require(len(self.files) == 107 and self.size == 8 * 1024**2, 'Unexpected release')
        for name, (sha, size, _) in self.files.items():
            require(name and not name.startswith('/') and '..' not in name, 'Invalid release path')
            require(re.fullmatch('[a-f0-9]{64}', sha) and self.blocks[sha][0] == size, name)
            require(len(self.blocks[sha][1]) == (size + self.size - 1)//self.size, name)

    def request(self, path, status=200, *, method='GET', headers=None, anonymous=False, **options):
        fields = {'Accept-Encoding': 'identity', **(headers or {})}
        if not anonymous:
            fields['OAI-Sites-Authorization'] = 'Bearer ' + self.service
        for attempt in range(5):
            try:
                res = self.client.request(method, ORIGIN + path, headers=fields, **options)
                if res.status_code == status:
                    return res
                reason = f'HTTP {res.status_code}, expected {status}'
                if res.status_code < 500 and res.status_code != 429:
                    break
            except httpx.TransportError as exc:
                reason = type(exc).__name__
            if attempt < 4:
                time.sleep(2**attempt)
        raise RuntimeError(f'{method} {path} / {reason}')

    def upload(self, name):
        sha, size, _ = self.files[name]
        require(self.key, 'Private import key required')
        source = Path(self.sources[sha])
        require(source.is_file() and not source.is_symlink() and source.stat().st_size == size, name)

        def send(op, headers=None, **kwargs):
            method = 'GET' if op == 'stat' else 'POST'
            fields = {'X-Library-Import': self.key, **(headers or {})}
            return self.request(f'ingest/{sha}/{op}', method=method, headers=fields, **kwargs).json()

        # Safe to rerun. Objects already confirmed in storage need no further upload.
        if send('stat')['ok']:
            return
        parts = self.blocks[sha][1]
        single = len(parts) == 1
        upload_id = None if single else send('begin', content=b'')['id']
        tags = []
        with source.open('rb') as stream:
            for i, expected in enumerate(parts, 1):
                body = stream.read(self.size)
                require(digest(body) == expected, f'Local file changed: {name} part {i}')
                headers = {'Content-Type': 'application/octet-stream'}
                if single:
                    require(digest(body) == sha, name)
                    require(send('put', headers, content=body)['ok'], name)
                    return
                headers.update({'X-Upload': upload_id, 'X-Part': str(i)})
                row = send('piece', headers, content=body)
                require(row['partNumber'] == i and row['etag'], f'Part {i} of {name}')
                tags.append({'partNumber': i, 'etag': row['etag']})
        try:
            require(send('finish', {'X-Upload': upload_id}, json=tags)['ok'], name)
        except RuntimeError:
            # The final response can be lost after a successful storage commit.
            if not send('stat')['ok']:
                raise

    def verify(self, name):
        sha, length, kind = self.files[name]
        path = quote(name)
        parts = self.blocks[sha][1]
        total = hashlib.sha256()
        for i, expected in enumerate(parts):
            start = i * self.size
            end = min(start + self.size, length) - 1
            if len(parts) == 1:
                r = self.request(path)
            else:
                byte_range = f'bytes={start}-' + (str(end) if end < length - 1 else '')
                r = self.request(path, 206, headers={'Range': byte_range, 'If-Range': f'"{sha}"'})
                require(r.headers['content-range'] == f'bytes {start}-{end}/{length}', name)
                require(r.headers['etag'] == f'"{sha}"' and r.headers['accept-ranges'] == 'bytes', name)
            require(r.headers['content-type'].split(';')[0] == kind.split(';')[0], name)
            require('private' in r.headers['cache-control'], name)
            require(len(r.content) == end-start+1 and digest(r.content) == expected, f'{name} part {i+1}')
            total.update(r.content)
        require(total.hexdigest() == sha, name)
        print('OK', name, length, flush=True)
        return length

    def smoke(self):
        sha, size, _ = self.files['开场15秒.mp4']
        path = quote('开场15秒.mp4')
        raw = Path(self.sources[sha]).read_bytes()
        require(digest(raw) == sha, 'Local trailer changed')
        self.request('', 401, anonymous=True)
        self.request(path, 401, headers={'Range': 'bytes=0-1'}, anonymous=True)
        self.request('missing.mp4', 404)
        self.request(f'ingest/{sha}/stat', 404)
        self.request(f'ingest/{sha}/begin', 405, method='POST')
        page = self.request('')
        require(digest(page.content) == self.files['index.html'][0], 'Index page')
        require('no-cache' in page.headers['cache-control'], 'Stale page')
        for spec, body in [('0-1', raw[:2]), ('-2946', raw[-2946:]), (f'{size-65}-', raw[-65:]),
                           ('797-21057', raw[797:21058]), (f'{size-618}-{size+27}', raw[-618:])]:
            result = self.request(path, 206, headers={'Range': 'bytes='+spec})
            require(result.content == body, 'Range '+spec)
        for spec in ['-0', f'{size}-', '9-5']:
            result = self.request(path, 416, headers={'Range': 'bytes='+spec})
            require(result.headers['content-range'] == f'bytes */{size}', 'Invalid range '+spec)
        self.request(path, 304, headers={'If-None-Match': f'"{sha}"'})
        fresh = self.request(path, 206, headers={'Range':'bytes=3-37', 'If-Range':f'"{sha}"'})
        require(fresh.content == raw[3:38], 'If-Range')
        stale = self.request(path, headers={'Range':'bytes=3-37', 'If-Range':'"old"'})
        require(stale.content == raw, 'Stale If-Range')
        for item in ['知序-找回那一分.mp4', '章节/10-项目进度管理.mp4', '字幕/开场15秒.srt', '学习手册.pdf']:
            r = self.request(quote(item)+'?download=1', method='HEAD')
            require('attachment; filename*=' in r.headers['content-disposition'], item)
        print('OK access policy, read-only service, index page, ranges, ETag, downloads', flush=True)

    def run(self, mode, workers=4):
        def process(name):
            if mode == 'upload':
                self.upload(name)
            return self.verify(name)

        if mode != 'upload':
            self.smoke()
            if mode == 'smoke':
                return
        ordered = sorted((n for n in self.files if n != 'index.html'), key=lambda n: -self.files[n][1])
        # Make the index available only when every dependency has passed readback.
        with ThreadPoolExecutor(max_workers=workers) as pool:
            size = sum(pool.map(process, ordered))
        size += process('index.html')
        print('Verified', len(self.files), 'files,', size, 'bytes.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('mode', choices=['smoke', 'verify', 'upload'])
    parser.add_argument('stage', type=Path)
    args = parser.parse_args()
    manifest = json.loads((args.stage/'upload.json').read_text())
    if not sys.stdin.isatty():
        parser.error('Use a private terminal. Do not pass credentials as arguments or files.')
    service = getpass('Sites service credential for this classroom only: ')
    key = getpass('Temporary library import key: ') if args.mode == 'upload' else None
    if not service or (args.mode == 'upload' and not key):
        parser.error('Missing access to this classroom.')
    with httpx.Client(timeout=httpx.Timeout(150, connect=25), follow_redirects=False) as client:
        Library(manifest, client, service, key).run(args.mode)


if __name__ == '__main__':
    main()
