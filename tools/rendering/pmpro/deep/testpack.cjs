const fs=require("fs"),vm=require("node:vm"),crypto=require("node:crypto"),assert=require("node:assert/strict");
const map=require("./manifest.json"),path=__dirname;
const packed=require('node:path').resolve(process.argv[2] || __dirname+'/../../../../web/data') + '/';
let context=vm.createContext({}),start=performance.now(),time=0;
const run=x=>vm.runInContext(x,context);
run(fs.readFileSync(packed+"unpack.js","utf8"));
for(const [file,[key,digest]] of Object.entries(map)){
 const plain=fs.readFileSync(path+"/plain/"+file,"utf8"),raw=plain.slice(plain.indexOf('=')+1).trim().replace(/;$/,'');
 assert.equal(crypto.createHash("sha256").update(raw).digest("hex"),digest);
 const now=performance.now();
 run(fs.readFileSync(packed+file,"utf8"));
 time+=performance.now()-now;
 assert.equal(run('JSON.stringify('+key+')'),JSON.stringify(JSON.parse(raw)),file)
}
console.log(Object.keys(map).length+' tables loaded and compared, '+Math.round(time)+' ms to decompress and parse.');
