"""独立解码并核对项目课的响度、峰值、长停顿和口播字幕。读发布数据，无需录音工程。"""
import argparse
from bisect import bisect_right
from hashlib import sha256
import json
import math
from pathlib import Path
import re
import statistics
import subprocess
import sys

from package import WEB, CACHE, FILMS, film_data, voice, digest

REPORT = CACHE.parent / 'voice-review'
KEYS = ['00'] + [f['id'] for f in FILMS]
# 无声的限时练习只豁免口播存在性检查，照常核对其时间、长度与字幕。
QUESTIONS = {'22': ('13.4.1', 2.750, 32.950), '66': ('23.1.2', 66.682, 98.942)}
EFFECT = 'silencedetect=n=-44dB:d=1.2,ebur128=peak=sample+true:framelog=verbose'
def read_audio(p):
    cmd=['ffmpeg','-v','info','-nostdin','-nostats','-xerror','-filter_threads','1',
         '-threads','1','-i',str(p),'-vn','-map','0:a','-af',EFFECT,'-f','null','-']
    raw=subprocess.run(cmd,capture_output=True,check=True,text=True).stderr
    summary=raw.rsplit('Summary:',1)[1]
    def value(pattern):
        match=re.search(pattern,summary)
        if not match:raise ValueError('无法解析 FFmpeg 输出 '+summary[:240])
        return float(match.group(1))
    result=dict(integrated=value(r'\bI:\s+([-.0-9]+) LUFS'),spread=value(r'LRA:\s+([-.0-9]+) LU'),
                peak=value(r'Sample peak:\s+Peak:\s+([-.0-9]+) dBFS'),
                true_peak=value(r'True peak:\s+Peak:\s+([-.0-9]+) dBFS'))
    begin=[float(t) for t in re.findall(r'silence_start:\s+([.\d]+)',raw)]
    ends=[float(t) for t in re.findall(r'silence_end:\s+([.\d]+)',raw)]
    assert len(begin)==len(ends) and len(begin)>0
    result['intervals']=[(a,b)for a,b in zip(begin,ends)]
    assert all(a>=0 and b-a>=1.18 for a,b in result['intervals'])
    return result

def timings(data,quiet):
    # 对暂停、整段复盘、片尾及主要讲述分别处理。不将留给学员读题的时间当成漏录。
    claims=[(n['code'],n['at'],n['recap'])for n in data['nodes']if n.get('practice')]
    practice=QUESTIONS.get(data['id'])
    assert claims==([practice]if practice else [])
    timed=0
    spoken=0
    widths=[]
    suspicious=[]
    starts=[v[0]for v in quiet]
    for i,(a,b,title)in enumerate(data['subs'],1):
        assert a<b<=data['duration'] and title
        count=sum(1 if ord(c)>255 else .57 for c in title if c.strip()and c not in '，、？！；。')
        widths.append(count/(b-a))
        if practice and practice[1]<=a<practice[2]:
            timed+=1
            assert any(l<=a+.08 and r>=b-.08 for l,r in quiet),('读题时间内有意外音频',i,title)
            continue
        spoken+=1
        start=max(0,bisect_right(starts,a)-1)
        for l,r in quiet[start:]:
            if l>=b: break
            overlap=min(r,b)-max(l,a)
            if overlap>max(.6,(b-a)*.52):
                suspicious.append([i,round(a,2),round(overlap,2),title])
    return dict(timed=timed,spoken=spoken,median_rate=round(statistics.median(widths),2),
                fastest=round(max(widths),2),suspicious=suspicious)

def check(ident,meta,force=False):
    key=f'voice/{ident}.m4a'
    size,h=meta[key]
    path=WEB/key
    assert path.stat().st_size==size and digest(path)==h
    data=film_data(ident)
    assert data['id']==ident
    name=REPORT/(ident+'.json')
    key=sha256((h+EFFECT+'-1').encode()).hexdigest()
    info={}
    if name.exists()and not force:
        prev=json.loads(name.read_text(encoding='utf8'))
        if prev['signature']==key:info=prev['measurements']
    if not info:info=read_audio(path)
    end=info['intervals'][-1][1]
    assert abs(end-data['duration'])<.067,(end,data['duration'])
    assert all(math.isfinite(info[k])for k in ('integrated','spread','peak','true_peak'))
    quality=timings(data,info['intervals'])
    result=dict(signature=key,id=ident,measurements=info,**quality)
    temp=name.with_suffix('.json.part')
    temp.write_text(json.dumps(result,ensure_ascii=False,indent=1)+'\n',encoding='utf-8')
    temp.replace(name)
    return result

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('episodes',nargs='*',help='00 先导片，01 至 76 为课程。省略编号核对全部。')
    p.add_argument('--fresh',action='store_true',help='忽略本机解码测量缓存')
    args=p.parse_args()
    if not __debug__:p.error('需要启用 Python 断言')
    entries=args.episodes or KEYS
    if not set(entries)<=set(KEYS)or len(entries)!=len(set(entries)):p.error('请按 00、01 至 76 的编号指定影片，不得重复')
    REPORT.mkdir(exist_ok=True,parents=True)
    rows=[]
    manifest=voice()
    for ident in entries:
        r=check(ident,manifest,args.fresh)
        levels=r['measurements']
        rows.append(r)
        print(ident,levels['integrated'],'LUFS',levels['true_peak'],'dBTP',
              '课堂讲解',r['spoken'],'限时读题',r['timed'],'待核对',len(r['suspicious']),flush=True)
    power=[r['measurements']['integrated'] for r in rows]
    peak=max(r['measurements']['true_peak']for r in rows)
    count=sum(r['spoken']+r['timed']for r in rows)
    print(len(rows),'条音轨，响度范围',min(power),'至',max(power),'LUFS，最高真峰值',peak,'dBTP')
    print(count,'条字幕，其中',sum(r['timed']for r in rows),'条用于限时读题。')
    if entries==KEYS:
        assert count==9077
        assert [r['id']for r in rows if r['timed']]==list(QUESTIONS)
    skipped=[(r['id'],e)for r in rows for e in r['suspicious']]
    if skipped:print('长静音与字幕重合，需检查',skipped)
    if peak>=0 or max(power)-min(power)>4.5 or skipped:return 1
    return 0

if __name__=='__main__':
    sys.exit(main())
