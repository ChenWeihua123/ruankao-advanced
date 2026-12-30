"""知序 · 仅在本机打开解压后的选课目录。需要 Python 3.9 或更新版本，无第三方依赖。"""
import argparse
import http.server
import os
from pathlib import Path
import re
import sys
import unicodedata
from urllib.parse import unquote, urlsplit
import webbrowser

ROOT = Path(__file__).resolve().parent
HOME = '选课.html'
TYPES = {'.html':'text/html; charset=utf-8', '.mp4':'video/mp4', '.jpg':'image/jpeg',
         '.srt':'application/x-subrip; charset=utf-8', '.pdf':'application/pdf'}
def files(folder):
    """Only the entry page, the fixed media folders and the named bonus files are public."""
    folder = Path(folder).resolve()
    if not (folder / HOME).is_file():
        raise FileNotFoundError('请完整解压资料，并把本程序放在「选课.html」旁边。')
    paths = [folder / f for f in (HOME, '知序-找回那一分.mp4', '开场15秒.mp4', '学习手册.pdf')]
    for name, suffix in [('章节','mp4'), ('封面','jpg'), ('字幕','srt')]:
        directories = folder / name
        if directories.is_symlink() or not directories.is_dir():
            continue
        paths.extend(directories.glob('*.' + suffix))
    out = {}
    for p in paths:
        if p.is_symlink() or not p.is_file() or not p.resolve().is_relative_to(folder):
            continue
        key = unicodedata.normalize('NFC', p.relative_to(folder).as_posix())
        out['/' + key] = p
    out['/'] = out['/' + HOME]
    return out

def byte_span(total, header):
    """The result is a half-open interval. Handle both n- and -n video seeks."""
    if not header:
        return 0, total
    m = re.fullmatch(r'bytes=(\d{0,18})-(\d{0,18})',header.strip())
    if m is None or (not m[1] and not m[2]):
        return None
    a = int(m[1]) if m[1] else max(0, total-int(m[2]))
    b = min(total, int(m[2])+1) if m[1] and m[2] else total
    if a>=b:
        return None
    return a,b

class LocalPage(http.server.BaseHTTPRequestHandler):
    server_version = 'LocalPlayer'
    sys_version = ''
    def log_message(self, *args):
        pass
    def do_GET(self):
        try:
            self.send_file(True)
        except (ConnectionError, TimeoutError):
            pass
    def do_HEAD(self):
        self.send_file(False)
    def send_file(self, body):
        if self.headers.get('Host','').lower() not in self.server.allowed_hosts:
            self.send_error(403)
            return
        if self.headers.get('Sec-Fetch-Site')=='cross-site' and self.headers.get('Sec-Fetch-Mode')!='navigate':
            self.send_error(403)
            return
        target = urlsplit(self.path)
        uri = unicodedata.normalize('NFC', unquote(target.path))
        p = self.server.assets.get(uri)
        if target.netloc or not p or not p.is_file() or p.is_symlink():
            self.send_error(404)
            return
        with p.open('rb') as f:
            total = os.fstat(f.fileno()).st_size
            request = self.headers.get('Range')
            span = byte_span(total,request)
            if span is None:
                self.send_response(416)
                self.send_header('Content-Range', 'bytes */'+str(total))
                self.send_header('Content-Length','0')
                self.end_headers()
                return
            a,b = span
            self.send_response(206 if request else 200)
            self.send_header('Content-Type', TYPES[p.suffix])
            self.send_header('Content-Length',str(b-a))
            self.send_header('Accept-Ranges','bytes')
            self.send_header('Cache-Control','no-store')
            self.send_header('Referrer-Policy','no-referrer')
            self.send_header('X-Content-Type-Options','nosniff')
            self.send_header('Cross-Origin-Resource-Policy','same-origin')
            self.send_header('X-Frame-Options','DENY')
            if request:
                self.send_header('Content-Range',f'bytes {a}-{b-1}/{total}')
            self.end_headers()
            if not body:
                return
            f.seek(a)
            remain=b-a
            while remain:
                piece=f.read(min(262144,remain))
                if not piece:
                    break
                self.wfile.write(piece)
                remain-=len(piece)

def create(root=ROOT,port=0):
    listing = files(root)
    server = http.server.ThreadingHTTPServer(('127.0.0.1',port),LocalPage)
    server.assets = listing
    server.allowed_hosts = {'127.0.0.1:'+str(server.server_port),'localhost:'+str(server.server_port)}
    return server

def main():
    args=argparse.ArgumentParser(description='知序本地播放助手。仅监听本机回环地址，按 Ctrl+C 结束。')
    args.add_argument('--no-browser',action='store_true',help='只显示本机地址，稍后自行打开浏览器')
    args.add_argument('--port',type=int,default=28724,help='端口号，0 表示随机分配')
    opts=args.parse_args()
    if not 0<=opts.port<=65535:
        args.error('端口应在 0 到 65535 之间')
    try:
        server=create(port=opts.port)
    except FileNotFoundError as err:
        sys.exit(str(err))
    except OSError:
        server=create()
        print('首选端口不可用，已临时换用其他端口。这次的播放记录将独立保存。')
    with server:
        url=f'http://127.0.0.1:{server.server_port}/'
        print('选课页  '+url+'\n本地播放期间请保留这个窗口。按 Ctrl+C 可关闭。',flush=True)
        if not opts.no_browser:
            try:
                webbrowser.open(url)
            except webbrowser.Error:
                print('请将上面的地址粘贴到系统浏览器中。')
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass

if __name__=='__main__':
    main()
