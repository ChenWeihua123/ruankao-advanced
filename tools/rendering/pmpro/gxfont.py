from pathlib import Path
from fontTools.fontBuilder import FontBuilder
from fontTools.ttLib import TTFont
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
import sys
src=Path('/workspace/sites/ke-du/dist')
tmp=Path('/workspace/scratch/pmpro/tmp/pdfs/english');tmp.mkdir(exist_ok=True)
chars=set(''.join(p.read_text() for p in [*src.rglob('*.js'), *Path('.').glob('manual*.py'), *Path('/workspace/ruankao-advanced').glob('*/*.md')]))
chars.update(Path('deep/plain/reading.js').read_text())
chars.update(Path('deep/plain/major.js').read_text())
chars.update(map(chr,range(32,128)))
chars.update(map(chr,range(0x2000,0x208f)))
chars.update(map(chr,range(0x2190,0x21fe)))
chars.update(map(chr,range(0x2200,0x22ff)))
chars.update('知序软考高级研习室第章卷教材精炼讲义考试大纲模拟刷题自测题目的答题纸工作手册案例论文素材备用草稿示范标注秒钟周复盘知识导引...资料索引试卷题库天读写通讲总览说明按图解学习指南闭卷答题练习分册学习路线手写原创核对改错计算输入检查易错年版辅导重点参考意见开卷课文审题填空图示听写清单上册下册答案另附二维码目录作品版权打印链接数字位置拆计算大写解题更正表格空白全真反思课后习题选项多项选择辅导手写页对照自评结果来源出处主张日课复习笔记个人记录起止时长日期第至页数通过待订正查看原始出发点来源明细现场演练页题型方法分析角色要点审题看观关卡训练专题章节重做错项日期用时分数字母准备开当前对应签字讲解计划验算勾选带回查清完应用跳转出处在线解题问题线索等级填空易混淆依据所学甲乙丙丁午休事项得分自我评价题号默写索引对应基础分册准备工程主讲答案补充校验规律查阅下载术语英文主要定位速查')
chars.update('·×÷±➜→●✓□■○◯◆①②③④⑤⑥⑦⑧⑨⑩《》【】「」～—“”‘’αβμ∑√²³≤≥≈−·•…　｜')
for weight in sys.argv[1:] or ['Regular','Bold']:
 font=TTFont('/usr/share/fonts/opentype/noto/NotoSansCJK-'+weight+'.ttc',fontNumber=2)
 upm=font['head'].unitsPerEm
 lookup=font.getBestCmap()
 mapping={ord(ch):lookup[ord(ch)] for ch in sorted(chars) if ord(ch) in lookup and ord(ch)<65536}
 order=['.notdef',*sorted(set(mapping.values())-{'.notdef'})]
 print(weight,len(order),'missing',','.join(c for c in chars if ord(c)>0x2e80 and ord(c) not in mapping)[:200],flush=True)
 builder=FontBuilder(upm,isTTF=True)
 builder.setupGlyphOrder(order);builder.setupCharacterMap(mapping)
 gs=font.getGlyphSet();ttglyphs={};metrics={}
 for key in order:
  ttp=TTGlyphPen(None)
  gs[key].draw(Cu2QuPen(ttp,1,reverse_direction=True))
  g=ttp.glyph();ttglyphs[key]=g; metrics[key]=font['hmtx'][key]
 builder.setupGlyf(ttglyphs)
 builder.setupHorizontalMetrics(metrics);builder.setupHorizontalHeader(ascent=880,descent=-120)
 builder.setupNameTable({'familyName':'ZX Study Print','styleName':weight,'fullName':'ZX Study Print '+weight,'psName':'ZXStudyPrint-'+weight,'version':'Version 1.0','licenseDescription':'Noto Sans CJK SC derivative. Licensed under the SIL Open Font License, Version 1.1.','copyright':font['name'].getDebugName(0)})
 builder.setupOS2(sTypoAscender=880,sTypoDescender=-120,usWinAscent=1160,usWinDescent=288,usWeightClass=700 if weight=='Bold' else 400)
 builder.setupPost();builder.save(tmp/(weight+'.ttf'))
