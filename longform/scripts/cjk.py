"""Subset local Noto CJK outlines for ReportLab. No installed fonts are modified.

The PDF embeds the used glyphs. Temporary fonts stay under work/pdf, never in
a source archive. Noto CJK is licensed under SIL OFL 1.1. The generated subset
uses a different family and preserves the source copyright and license records.
"""
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from pathlib import Path
from functools import lru_cache
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont as RegisteredFont
from hashlib import sha256
import os,sys
from collections import defaultdict
fontdir=Path(os.getenv('CJK_DIR','/usr/share/fonts/opentype/noto'))
dest=Path('work/pdf/type')
used=defaultdict(set)
@lru_cache(maxsize=2)
def source(bold):
    input=fontdir/('NotoSansCJK-%s.ttc'%('Bold' if bold else 'Regular'))
    font=TTFont(input,fontNumber=2)
    c=font.getBestCmap()
    units=font['head'].unitsPerEm
    m=font['hmtx'].metrics
    return font,c,{chr(n):m[g][0]/units for n,g in c.items()}
@lru_cache(maxsize=16384)
def width(s,bold=False):
    _,c,metrics=source(bold)
    missing={ch for ch in s if ch not in metrics}
    if missing:raise ValueError([missing,s])
    return sum(metrics[ch] for ch in s)
def name(bold=False):return 'LectureB' if bold else 'LectureR'
def mark(s,bold=False):
    used[bold].update(s)
def build(bold=False):
    font,c,metrics=source(bold)
    letters=sorted({ord(s)for s in used[bold]}|set(range(32,127)))
    # PDF encodes control characters separately.
    assert min(letters)>=32 and max(letters)<=65535
    key=sha256((str(bold)+''.join(map(chr,letters))).encode()).hexdigest()[:14]
    dest.mkdir(exist_ok=True,parents=True)
    file=dest/(name(bold)+'-'+key+'.ttf')
    if not file.exists():
        print('Preparing',name(bold),len(letters),'glyphs',flush=True)
        units=font['head'].unitsPerEm
        f=FontBuilder(units,isTTF=True)
        gset=font.getGlyphSet()
        order=['.notdef']+list(dict.fromkeys(c[v] for v in letters))
        f.setupGlyphOrder(order)
        f.setupCharacterMap({n:c[n]for n in letters})
        glyphs={}
        for g in order:
            p=TTGlyphPen(None)
            q=Cu2QuPen(p,max_err=.65,reverse_direction=True)
            gset[g].draw(q)
            glyphs[g]=p.glyph()
        f.setupGlyf(glyphs)
        f.setupHorizontalMetrics({g:font['hmtx'].metrics[g]for g in order})
        f.setupHorizontalHeader(ascent=880,descent=-120)
        names=font['name']
        human='Bold' if bold else 'Regular'
        f.setupNameTable(dict(familyName='ZXLecture',styleName=human,psName='ZXLecture-'+human,uniqueFontIdentifier='ZXLecture-'+human,
            fullName='ZXLecture '+human,copyright=names.getDebugName(0)or'',
            licenseDescription=names.getDebugName(13)or'SIL Open Font License, Version 1.1',
            licenseInfoURL=names.getDebugName(14)or'https://openfontlicense.org/'))
        f.setupOS2(sTypoAscender=880,sTypoDescender=-120,usWinAscent=1160,usWinDescent=288,usWeightClass=700 if bold else 400)
        f.setupPost(keepGlyphNames=False)
        f.setupMaxp()
        if bold:
            f.font['head'].macStyle=1
            f.font['OS/2'].fsSelection=32
        f.save(str(file))
    pdfmetrics.registerFont(RegisteredFont(name(bold),str(file)))
    return str(file)
