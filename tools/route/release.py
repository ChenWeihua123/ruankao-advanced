"""把交付用视频与压缩包逐项对回课表、时间线和验片结果，生成可独立核对的清单。"""
import argparse
from collections import Counter
import start
import csv
from io import StringIO
import json
import math
from pathlib import Path
import re
from zipfile import ZipFile

from package import (INDEX, WEB, FILMS, OUT, PRODUCT, NAME, ROOT, STAGES, CACHE, GUIDES,
                     INFONAME, COVER, web_files, page, info, drill_page, short_page, learner_notes,
                     checked_video, digest, drill_plan, short_plan, case_plan, CASES, film_data,
                     stage_films, voice, HASHES, hash_stream, RELAY, relay_plan, relay_page, overview_page, fieldwork_page, study_page, detail_page, lab_page,
                     page_plan, page_assets, exercise_page, exercise_plan, exercise_assets, detail_plan, detail_assets, screening_files)

DOCS=ROOT/'docs'
VIDEO=DOCS/'route-video.tsv'
PACKAGES=DOCS/'route-packages.tsv'
GROUPS={'变式练习':'drills','概念辨析':'shorts','再问一步':'cases-video','按页推演':'pages-video','章末解题':'checkpoints-video','分步精讲':'explain-video'}
MOVIE_KEYS=['sha256','bytes','path','title','frames','seconds','chapters','subtitles',
            'compared','mean_error','max_error','max_unchanged','subtitle_sha256']
ZIP_KEYS=['sha256','bytes','path','entries','welcome','episodes','concepts','drills','cases','relay','pages','exercises','details']
CUE=re.compile(r'(?m)^(\d+)\n\d\d:[0-5]\d:[0-5]\d,\d{3} --> \d\d:[0-5]\d:[0-5]\d,\d{3}\n')

def tsv(fields,records):
    stream=StringIO()
    writer=csv.DictWriter(stream,delimiter='\t',fieldnames=fields,lineterminator='\n')
    writer.writeheader()
    writer.writerows(records)
    return stream.getvalue()

def record(path,title,caption,meta,frames,chapters,subtitles):
    assert path.is_file() and path.suffix=='.mp4' and not path.is_symlink(),path
    assert path.stat().st_size==meta['bytes'] and meta['bytes']>0
    assert re.fullmatch('[0-9a-f]{64}',meta['sha256'])
    assert meta['frames']==frames and meta['chapters']==chapters and meta['subtitles']==subtitles
    assert meta['compared']>=subtitles and meta['compared']<=frames
    assert 0<=meta['maxSame']<72 and 0<=meta['meanError']<=meta['largest']<=6
    assert 36<=meta['stats']['min']<=meta['stats']['max']<=254
    assert abs(meta.get('duration',meta.get('seconds'))-frames/24)<1/24+.001
    assert [int(n)for n in CUE.findall(caption.read_text(encoding='utf-8'))]==list(range(1,subtitles+1))
    return dict(sha256=meta['sha256'],bytes=meta['bytes'],path=path.relative_to(OUT).as_posix(),
                title=title,frames=frames,seconds=f'{frames/24:.3f}',chapters=chapters,subtitles=subtitles,
                compared=meta['compared'],mean_error=f"{meta['meanError']:.4f}",
                max_error=f"{meta['largest']:.4f}",max_unchanged=meta['maxSame'],subtitle_sha256=digest(caption))

def primary(f,audio):
    k=f['id']
    path=checked_video(f,audio)
    item=json.loads((CACHE/(k+'.json')).read_text(encoding='utf-8'))
    movie=film_data(k)
    assert movie['id']==k and movie['duration']==f['duration']
    assert re.fullmatch('SHA256=[a-f0-9]{64}',item['stream'])
    assert f['title']==movie['title']
    if k=='00':
        assert movie['stage']==0 and [s['stage']for n in movie['nodes']for s in n['steps']if s.get('stage')]==list(range(1,11))
    else:assert f['codes']==[n['code']for n in movie['nodes']]
    return record(path,f['title'],GUIDES/'字幕'/(k+'.srt'),item,math.ceil(f['duration']*24),
                  len(movie['nodes'])+1,len(movie['subs']))

def extra(label,q):
    path=OUT/(NAME+'-'+label)/q['file']
    item=q.get('record')
    if not item:
        log=CACHE.parent/GROUPS[label]/(q['id']+'.json')
        item=json.loads(log.read_text(encoding='utf-8'))
    assert item['id']==q['id'] and item['items']==[e['id']if label=='变式练习'else e['key']for e in q['items']]
    assert digest(path)==item['sha256']
    caption=path.with_suffix('.srt')
    assert digest(caption)==item['srt']
    return record(path,label+' · '+q['title'],caption,item,q['frames'],len(q['items']),item['subtitles'])

def videos(partial=False):
    rows=[];audio=voice();pending=[]
    for f in [film_data('00'),*FILMS]:
        k=f['id']
        if partial and not ((CACHE/(k+'.json')).is_file() and (PRODUCT/'视频'/(k+'.mp4')).is_file()):
            pending.append(k);continue
        try:
            rows.append(primary(f,audio))
        except AssertionError as ex:
            if not partial or '在校验后更改' not in str(ex):raise
            pending.append(k)
    for label,plan in [('变式练习',drill_plan),('概念辨析',short_plan),('再问一步',case_plan),('按页推演',page_plan),('章末解题',exercise_plan),('分步精讲',detail_plan)]:
        for q in plan(not partial):
            if partial:
                log=CACHE.parent/GROUPS[label]/(q['id']+'.json')
                if not log.exists() or not (OUT/(NAME+'-'+label)/q['file']).is_file() or 'chapters'not in json.loads(log.read_text()):
                    pending.append(label+q['id']);continue
            rows.append(extra(label,q))
    relay=PRODUCT/'视频'/(RELAY+'.mp4')
    if partial and not ((CACHE.parent/'handoff/49-processes.json').is_file()and relay.is_file()):
        pending.append(RELAY)
    else:
        q=relay_plan(True);info=q['record']
        assert digest(relay)==info['sha256']and digest(relay.with_suffix('.srt'))==info['srt']
        rows.append(record(relay,RELAY,relay.with_suffix('.srt'),info,q['frames'],len(q['items']),96))
    if partial:
        print('本次按当前版本核对到',len(rows),'个视频。其余',len(pending),'个仍在制作或复核。')
        print('通过的文件',', '.join(q['path'].split('/')[-1].removesuffix('.mp4') for q in rows))
        return rows
    assert len(set(r['path']for r in rows))==len(set(r['sha256']for r in rows))==len(rows)==230
    for group,frames,caps,chapters in [(rows[:1],3817,38,7),(rows[1:77],840134,9039,509),(rows[77:87],84549,456,76),(rows[87:97],158014,1013,189),(rows[97:107],160961,1048,191),(rows[107:181],785194,6123,788),(rows[181:205],179935,1190,238),(rows[205:229],789102,5374,487),(rows[229:],20167,96,11)]:
        assert sum(r['frames']for r in group)==frames
        assert sum(r['chapters']for r in group)==chapters
        assert sum(r['subtitles']for r in group)==caps
    return rows

def srt_milliseconds(stamp):
    assert re.fullmatch(r'\d\d:[0-5]\d:[0-5]\d,\d{3}',stamp),stamp
    h,m,s,ms=map(int,re.split('[:,]',stamp))
    return ((h*60+m)*60+s)*1000+ms

def cue_text(clip,start,line,parts):
    """精讲 SRT 在每段首句标出教材位置，在步骤起点加上面板的标题和解释。"""
    if not clip['key'].startswith('explain/'):return line
    if not start:
        code=clip['unit']
        total=parts[code]
        position=clip['key'].split('/')
        assert position[1]==code and 2<=len(position)<=3
        part=int(position[2]) if len(position)==3 else 1
        assert 1<=part<=total
        suffix=f'（{part}/{total}）' if total>1 else ''
        return f"{code}{suffix} {clip['title']} · 第 {clip['page']} 页\n{line}"
    scene=clip['film']['nodes'][0]
    last={'at':scene['recap'],'title':'看全景','cause':scene['takeaway']}
    for step in reversed([*scene['steps'],last]):
        if step['at']<=start:
            if start-step['at']<.25:return step['title']+'　'+step['cause']+'\n'+line
            break
    return line

def check_captions(html,partial=False):
    """逐一复查最终播放器、整部字幕和画面帧号。合辑中每段的相对秒数需要加起始帧。"""
    plan=json.loads(html.decode().split('id="library">',1)[1].split('</script>',1)[0])
    fps=plan['fps']
    assert fps==24
    if not partial:assert len(plan['files'])==230
    clips=[[] for _ in plan['files']]
    parts=Counter(c['unit'] for c in plan['clips'] if c['key'].startswith('explain/'))
    if not partial:assert len(parts)==402 and sum(parts.values())==487
    for c in plan['clips']:
        assert 0<=c['index']<len(clips)
        clips[c['index']].append(c)
    checked=segments=cues=0
    for f,group in zip(plan['files'],clips):
        source=(PRODUCT/f['file'].replace('视频/','字幕/')).with_suffix('.srt').resolve()
        assert source.is_relative_to(OUT.resolve())
        if partial and not source.exists():continue
        blocks=source.read_text(encoding='utf-8-sig').strip().split('\n\n')
        seen=previous=cursor=0
        for c in sorted(group,key=lambda q:q['from']):
            assert c['from']==cursor<c['until'] and c['cues'],c['key']
            cursor=c['until']
            for start,end,line in c['cues']:
                assert seen<len(blocks),(source,c['key'],seen)
                number,stamp,text=blocks[seen].split('\n',2)
                lo,hi=map(srt_milliseconds,stamp.split(' --> '))
                seen+=1
                where=(source.name,c['key'],number)
                assert number==str(seen) and previous<=lo<hi<=round(f['frames']*1000/fps),where
                assert (lo,hi)==tuple(round((c['from']/fps+t)*1000)for t in (start,end)),where
                assert text==cue_text(c,start,line,parts),where
                previous=hi
        assert seen==len(blocks) and cursor==f['frames'],source
        checked+=1
        segments+=len(group)
        cues+=seen
    if not partial:assert (checked,segments,cues)==(230,2057,24377)
    print(f'逐句核对 {checked} 部影片的 {segments} 个片段、{cues} 条整部字幕和播放器时间。',flush=True)

def check_playlist(raw,movies):
    rows=raw.decode('utf-8-sig').splitlines()
    assert rows[0]=='#EXTM3U' and len(rows)==1+2*len(movies)
    assert rows[2::2]==list(movies)
    for tag,(path,movie) in zip(rows[1::2],movies.items()):
        match=re.fullmatch(r'#EXTINF:(\d+),(.+)',tag)
        # 原始时长与向上取整的帧数之差小于一帧；播放列表只保留整数秒。
        assert match and abs(int(match[1])-movie['frames']/24)<=.5+1/24,path

def packages(movies):
    assert movies[0]['path']==NAME+'/视频/00.mp4'
    primary_map={r['path'][-6:-4]:r for r in movies[1:77]}
    mic=json.loads((ROOT/'web/route/concepts.js').read_text(encoding='utf-8').split('=',1)[1].strip().rstrip(';'))
    plans=[('离线课堂',OUT/(NAME+'-离线课堂.zip'),list(primary_map)),
           ('正课',OUT/(NAME+'-全套视频.zip'),list(primary_map))]
    for k in range(1,11):
        ids=[f['id']for f in stage_films(k)]
        name=f"{k:02d} {STAGES[k-1]['name']}（{ids[0]}-{ids[-1]}）.zip"
        plans.append(('正课',OUT/'分阶段视频'/name,ids))
    plans.extend((label,OUT/(NAME+'-'+label+'.zip'),[])for label in GROUPS)
    rows=[];audio=voice()
    for kind,zfile,ids in plans:
        welcome='01'in ids
        with ZipFile(zfile) as bundle:
            names=set(bundle.namelist())
            assert {'index.html',HASHES,'打开前请读.txt'}<=names
            assert len(names)==len(bundle.namelist())
            listing={}
            for s in bundle.read(HASHES).decode().splitlines():
                h,p=s.split('  ',1)
                assert re.fullmatch('[a-f0-9]{64}',h) and p not in listing and p!=HASHES
                listing[p]=h
            assert set(listing)==names-{HASHES}
            for name,h in listing.items():
                with bundle.open(name)as stream:
                    assert hash_stream(stream)==h,(zfile,name)
            if len(ids)==76:
                mode='web' if kind=='离线课堂' else 'video'
                entry=start.build(INDEX,WEB,mode)
                assert listing[start.ENTRY]==digest(entry)
                start.check(entry,names,mode)
            mp4={}
            if welcome:assert listing['字幕/00.srt']==movies[0]['subtitle_sha256']
            if kind=='正课':
                films=[f for f in FILMS if f['id'] in ids]
                assert listing['index.html']==digest(page(films)),zfile
                assert listing[INFONAME]==digest(info(False,films)),zfile
                assert listing['workbook.pdf']==digest(WEB/'workbook.pdf')
                assert listing['封面/mark.webp']==digest(COVER)
                assert all(listing['封面/'+k+'.webp']==digest(WEB/'art'/(k+'.webp')) for k in ids)
                if welcome:mp4['视频/00.mp4']=movies[0]
                mp4.update({'视频/'+k+'.mp4':primary_map[k]for k in ids})
                check_playlist(bundle.read('学习路线.m3u8'),mp4)
                if welcome:
                    assert '视频/00.mp4' in bundle.read('学习路线.m3u8').decode().splitlines()
                    assert 'href="视频/00.mp4"' in bundle.read('index.html').decode()
                if len(ids)==76:
                    assert 'href="按顺序看全套.html"' in bundle.read('index.html').decode()
                    for k,v in learner_notes('mp4').items():assert listing[k]==digest(v),k
                    screen=screening_files(movies)
                    for p,v in screen.items():assert listing[p]==digest(v)
                    check_captions(screen['按顺序看全套.html'])
                    assert movies[-1]['path']==NAME+'/视频/'+RELAY+'.mp4'
                    mp4['视频/'+RELAY+'.mp4']=movies[-1]
                    assert listing['字幕/'+RELAY+'.srt']==movies[-1]['subtitle_sha256']
                    assert listing['章末解题.html']==digest(exercise_page())
                    assert 'href="章末解题.html"' in bundle.read('index.html').decode()
                    assert listing['动手推演.html']==digest(lab_page())
                    assert 'href="动手推演.html"' in bundle.read('index.html').decode()
                    assert listing['分步精讲.html']==digest(detail_page())
                    assert 'href="分步精讲.html"' in bundle.read('index.html').decode()
                    assert listing['按页推演.html']==digest(study_page())
                    assert 'href="按页推演.html"' in bundle.read('index.html').decode()
                    assert listing['阶段导览.html']==digest(overview_page())
                    assert 'href="阶段导览.html"' in bundle.read('index.html').decode()
                    assert listing['书车结业推演.html']==digest(fieldwork_page())
                    assert 'href="书车结业推演.html"' in bundle.read('index.html').decode()
                    assert listing['贯通练习.html']==digest(relay_page())
                    assert 'href="贯通练习.html"' in bundle.read('index.html').decode()
                assert all(listing['字幕/'+k+'.srt']==r['subtitle_sha256'] for k,r in primary_map.items() if k in ids)
                assert '学习路线.m3u8'in names and 'workbook.pdf'in names
            elif kind=='离线课堂':
                current=web_files()
                assert set(current)==set(listing)
                for name,source in current.items():
                    h=audio[name][1] if name in audio else digest(source)
                    assert listing[name]==h,name
                assert all(listing['字幕/'+k+'.srt']==r['subtitle_sha256']for k,r in primary_map.items())
            else:
                mp4={Path(r['path']).name:r for r in movies[77:] if r['path'].startswith(NAME+'-'+kind+'/')}
                assert all(listing[p[:-4]+'.srt']==r['subtitle_sha256']for p,r in mp4.items())
                check_playlist(bundle.read(kind+'.m3u8'),mp4)
                if kind in ('变式练习','概念辨析','再问一步'):
                    assert listing['小约.webp']==digest(COVER)
                    entry=drill_page(drill_plan()) if kind=='变式练习' else short_page(short_plan(cases=kind=='再问一步'))
                    assert listing['index.html']==digest(entry),zfile
            # 校对未压缩目录和分发文件。主课和各种配套影片都可单独打开。
            if kind!='离线课堂' and (not ids or len(ids)==76):
                base=PRODUCT if ids else OUT/(NAME+'-'+kind)
                for name,h in listing.items():
                    if name not in mp4:assert digest(base/name)==h,(base,name)
                assert (base/HASHES).read_bytes()==bundle.read(HASHES),base
            if kind=='章末解题':
                assets=exercise_assets(exercise_plan())
                assert all(listing[k]==digest(v)for k,v in assets.items())
                assert len(mp4)==24 and len(names)==len(assets)+2*len(mp4)+1
            if kind=='分步精讲':
                assets=detail_assets(detail_plan())
                assert all(listing[k]==digest(v)for k,v in assets.items())
                assert len(mp4)==24 and len(names)==len(assets)+2*len(mp4)+1
            if kind=='按页推演':
                assets=page_assets(page_plan())
                assert all(listing[k]==digest(v)for k,v in assets.items())
                assert len(mp4)==74 and len(names)==len(assets)+2*len(mp4)+1
            assert set(mp4)=={f for f in names if f.endswith('.mp4')}
            assert all(listing[p]==r['sha256']for p,r in mp4.items())
            if kind=='正课':
                content=bundle.read('index.html').decode()
                data=json.loads(content.split('<script id="data" type="application/json">',1)[1].split('</script>',1)[0])
                assert [f['id'] for f in data['films']]==ids
                assert data['concepts']==[q for q in mic if q['film']['id']in ids]
                assert data['cases']==[q for q in CASES if q['film']['id']in ids]
            count=len(names)-1
        rows.append(dict(sha256=digest(zfile),bytes=zfile.stat().st_size,path=zfile.relative_to(OUT).as_posix(),
                         entries=count,welcome=int(welcome),episodes=len(ids),concepts=189 if kind=='概念辨析'else sum(q['film']['id']in ids for q in mic),
                         cases=191 if kind=='再问一步'else sum(q['film']['id']in ids for q in CASES),
                         drills=76 if kind=='变式练习'else len(ids),relay=11 if len(ids)==76 else 0,pages=788 if len(ids)==76 or kind=='按页推演' else 0,
                         exercises=238 if len(ids)==76 or kind=='章末解题' else 0,
                         details=487 if len(ids)==76 or kind=='分步精讲' else 0))
        print('已读完',zfile.name,flush=True)
    assert len(rows)==18
    assert len(set(r['path']for r in rows))==len(set(r['sha256']for r in rows))==18
    return rows

def save(dest,body,check):
    if check:
        assert dest.read_text(encoding='utf-8')==body,'清单与成品不同 '+str(dest)
    elif not dest.exists() or dest.read_text(encoding='utf-8')!=body:
        temp=dest.with_suffix(dest.suffix+'.part')
        temp.write_text(body,encoding='utf-8',newline='\n')
        temp.replace(dest)

def main():
    arg=argparse.ArgumentParser(description=__doc__)
    action=arg.add_mutually_exclusive_group(required=True)
    action.add_argument('--write',action='store_true',help='全套成片与压缩包通过检查后更新清单')
    action.add_argument('--check',action='store_true',help='复查已有清单和压缩包内全部文件')
    action.add_argument('--ready',action='store_true',help='仅统计当前通过本版验片的影片，不写清单')
    args=arg.parse_args()
    if not __debug__:raise RuntimeError('请启用 Python 断言')
    content=videos(args.ready)
    if args.ready:return
    archives=packages(content)
    reports=[(VIDEO,tsv(MOVIE_KEYS,content)),(PACKAGES,tsv(ZIP_KEYS,archives))]
    checks=''.join(f'{r["sha256"]}  {r["path"]}\n' for r in content+archives)
    entry=start.build(INDEX,WEB,'library',archives)
    logbook=start.logbook(INDEX,WEB)
    schedule=OUT/start.SCHEDULE
    source=WEB/'timetable.pdf'
    if not args.check and (not schedule.exists() or digest(schedule)!=digest(source)):
        part=schedule.with_suffix('.pdf.part')
        part.write_bytes(source.read_bytes())
        part.replace(schedule)
    assert digest(schedule)==digest(source),schedule
    start.check(entry,{start.CHECKSUM,start.LOGBOOK}|{p.relative_to(OUT).as_posix() for p in OUT.rglob('*')if p.is_file()},'library')
    for name,src in reports+[(OUT/start.CHECKSUM,checks),(OUT/start.LOGBOOK,logbook.decode()),(OUT/start.ENTRY,entry.decode())]:save(name,src,args.check)
    print('核对了',len(content),'个视频和',len(archives),'个压缩包')
    print('画面',sum(r['frames']for r in content),'帧，检查',sum(r['compared']for r in content),'个时间点，字幕',sum(r['subtitles']for r in content),'条。')

if __name__=='__main__':main()
