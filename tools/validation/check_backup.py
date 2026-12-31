"""Audit the Git index (the exact content that will be committed). No network calls."""
import ast
import csv
import hashlib
import io
import json
from pathlib import Path, PurePosixPath
import posixpath
import re
import subprocess
import sys
import warnings
from collections import Counter
from urllib.parse import unquote

if __package__:
    from .local_media import export_paths
else:
    from local_media import export_paths

ROOT = Path(__file__).resolve().parents[2]
ALLOWED = {'.js','.cjs','.mjs','.ts','.jsx','.tsx','.css','.html','.md','.srt','.vtt','.svg','.txt',
           '.json','.cards','.jsonl','.py','.ffmeta','.sh','.tsv','.png','.webp','.pdf','.template','.toml','.yaml','.yml'}
BAD = re.compile(
    rb'(?i)(?:\bgh[pousr]_[a-z0-9]{24,}|github_pat_[a-z0-9_]{30,}|\bsk-(?:proj-)?[a-z0-9_-]{24,}'
    rb'|\b(?:AKIA|ASIA)[A-Z0-9]{16}\b|\bAIza[\w-]{30,}|\bxox[baprs]-[\w-]{24,}'
    rb'|BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY|https?://[^/\s@:]{1,70}:[^/\s@]{1,96}@'
    rb'|[?&](?:access_token|x-amz-signature|signature)=[a-z0-9_.%+-]{12,}'
    rb'|\b(?:authorization|API[_-]?KEY|secret|password|token)\s*["\x27]?\s*[:=]\s*["\x27](?:bearer )?[a-z0-9._+/=-]{15,}'
    rb'|data:(?:audio|video|application/(?:zip|pdf|octet-stream))[^,\r\n]{0,48};base64,[A-Za-z0-9+/]{20,})'
)
LOCAL = re.compile(r'\]\(([^)\n]+)\)')
PATTERN = re.compile(r'(\d+)\n(\d{2}:[0-5]\d:[0-5]\d,\d{3}) --> (\d{2}:[0-5]\d:[0-5]\d,\d{3})\n(.+)',re.S)


def git(*args, **kwargs):
    return subprocess.check_output(['git','-C',str(ROOT),*args], **kwargs)


def indexed():
    for row in git('ls-files','--stage','-z').split(b'\0'):
        if not row:
            continue
        meta, name = row.split(b'\t',1)
        mode, object_id, stage = meta.split()
        if stage != b'0' or mode not in (b'100644', b'100755'):
            raise ValueError('未合并的记录、符号链接或子模块 ' + name.decode())
        yield name.decode(), object_id


def blob(proc, oid):
    proc.stdin.write(oid+b'\n')
    proc.stdin.flush()
    header=proc.stdout.readline().split()
    if len(header)!=3 or header[1]!=b'blob' or header[0]!=oid:
        raise ValueError('读取 Git 对象失败')
    n=int(header[2])
    if n > 8 * 1024 * 1024:
        raise ValueError('单文件超过备份约定的 8 MiB')
    data=proc.stdout.read(n)
    if len(data)!=n or proc.stdout.read(1)!=b'\n':
        raise ValueError('内容被截断')
    return data


def timestamp(value):
    h,m,s,ms=map(int,re.split('[:,]',value))
    return ((h*60+m)*60+s)*1000+ms


def check_subtitles(text):
    prev=0
    items=re.split(r'\n\s*\n',text.replace('\r','').strip())
    for index, block in enumerate(items,1):
        m=PATTERN.fullmatch(block)
        if not m or int(m[1])!=index or not m[4].strip():
            raise ValueError(f'字幕格式错误，序号 {index}')
        a,b=timestamp(m[2]),timestamp(m[3])
        if a<prev or b<=a:
            raise ValueError(f'字幕重叠或倒序，序号 {index}')
        prev=b
    return len(items)


def manifest(data):
    result={}
    for row in csv.DictReader(io.StringIO(data.decode()), delimiter='\t'):
        path = PurePosixPath(row['path'])
        if path.is_absolute() or '..' in path.parts or str(path) in result:
            raise ValueError('清单路径无效 ' + str(path))
        result[str(path)]=(int(row['bytes']),row['sha256'])
    return result


def main():
    paths=dict(indexed())
    required=['.gitignore','README.md','AGENTS.md','Instrucation.md','DEPLOYMENT.md','PROGRESS.md','ROADMAP.md',
              'longform/.gitignore','longform/README.md','longform/package.json','longform/package-lock.json',
              'longform/src/Timeline.jsx','longform/scripts/assemble.cjs','longform/guide/player.js',
              'docs/local-media.tsv','docs/local-production.tsv','docs/classroom-voice.tsv','docs/local-exports.tsv',
              'docs/route-video.tsv','docs/route-packages.tsv','tools/validation/local_media.py',
              'docs/route-voice.tsv','web/route/workbook.pdf','tools/route/package.py','tools/route/offline.html',
              'tools/route/start.html','tools/route/start.py','tools/route/timetable.cjs','docs/route-timetable.md',
              'tools/route/timetable.py','web/route/timetable.pdf',
              'tools/route/README.md','tools/route/checkbook.py','tools/route/terms.cjs','tools/route/terms.txt',
              'tools/route/transfer.cjs','tools/route/changes.txt','tools/route/verify.cjs','tools/route/guide.cjs',
              'tools/route/concepts.cjs','tools/route/concepts.txt','tools/route/silent.cjs','tools/route/shorts.cjs',
              'tools/route/proof-concepts.cjs','tools/route/shorts.html','tools/route/testshorts.cjs',
              'tools/route/cases.cjs','tools/route/cases.txt','tools/route/cases-video.cjs','tools/route/proof-cases.cjs',
              'tools/route/welcome.py','tools/route/welcome.txt','tools/route/audit_audio.py','web/route/welcome-art.js',
              'tools/route/explain.cjs','tools/route/explain-video.cjs','tools/route/testexplain.cjs','tools/route/proof-explain.cjs',
              'tools/route/details.html','web/route/explain.js','web/route/explain-art.js','web/route/explanations.js',
              'tools/route/screening.cjs','tools/route/screening.html','tools/route/testscreening.cjs','tools/route/testseek.py',
              'tools/route/testcases.cjs','tools/route/release.py','tools/route/testrelease.py',
              'web/route/case-art.js','web/route/cases.js','信息系统项目管理师/小约的项目课/再问一步.md',
              'web/route/lens-art.js','web/route/lens.js','web/route/lens.css',
              'tools/route/pages.cjs','tools/route/pages.txt','tools/route/page-art.txt','tools/route/pages.html',
              'tools/route/align_model.py','tools/route/testinfilm.cjs',
              'tools/route/testpages.cjs','tools/route/proof-pages.cjs','tools/route/pages-video.cjs',
              'tools/route/pages-media.js','tools/route/testpagesmedia.cjs',
              'tools/route/checkpoints.cjs','tools/route/checkpoints.txt','tools/route/checkpoints-video.cjs',
              'tools/route/testcheckpoints.cjs','tools/route/checkpoints.html','信息系统项目管理师/小约的项目课/章末解题.md',
              'web/route/checkpoints.css','web/route/checkpoints.js','web/route/checkpoint-art.js','web/route/checkpoint-stories.js',
              'web/route/in-film.css','web/route/in-film.js',
              'web/route/still.css','web/route/still.js','tools/route/teststill.cjs','tools/route/testclipstill.cjs',
              'tools/route/closeups.cjs','tools/route/testcloseups.cjs','tools/route/closeups.txt',
              'web/route/closeups.css','web/route/closeups.js','web/route/closeup-art.js','web/route/closeups-data.js',
              'web/route/overview.js','web/route/overview.css','web/route/overview-art.js','web/route/overview-data.js',
              'tools/route/overview.cjs','tools/route/overview.html','tools/route/testoverview.cjs','tools/route/proof-exports.cjs',
              'tools/route/overview.txt','tools/route/overview-answers.txt',
              'tools/route/logbook.cjs','tools/route/logbook.txt','tools/route/logbook.html','tools/route/testlogbook.cjs',
              'web/route/logbook.js','web/route/logbook-data.js','web/route/logbook.css',
              'web/route/fieldwork.css','web/route/fieldwork.js','web/route/fieldwork-data.js','web/route/fieldwork-art.js',
              'tools/route/fieldwork.cjs','tools/route/testfieldwork.cjs','tools/route/fieldwork.txt','tools/route/fieldwork.html',
              'web/route/pages.js','web/route/page-recall.js','web/route/page-art.js','web/route/pages.css','web/route/page-stories.js',
              'tools/route/mistakes.cjs','tools/route/mistakes.txt','tools/route/challenge.txt','tools/route/repair.txt',
              'tools/route/proof-repairs.cjs','tools/route/testmistakes.cjs','web/route/mistakes.js',
              'tools/route/testlab.cjs','tools/route/lab.html','web/route/lab.css','web/route/lab.js',
              'web/route/lab-art.js','web/route/lab-scenes.js',
              'web/route/remedy.js','web/route/remedy.css','web/route/repair-art.js',
              'web/route/handoff.js','web/route/handoff-art.js','web/route/relay.js','web/route/relay.css',
              'tools/route/handoff.txt','tools/route/handoff.cjs','tools/route/handoff-video.cjs','tools/route/relay.html',
              'web/route/concepts.js','信息系统项目管理师/小约的项目课/概念辨析短片.md',
              'tools/route/drills.cjs','tools/route/drills-plan.cjs','tools/route/drills.html','tools/route/testdrills.cjs',
              'tools/route/decisions.json','tools/route/qa-frames.cjs','tools/route/compile.cjs','tools/route/testweb.cjs',
              'web/route/terms.js','web/route/variant.css','web/route/variant.js','web/route/transfer.js','web/route/read-index.js',
              '信息系统项目管理师/小约的项目课/换个条件.md','信息系统项目管理师/小约的项目课/术语辨析.md',
              'tools/route/workbook.cjs','tools/route/workbook.py','tools/route/testoffline.cjs',
              'web/route/index.html','web/route/index-data.js','web/route/player.js',
              'web/route/mastery.js','web/route/mastery.css',
              'web/route/course.js','web/route/movie.js','web/route/practice.js','web/route/notebook.js',
              '信息系统项目管理师/小约的项目课/README.md','tools/route/itinerary.txt','tools/route/render.cjs',
              'classroom/index.html','classroom/library.js','classroom/motion.js','classroom/lecture.js','classroom/class.css','docs/workbooks.tsv','index.html','web/index.html',
              'web/data/pm.js','web/data/arch.js','web/data/sa.js','信息系统项目管理师/考试大纲.md',
              '信息系统项目管理师/高项专题/README.md','系统分析师/README.md','系统架构设计师/README.md',
              'tools/animation/runG.cjs','tools/animation/render.cjs','tools/animation/captions.py',
              'tools/rendering/pmpro/animate.py','tools/subtitles/restore_timings.py']
    required.extend(f'tools/route/explain/{i:02d}.txt' for i in range(1,25))
    missing=set(required)-paths.keys()
    if missing:
        raise ValueError('缺少必备文件 '+str(sorted(missing)))
    test=['我的高项笔记.md','知序-趣味讲义-学习记录.json','classroom/voice/ch01.m4a','web/series/a.Mp4','x/样片.m4A','folder/intro.WAV','foo.zip','tmp.mp3','lesson.webm',
          'draft/voice.dat','video.mov','课本.pdf','web/print/unknown.pdf','.env.local','.env.production',
          'keys/private.pem','node_modules/example.js','用户-我的笔记.md','知序-学习备份-2026-01-01.json',
          'tools/animation/takes/clip.wav','tools/rendering/pmpro/bridge/idx0.json','机密/credentials.json']
    test.extend(['longform/work/plans/Ch01.json','longform/delivery/选课.html',
                 'longform/public/mix/Promo.m4a','longform/packages/观看目录.md'])
    def ignored(seq):
        query=('\0'.join(seq)+'\0').encode()
        p=subprocess.run(['git','check-ignore','-z','--no-index','--stdin'], cwd=ROOT,input=query,stdout=subprocess.PIPE,check=False)
        if p.returncode not in (0,1):
            raise ValueError('git check-ignore 执行失败')
        return {s.decode() for s in p.stdout.split(b'\0') if s}
    bad_rules=set(test)-ignored(test)
    if bad_rules:
        raise ValueError('未被 .gitignore 拦截 '+str(sorted(bad_rules)))
    ignored_index=ignored(paths)
    if ignored_index:
        raise ValueError('Git 已跟踪被忽略的文件 '+str(sorted(ignored_index)[:8]))
    dirs = {str(q) for name in paths for q in PurePosixPath(name).parents}
    tally=Counter()
    # Git reads ignore rules from the working tree. They must match the staged policy.
    if subprocess.run(['git','-C',str(ROOT),'diff','--quiet','--','.gitignore','longform/.gitignore']).returncode:
        raise ValueError('请确保工作区的 .gitignore 与暂存区版本一致')
    with subprocess.Popen(['git','-C',str(ROOT),'cat-file','--batch'],stdin=subprocess.PIPE,stdout=subprocess.PIPE) as proc:
        try:
            local=manifest(blob(proc,paths['docs/local-media.tsv']))
            voice=manifest(blob(proc,paths['docs/classroom-voice.tsv']))
            if not voice or not all(re.fullmatch(r'voice/ch[0-9]{2}\.m4a',v) for v in voice):
                raise ValueError('独立课堂配音清单无效')
            local.update({'classroom/'+v:entry for v,entry in voice.items()})
            route=manifest(blob(proc,paths['docs/route-voice.tsv']))
            expected={f'voice/{i:02d}.m4a' for i in range(77)}
            if set(route)!=expected or any(s<1 or not re.fullmatch('[0-9a-f]{64}',d) for s,d in route.values()):
                raise ValueError('项目课音轨清单与先导片及 76 集目录不符')
            local.update({'web/route/'+v:entry for v,entry in route.items()})
            # 清单来自暂存区，影片仍留在本地。用本次提交的课表独立推导文件名。
            metadata=blob(proc,paths['web/route/index-data.js']).decode()
            index=json.loads(metadata.split('=',1)[1].strip().rstrip(';'))
            for key,bundles in [('docs/route-video.tsv',False),('docs/route-packages.tsv',True)]:
                rows=manifest(blob(proc,paths[key]))
                names=export_paths(index,bundles)
                if (set(rows)!=names or len(set(d for _,d in rows.values()))!=len(names)
                        or any(s<1 or not re.fullmatch(r'[0-9a-f]{64}',d)for s,d in rows.values())):
                    raise ValueError('视频或压缩包清单与本版学习路线不符 '+key)
                local.update({'exports/'+n:entry for n,entry in rows.items()})
            for item in expected:
                num=PurePosixPath(item).stem
                for pattern in ['web/route/films/{}.js','web/route/notes/{}.js','web/route/art/{}.webp','信息系统项目管理师/小约的项目课/字幕/{}.srt']:
                    if num=='00' and ('/notes/' in pattern or '/art/' in pattern):continue
                    if pattern.format(num) not in paths:
                        raise ValueError('项目课缺少文件 '+pattern.format(num))
            exports=csv.DictReader(io.StringIO(blob(proc,paths['docs/local-exports.tsv']).decode()),delimiter='\t')
            for row in exports:
                item=row['path_under_workspace']
                if item.startswith('ruankao-advanced/') and item.endswith('.zip'):
                    rel=item.split('/',1)[1]
                    if '..' in PurePosixPath(rel).parts or not rel.startswith('信息系统项目管理师/趣味讲义-从入门到精通/'):
                        raise ValueError('离线包路径异常 '+item)
                    local[rel]=(int(row['bytes']),row['sha256'])
            prints=manifest(blob(proc,paths['docs/workbooks.tsv']))
            if local.keys() & paths.keys() or len(local)!=len(ignored(local)):
                raise ValueError('有应保留在本地的文件未受保护或已被 Git 跟踪')
            if set(prints)!={s for s in paths if s.endswith('.pdf')} or len(prints)!=19:
                raise ValueError('自编讲义与审核清单不一致')
            for path,oid in paths.items():
                data=blob(proc,oid)
                suffix=PurePosixPath(path).suffix.lower()
                if suffix not in ALLOWED and path not in ('.gitignore','longform/.gitignore','.gitattributes','.env.example','.editorconfig'):
                    raise ValueError('不在备份文件类型清单 ' + path)
                if data[4:8]==b'ftyp' or data.startswith((b'ID3',b'OggS',b'fLaC',b'PK\x03\x04',b'\x1aE\xdf\xa3',b'OAILAT')) or data[8:12] in (b'WAVE',b'AVI '):
                    raise ValueError('检测到媒体或压缩包 ' + path)
                tally['bytes']+=len(data)
                tally[suffix]+=1
                if suffix=='.pdf':
                    if ((not path.startswith('web/print/') and path not in {'web/route/workbook.pdf','web/route/timetable.pdf'}) or
                            not data.startswith(b'%PDF-') or
                            prints.get(path)!=(len(data),hashlib.sha256(data).hexdigest())):
                        raise ValueError('未经审核的 PDF ' + path)
                    continue
                if suffix in ('.png','.webp'):
                    if not (data.startswith(b'\x89PNG\r\n\x1a\n') if suffix=='.png' else data[:4]==b'RIFF' and data[8:12]==b'WEBP'):
                        raise ValueError('图片格式不符 ' + path)
                    continue
                if BAD.search(data) or b'\x00' in data:
                    raise ValueError('疑似凭据、内嵌媒体或异常二进制内容 ' + path)
                text=data.decode('utf-8-sig')
                if suffix in ('.json','.cards'):
                    json.loads(text)
                elif suffix=='.jsonl':
                    for line in text.splitlines():
                        if line.strip():
                            json.loads(line)
                elif suffix=='.py':
                    with warnings.catch_warnings():
                        warnings.simplefilter('ignore', SyntaxWarning)
                        ast.parse(text,filename=path)
                elif suffix=='.srt':
                    try:
                        n=check_subtitles(text)
                    except ValueError as exc:
                        raise ValueError(f'{path} {exc}') from exc
                    if not path.startswith('tools/'):
                        tally['course_srt']+=1
                        tally['cues']+=n
                elif suffix=='.md' and not path.startswith('tools/'):
                    if re.search(r'^## 我的笔记\s*$',text,re.MULTILINE):
                        raise ValueError('疑似单节导出的个人笔记 '+path)
                    for target in LOCAL.findall(text):
                        url=target.partition('#')[0]
                        if not url or url.startswith(('https://','http://','mailto:')):
                            continue
                        filename=posixpath.normpath(posixpath.join(posixpath.dirname(path),unquote(url)))
                        if filename not in paths and filename not in local and filename not in dirs:
                            raise ValueError(f'无法解析的本地链接 {path} → {target}')
                        tally['links']+=1
        finally:
            proc.stdin.close()
    if proc.returncode:
        raise ValueError('Git 对象读取失败')
    print(f"通过 · {len(paths):,} 个文件，{tally['bytes']/2**20:.2f} MiB，{len(local)} 项本地资源不在提交中")
    print(f"课程字幕 {tally['course_srt']} 份，{tally['cues']:,} 条。核对 {tally['links']:,} 个本地链接与 {len(prints)} 份自编讲义。")


if __name__=='__main__':
    try:
        main()
    except (ValueError, OSError, subprocess.CalledProcessError) as exc:
        sys.exit(str(exc))
