"""核对第 4 版持有副本的书签、标题、页码、图表编号与课堂编号，不导出原书正文。"""
from pathlib import Path
import argparse, csv, hashlib, json, re, unicodedata
from collections import defaultdict,Counter
import fitz

ROOT=Path(__file__).resolve().parents[2]
WEB=ROOT/'web'/'route'
SOURCE=ROOT/'信息系统项目管理师'
LOCAL=ROOT/'tools'/'local'/'route'
EDITION=SOURCE/'信息系统项目管理师第四版.pdf'
# 以下差异已对本版影印页逐一目视复核。始终先校验整份文件的摘要。
# 第 245、314 页正文用“制订”，PDF 书签用“制定”。索引采用正文标题。
BOOKMARK_VARIANTS={'8.4':245, '10.7':314}
# 字形混淆 1/l、1/t、5/s。以印刷编号为准，记录页号，不修改 PDF。
PRINTED_HEADINGS={'5.4.1':170,'12.1.4':360,'12.3.1':364,'15.5.2':449,
                  '15.6.2':454,'16.3.1':476,'16.5.2':490}
PRINTED_FIGURES={'f1-11':34,'f6-11':216,'f17-2':510,'f23-11':690}
# 第 40 页“表 2-1”后面的标题以“4G”开头，去空格后会误读成“表 2-14”。
FALSE_MATCHES={'t2-14':[40]}

def compact(v):
    return re.sub(r'[\s\u200b\u3000]+','',unicodedata.normalize('NFKC',v))
def catalogue():
    src=(SOURCE/'README.md').read_text(encoding='utf-8').split('## 教材目录\n')[-1]
    chapters=re.findall(r'\[第(\d+)章 ([^\]]+?)\]\(#.+?\) \| (\d+) \|',src)
    entries=re.findall(r'^\s*- (?:\*\*)?(\d+(?:\.\d+){1,2})\s+(.+?)(?:\*\*)?（第 (\d+) 页）',src,re.M)
    assert len(chapters)==24 and len(entries)==542
    return {c:(t,int(n))for c,t,n in chapters+entries}
def input_file(src):
    with (ROOT/'docs/local-media.tsv').open(encoding='utf-8')as t:
        row=next(r for r in csv.DictReader(t,delimiter='\t')if r['path']==EDITION.relative_to(ROOT).as_posix())
    assert src.stat().st_size==int(row['bytes'])
    with src.open('rb')as f:
        assert hashlib.file_digest(f,'sha256').hexdigest()==row['sha256']
    pdf=fitz.open(src)
    assert len(pdf)==752 and not pdf.needs_pass
    return pdf
def lessons():
    idx=json.loads((WEB/'index-data.js').read_text(encoding='utf-8').split('=',1)[1].rstrip(';\n'))
    notes={}
    for file in sorted((WEB/'notes').glob('*.js')):
        for u in json.loads(file.read_text(encoding='utf-8').split('"]=',1)[1].rstrip(';\n')):
            if u.get('chapter',25)<=24:
                assert u['code']not in notes
                notes[u['code']]=u
    assert len(notes)==426
    figures={a['key']:a for u in notes.values()for a in u.get('figures',[])}
    assert len(figures)==339
    return idx,notes,figures
def check(src):
    index,notes,figures=lessons()
    catalog=catalogue();offset=15
    pdf=input_file(src)
    outline={}
    for level,title,n in pdf.get_toc():
        m=re.match(r'^(?:第(\d+)章|(\d+\.\d+))\s*(.*)',title)
        if not m:continue
        c=m[1]or m[2]
        assert c not in outline
        outline[c]=(m[3],n-offset)
    expect={c for c in catalog if c.count('.')<2}
    assert expect==set(outline)
    errors=[(c,t,n,catalog[c])for c,(t,n)in outline.items() if compact(t)!=compact(catalog[c][0])or n!=catalog[c][1]]
    print('正文书签',len(outline),'条，书签与目录的差异',len(errors),errors[:10],flush=True)
    for c,t,n,(book_title,book_page) in errors:
        assert n==book_page==BOOKMARK_VARIANTS.get(c) and t.replace('制定','制订')==book_title,(c,t,n)
    assert all(u['page']==catalog[c][1]and (u['kind']=='exercise'or catalog[c][0]in u['caption'])for c,u in notes.items())
    # 不保存全文。逐页核对 OCR 后只留编号与计数。OCR 文字和标题字形可能不同。
    heads=defaultdict(list);art=defaultdict(list);figures_seen=set()
    for code,(title,n) in catalog.items():
        if code.count('.')==2:heads[n].append((code,title))
    for k,v in figures.items():
        for n in range(v['first'],v['last']+1):art[n].append(k)
    stats=Counter();noheads=[];bypage={};extra=defaultdict(list);bytitle=[]
    keys=set()
    for n in range(1,731):
        page=pdf[n+offset-1];raw=page.get_text('text')
        assert page.rect.width>0 and page.rect.height>0 and (raw.strip()or page.get_images())
        if raw.strip():stats['ocr_pages']+=1
        stats['pages']+=1
        clean=compact(raw)
        clean=clean.translate(str.maketrans('一－–—．。','----..'))
        for code,title in heads[n]:
            if code in clean:stats['heading_num']+=1
            elif compact(title)in compact(raw):
                stats['heading_title']+=1;bytitle.append(code)
            else:noheads.append(code)
        for k in art[n]:
            ident=('图' if k.startswith('f')else '表')+k[1:]
            if re.search(re.escape(ident)+r'(?!\d)',clean):
                stats['label']+=1;figures_seen.add(k)
        for m in re.finditer(r'([图表])([1-9]\d?)-([1-9]\d?)(?!\d)',clean):
            code=('f' if m[1]=='图'else 't')+m[2]+'-'+m[3]
            if code not in figures:extra[code].append(n)
        refs=index['byPage'][str(n)]
        assert refs and all(c in notes and any(r[0]==n and r[1]==t for r in notes[c]['refs'])for c,t in refs)
        stats['prompts']+=len(refs)
        keys.update(k for k,_ in refs)
        bypage[n]={'print':n,'pdf':n+offset,'refs':len(refs),'ocr':len(clean),'keywords':[c for c,_ in refs]}
    stats['heading_review']=len(noheads)
    stats['figures']=len(figures)
    stats['figure_number']=len(figures_seen)
    unverified=[k for k,v in figures.items() if k not in figures_seen]
    stats['figure_review']=len(unverified)
    assert len(bypage)==730 and stats['prompts']==788
    assert set(notes)==set(c for c in catalog if '.'in c and not any(k.startswith(c+'.')for k in catalog))
    for code in noheads+bytitle:
        assert PRINTED_HEADINGS.get(code)==catalog[code][1],('复核小节',code,catalog[code][1])
    for k in unverified:
        assert figures[k]['first']<=PRINTED_FIGURES.get(k,0)<=figures[k]['last'],('复核图表',k)
    assert all(FALSE_MATCHES.get(k)==pages for k,pages in extra.items()),('复核多出的图表',extra)
    assert len(figures_seen)+len(unverified)==339
    assert stats['heading_num']+len(noheads)+len(bytitle)==398
    assert len(outline)==168 and all(code in notes for code in keys)
    stats.update(bookmarks=len(outline),sections=144,subsections=398,units=len(notes),items=sum(len(u.get('bookTasks',[]))for u in notes.values()))
    print(dict(stats),'未直接识别的小节',noheads[:18],'图表',unverified[:10],'需排查额外编号',len(extra))
    print('本版核对通过。含影印页复核的小节',len(noheads+bytitle),'项，图表',len(unverified),'项。')
    report=dict(stats=stats,bookmarks=errors,bytitle=bytitle,headings=[(c,catalog[c][1])for c in noheads],
                figures=[(k,figures[k]['first'],figures[k]['last'])for k in unverified],extra=extra,pages=bypage)
    LOCAL.mkdir(parents=True,exist_ok=True)
    (LOCAL/'book-audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    pdf.close()
    return report
if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('pdf',type=Path,nargs='?',default=EDITION,help='已持有的教材副本，仅核验本地文件')
    check(cli.parse_args().pdf)
