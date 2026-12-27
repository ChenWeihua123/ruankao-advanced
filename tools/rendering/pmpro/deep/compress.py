from pathlib import Path
import re,base64,json,hashlib,sys,zlib,shutil,subprocess as sp
here=Path(__file__).resolve().parent
plain=here/'plain'
packs=here/'pack'
site=here.parents[3]/'web'
packs.mkdir(exist_ok=True)
packNames='major exam bridge weave atlas board evidence workshop margin solutions timed studio sheets videos review outline drills cross clinic supplement reel reading'.split()
vendors=Path(sp.check_output(['node','-p',"require.resolve('pako')"]).decode().strip()).parent
inflate=(vendors/'dist/pako_inflate.min.js').read_text().strip()
license=(vendors/'LICENSE').read_text().strip()
version=json.loads((vendors/'package.json').read_text())['version']
head='/* pako inflate '+version+'   https://github.com/nodeca/pako\n'+license+'\n*/\n'
helper=r"""
/* 课程表按 JSON 无损压缩。只读取数据，不执行所读内容。浏览器、本地文件均可用。 */
const readStudyTable=(()=>{
 const base64Table='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',alphabet=new Uint8Array(128);
 for(let i=0;i<64;i++)alphabet[base64Table.charCodeAt(i)]=i;
 function bytes(text){
  const end=text.length-Number(text.endsWith('='))-Number(text.endsWith('=='));
  const a=new Uint8Array((end*6)>>>3);
  for(let head=0,j=0,t=0,carry=0;head<end;head++){
   carry=(carry<<6)|alphabet[text.charCodeAt(head)];t+=6;
   if(t>=8)a[j++]=(carry>>>(t-=8))&255;
  }
  return a
 }
 return (text,size)=>{
  const data=pako.inflate(bytes(text),{to:'string'});
  if(data.length!==size)throw new Error('课程数据未完整载入，请刷新页面。');
  return JSON.parse(data)
 }
})();
"""
(packs/'unpack.js').write_text(head+inflate+'\n'+helper)
rawtotal=0;newtotal=(packs/'unpack.js').stat().st_size;manifest={}
for k in packNames:
 f=k+'.js'
 src=(plain/f).read_text()
 header,raw=src.split('=',1)
 raw=raw.strip().rstrip(';');payload=raw.encode()
 parsed=json.loads(raw);assert parsed
 compressed=zlib.compress(payload,9)
 packed=base64.b64encode(compressed).decode()
 assert payload==zlib.decompress(base64.b64decode(packed))
 size=len(raw.encode('utf-16-le'))//2
 sha=hashlib.sha256(payload).hexdigest()
 (packs/f).write_text("/* 课程资料 · JSON / zlib / Base64 · "+str(len(payload))+" bytes */\n"+header+"=readStudyTable('"+packed+"',"+str(size)+");\n")
 manifest[f]=[re.findall(r'const\s+(\w+)$',header)[0],sha]
 rawtotal+=len(src.encode())
 newtotal+=(packs/f).stat().st_size
print('Saved',rawtotal-newtotal,rawtotal,newtotal)
(here/'manifest.json').write_text(json.dumps(manifest))
sp.run(['node',str(here/'testpack.cjs'),str(packs)],check=True)
if '--install'in sys.argv:
 for f in [*manifest,'unpack.js']:
  shutil.copyfile(packs/f,site/'data'/f)
