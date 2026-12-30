"""Exercise loopback delivery, seeking, MIME types and data isolation with media already on disk."""
from pathlib import Path
import os, sys, importlib.util, threading, http.client
from urllib.parse import quote
os.chdir(Path(__file__).resolve().parents[1])
root=Path('delivery').resolve()
sys.dont_write_bytecode=True
spec=importlib.util.spec_from_file_location('local_playback',root/'本机播放.py')
app=importlib.util.module_from_spec(spec)
spec.loader.exec_module(app)
count=0
with app.create(root,0) as server:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    addr='127.0.0.1'
    port=server.server_port
    def req(path,method='GET',**headers):
        global count
        c=http.client.HTTPConnection(addr,port,timeout=45)
        c.request(method,quote(path,safe='/:'),headers=headers)
        reply=c.getresponse()
        body=reply.read()
        count+=1
        c.close()
        assert not reply.getheader('Access-Control-Allow-Origin')
        return reply,body
    assert set(server.assets)>={'/','/选课.html','/知序-找回那一分.mp4','/开场15秒.mp4'}
    assert req('/')[1]==(root/'选课.html').read_bytes()
    assert '/学习手册.pdf' in server.assets
    assert req('/学习手册.pdf',Range='bytes=0-4')[1]==b'%PDF-'
    n=0
    for key,file in server.assets.items():
        r,d=req(key,'HEAD')
        total=file.stat().st_size
        assert r.status==200 and r.getheader('Content-Length')==str(total)
        assert r.getheader('Content-Type')==app.TYPES[file.suffix] and d==b''
        if file.suffix!='.mp4':continue
        n+=1
        with file.open('rb') as f:
            for h,a,b in [('0-8191',0,8192),('-16',total-16,total),
                          (str(total-512)+'-',total-512,total),('555-999',555,1000),
                          (str(total-20)+'-'+str(total+5),total-20,total)]:
                f.seek(a)
                r,d=req(key,Range='bytes='+h)
                assert r.status==206 and d==f.read(b-a)
                assert r.getheader('Accept-Ranges')=='bytes'
                assert r.getheader('Content-Range')==f'bytes {a}-{b-1}/{total}'
    for v in ['-0','2-0','9999999999999999-','0-2,5-6','words']:
        r,d=req('/开场15秒.mp4', Range='bytes='+v)
        assert r.status==416 and not d
    for path in ('/本机播放.py','/章节/','/../package.json','/work/atlas.json','/目录/','/字幕/../选课.html'):
        assert req(path)[0].status==404
    assert req('/',Host='example.invalid')[0].status==403
    assert req('/',**{'Sec-Fetch-Site':'cross-site','Sec-Fetch-Mode':'no-cors'})[0].status==403
    print('Verified',count,'local requests on',n,'videos and',len(server.assets)-1,'files')
    server.shutdown()
