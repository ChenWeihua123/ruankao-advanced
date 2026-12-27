from fontTools.ttLib import TTFont
for x in ['Regular','Bold']:
 o=TTFont('/usr/share/fonts/opentype/noto/NotoSansCJK-'+x+'.ttc',fontNumber=2)
 o.save('fonts/SC-'+x+'.otf')
