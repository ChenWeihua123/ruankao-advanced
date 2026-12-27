from pathlib import Path
import json,sys
import os
here = Path(__file__).resolve().parent
base=here.parents[3]/'web'
os.chdir(here)
js=Path('pocket.js').read_text()
d=Path('lib.json').read_text().replace('<','\\u003c').replace('>','\\u003e')
root=Path('index.template').read_text()
for k,v in [('__CSS__',Path('style.css').read_text()),('__ART__',(base/'atlas-art.js').read_text()),('__ICON__',(base/'media/brand.svg').read_text().strip()),('__DATA__',d),('__APP__',js)]:
 assert k in root
 root=root.replace(k,v)
for b in ['index.html','高项随身讲义.html']:
 text=root.replace('!!window.__pack','true' if b=='index.html' else 'false')
 assert text.count('<script')==3 and text.count('</script>')==3
 assert '/workspace/' not in text
 Path(b).write_text(text)
 print(len(text),b)
