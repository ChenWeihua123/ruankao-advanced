"""项目课的交付路径与校验工具测试。不使用已有 MP4 或正式清单。"""
from contextlib import redirect_stdout, redirect_stderr
from hashlib import sha256
from io import StringIO
from pathlib import Path
import sys
import json
import start
import tempfile
import unittest
from unittest.mock import patch

from package import INDEX, WEB, timetable
from release import tsv, record, MOVIE_KEYS, check_captions, check_playlist
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'validation'))
import local_media as media
import testseek

class Shipment(unittest.TestCase):
    def setUp(self):
        self.scratch = tempfile.TemporaryDirectory()
        self.addCleanup(self.scratch.cleanup)
        self.root = Path(self.scratch.name)
        self.docs = self.root / 'docs'
        self.docs.mkdir()
        self.paths = self.root / 'web/route'
        self.paths.mkdir(parents=True)
        (self.paths / 'index-data.js').write_bytes((WEB / 'index-data.js').read_bytes())
        self.source = self.root / 'verified'
        self.target = self.root / 'exports'
        self.source.mkdir()
        self.target.mkdir()
        root = patch.object(media, 'ROOT', self.root)
        root.start()
        self.addCleanup(root.stop)
        self.video = sorted(media.export_paths(INDEX))
        self.packs = sorted(media.export_paths(INDEX, True))
        for names, manifest in [(self.video, 'route-video.tsv'), (self.packs, 'route-packages.tsv')]:
            items = []
            for key in names:
                file = self.source / key
                file.parent.mkdir(parents=True, exist_ok=True)
                data = key.encode('utf-8')
                file.write_bytes(data)
                items.append(dict(path=key, bytes=len(data), sha256=sha256(data).hexdigest()))
            (self.docs / manifest).write_text(tsv(['sha256', 'bytes', 'path'], items), encoding='utf-8')

    def command(self, *args):
        out = StringIO()
        with patch.object(sys, 'argv', ['local_media.py', *map(str, args)]), redirect_stdout(out), redirect_stderr(out):
            return media.main(), out.getvalue()

    def test_copy(self):
        for flag, paths in [('--route-video', self.video), ('--route-packages', self.packs)]:
            self.assertEqual(self.command(flag)[0], 1)
            result, output = self.command(flag, '--source', self.source)
            self.assertEqual(result, 0)
            self.assertIn('可恢复', output)
            self.assertFalse((self.target / paths[0]).exists())
            self.assertEqual(self.command(flag, '--source', self.source, '--copy')[0], 0)
            self.assertEqual(self.command(flag)[0], 0)
            fixed = self.target / paths[0]
            self.assertEqual(fixed.read_bytes(), (self.source / paths[0]).read_bytes())
            wrong = b'X' * fixed.stat().st_size
            fixed.write_bytes(wrong)
            self.assertEqual(self.command(flag, '--quick')[0], 0)
            result, output = self.command(flag, '--source', self.source, '--copy')
            self.assertEqual(result, 1)
            self.assertIn('校验失败', output)
            self.assertEqual(fixed.read_bytes(), wrong)

    def test_rejected(self):
        self.assertEqual(len(self.video), 230)
        self.assertEqual(len(self.packs), 18)
        self.assertEqual(len([s for s in self.video if '分步精讲/'in s]),24)
        self.assertIn('小约的项目课-分步精讲/21 项目管理科学基础.mp4',self.video)
        self.assertIn('小约的项目课-分步精讲.zip',self.packs)
        self.assertEqual(len([s for s in self.video if '章末解题/'in s]),24)
        self.assertIn('小约的项目课-章末解题/01 信息化发展.mp4',self.video)
        self.assertIn('小约的项目课-章末解题.zip',self.packs)
        with self.assertRaises(ValueError):
            media.export_paths({**INDEX,'toc':[dict(INDEX['toc'][0],name='../越界'),*INDEX['toc'][1:]]})
        self.assertEqual(len([s for s in self.video if '按页推演/'in s]),74)
        self.assertIn('小约的项目课-按页推演/01 从二十分钟到五分钟.mp4',self.video)
        self.assertIn('小约的项目课-按页推演.zip',self.packs)
        with self.assertRaises(ValueError):
            media.export_paths({**INDEX,'films':[dict(INDEX['films'][0],title='../越界'),*INDEX['films'][1:]]})
        for filename, option in [('route-video.tsv', dict(route_video=True)), ('route-packages.tsv', dict(route_packages=True))]:
            path = self.docs / filename
            initial = path.read_text(encoding='utf-8')
            lines = initial.splitlines()
            for value in [lines[:-1], lines + [lines[1]], lines[:1]+[lines[1][:65]+'3\t../wrong.mp4']+lines[2:]]:
                path.write_text('\n'.join(value)+'\n', encoding='utf-8')
                with self.assertRaises(ValueError):
                    media.inventory(**option)
            path.write_text(initial, encoding='utf-8')
        (self.target / '分阶段视频').symlink_to(self.root, target_is_directory=True)
        self.assertIn('符号链接', self.command('--route-packages', '--source', self.source, '--copy')[1])
        with self.assertRaises(ValueError):
            media.checked_path(self.target, '../escape.mp4')

    def test_entry(self):
        files={'index.html','workbook.pdf'}
        video=files|{'阶段导览.html','书车结业推演.html','动手推演.html','按顺序看全套.html','分步精讲.html','按页推演.html','章末解题.html','贯通练习.html','全套影片时间表.tsv'}
        library={start.TITLE+'/'+v for v in video}|{start.CHECKSUM,start.LOGBOOK}|set(self.packs)
        sizes=[{'path':p,'bytes':123456789}for p in self.packs]
        for mode,items,count in [('web',files|{'timetable.pdf'},251),('video',video,227),('library',library|{start.SCHEDULE},249)]:
            page=start.build(INDEX,WEB,mode,sizes if mode=='library' else None)
            self.assertEqual(start.check(page,items,mode),count)
            if mode!='video':
                with self.assertRaises(AssertionError):
                    start.check(page,items-{'timetable.pdf',start.SCHEDULE},mode)
            with self.assertRaises(AssertionError):
                start.check(page.replace(b'#tour/10',b'#tour/9'),items,mode)
            with self.assertRaises(AssertionError):
                start.check(page.replace(b'#pages/cards',b'#pages/retry'),items,mode)
            with self.assertRaises(AssertionError):
                start.check(page.replace(b'#zoom/chapter/24',b'#zoom/chapter/23'),items,mode)
            with self.assertRaises(AssertionError):
                start.check(page.replace(b'#zoom"',b'#pages/cards"'),items,mode)
            for broken in ['<script></script>','<a href="../index.html">','<a href="#absent">']:
                with self.assertRaises(AssertionError):
                    start.check(page+broken.encode('utf-8'),items,mode)
            with self.assertRaises(AssertionError):
                start.check(page,{p for p in items if not p.endswith('workbook.pdf')},mode)
        with self.assertRaises(AssertionError):
            start.build(INDEX,WEB,'library',sizes[:-1])

    def test_seek(self):
        self.assertEqual(testseek.timestamp('00:00:37.417'),898)
        self.assertEqual(testseek.timestamp('01:08:58.958'),99335)
        for text in ['00:00:37.416','0:00:00.000','00:60:01.000','00:00:00,042']:
            with self.assertRaises(AssertionError):
                testseek.timestamp(text)
        movie=self.root/'test.mp4'
        def box(tag,payload=b''):
            return (8+len(payload)).to_bytes(4,'big')+tag+payload
        head,body,end=box(b'ftyp'),box(b'moov'),box(b'mdat',b'moov')
        movie.write_bytes(head+body+end)
        testseek.faststart(movie)
        for broken in [head+end,head+end+body,head+body+end[:-1],head+body+body+end]:
            movie.write_bytes(broken)
            with self.assertRaises(AssertionError):
                testseek.faststart(movie)
        # 总帧数正确也不能保证随机访问落在正确镜头，比较两条播放路径的边界帧内容。
        cuts=[(0,101,'study'),(101,444,'study')]
        reads=[]
        def access(path,frames,size):
            reads.append(frames)
            return [(i,str(i))for i in frames]
        with patch.object(testseek,'check_video',return_value=(1280,720)),patch.object(testseek,'sample',new=access):
            self.assertEqual(testseek.inspect(movie,cuts,{33,60}),(6,9,1))
            self.assertEqual(reads,[[0],[33],[60],[101],[91,100,101],[434,443]])
            def wrong(path,frames,size):
                return [(i,'错误的首帧'if frames==[101]else str(i))for i in frames]
            with patch.object(testseek,'sample',new=wrong),self.assertRaises(AssertionError):
                testseek.inspect(movie,cuts,set())

    def test_timetable(self):
        page=timetable().decode()
        self.assertNotIn('https://',page)
        self.assertIn('](index.html#mastery)',page)
        self.assertIn('](index.html#focus/film/01)',page)
        self.assertIn('](index.html#film/76)',page)
        self.assertIn('](index.html#fieldwork)',page)
        self.assertEqual(page.count('](index.html#chapter/'),24)
        self.assertEqual(page.count('](index.html#tour/'),10)

    def test_logbook(self):
        page=start.logbook(INDEX,WEB).decode()
        self.assertNotIn('<script src=',page)
        self.assertIn('window.RouteLogbookData=',page)
        self.assertIn('三馆试点',page)
        self.assertIn('第 6 周绩效报告',page)
        self.assertNotIn('__ROUTE__',page)
        for f in INDEX['films']:
            self.assertIn(f['title'],page)

    def test_playback_files(self):
        # 合辑内的字幕时间从整部影片起点计，不能误用单题的相对时间。
        main=self.target/'课堂'
        (main/'字幕').mkdir(parents=True)
        title='从目标到验收'
        extra='分步精讲'
        (self.target/extra).mkdir()
        film=main/'字幕'/'01.srt'
        film.write_text('1\n00:00:00,250 --> 00:00:01,000\n读者在等什么？\n',encoding='utf-8')
        first='1\n00:00:00,000 --> 00:00:01,000\n9.1.1（1/2） '+title+' · 第 272 页\n先定目标\n'
        second='2\n00:00:01,125 --> 00:00:02,000\n9.1.1（2/2） 现场确认 · 第 273 页\n再验收\n'
        third='3\n00:00:02,250 --> 00:00:02,958\n核对记录　按约定检查\n如何判断？\n'
        source=first+'\n'+second+'\n'+third
        outside=self.target/extra/'01.srt'
        outside.write_text(source,encoding='utf-8')
        planner={'fps':24,'files':[{'file':'视频/01.mp4','frames':24},{'file':'../分步精讲/01.mp4','frames':71}],
                 'clips':[dict(index=0,key='film/01',cues=[[.25,1,'读者在等什么？']],until=24),
                          dict(index=1,key='explain/9.1.1',title=title,page=272,unit='9.1.1',cues=[[0,1,'先定目标']],until=27),
                          dict(index=1,key='explain/9.1.1/2',title='现场确认',page=273,unit='9.1.1',
                               film={'nodes':[dict(steps=[dict(at=1,title='核对记录',cause='按约定检查')],recap=1.7,takeaway='完成')]},
                               cues=[[0,.875,'再验收'],[1.125,44/24,'如何判断？']],until=71)]}
        for c,t in zip(planner['clips'],[0,0,27]):c['from']=t
        # 用最小的排程做定位测试，正式发布要求影片、片段和学习项全部齐备。
        def verify():
            page=('<script id="library">'+json.dumps(planner)+'</script>').encode()
            with patch('release.PRODUCT',main),patch('release.OUT',self.target),redirect_stdout(StringIO()):
                check_captions(page,partial=True)
        verify()
        for a,b in [('272','273'),('2/2','1/2'),('01,125','00,000'),('02,958','02,960'),('核对记录','查收记录'),('先定目标','去年目标')]:
            outside.write_text(source.replace(a,b),encoding='utf-8')
            with self.assertRaises(AssertionError):verify()
        outside.write_text(source,encoding='utf-8')
        planner['clips'][-1]['from']+=1
        with self.assertRaises(AssertionError):verify()

    def test_playlist(self):
        movies={'视频/00.mp4':{'frames':3817},'视频/01.mp4':{'frames':6356}}
        source='#EXTM3U\n#EXTINF:159,导学\n视频/00.mp4\n#EXTINF:265,第一集\n视频/01.mp4\n'
        check_playlist(source.encode(),movies)
        for a,b in [('159','161'),('视频/00','视频/01'),('265','267'),('#EXTM3U',''),('视频/01','../01')]:
            with self.assertRaises(AssertionError):
                check_playlist(source.replace(a,b).encode(),movies)

    def test_verified(self):
        path = self.target / self.video[0]
        path.parent.mkdir(parents=True)
        path.write_bytes(b'verification fixture')
        subtitle = path.with_suffix('.srt')
        subtitle.write_text('1\n00:00:00,000 --> 00:00:00,750\n步骤一\n',encoding='utf-8')
        meta = dict(bytes=path.stat().st_size, sha256=sha256(path.read_bytes()).hexdigest(),
                    frames=24, seconds=1, chapters=1, subtitles=1, compared=5,
                    maxSame=0, meanError=1.2, largest=3, stats={'min':110,'max':240})
        def produce(info):
            with patch('release.OUT',self.target):
                return record(path,'验证',subtitle,info,24,1,1)
        row = produce(meta)
        self.assertEqual(set(row),set(MOVIE_KEYS))
        self.assertEqual(row['path'],self.video[0])
        for delta in [{'compared':0},{'seconds':2},{'frames':23},{'largest':8},{'subtitles':0}]:
            with self.assertRaises(AssertionError):
                produce({**meta,**delta})
        subtitle.write_text('',encoding='utf-8')
        with self.assertRaises(AssertionError):
            produce(meta)

if __name__=='__main__':unittest.main()
