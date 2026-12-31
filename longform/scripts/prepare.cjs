const fs=require('node:fs');
const path=require('node:path'),esbuild=require('esbuild');
process.chdir(path.resolve(__dirname,'..'));
require('./assemble.cjs');
const rows=require('../work/plans/catalog.json');
if(fs.existsSync('work/plans/Promo.json'))rows.push(require('../work/plans/Promo.json'));
let imports=[],registrations=[],components=[];
for(const r of rows) {
 const {id,width,height,fps,frames}=r;
 imports.push('import plan'+id+' from "../work/plans/'+id+'.json";');
 const audio=fs.existsSync('public/mix/'+id+'.m4a')?'<Audio name="成片混音" src={staticFile("mix/'+id+'.m4a")}/>':'';
 components.push('const '+id+' = () => <Timeline book={plan'+id+'}>'+audio+'</Timeline>;');
 registrations.push('    <Composition id="'+id+'" component={'+id+'} width={'+width+'} height={'+height+'} fps={'+fps+'} durationInFrames={'+frames+'}/>');
}
fs.writeFileSync('src/Root.jsx',[
 '// Registration is generated from the locked, sample-aligned edit by scripts/prepare.cjs.',
 "import React from 'react';","import {Composition, staticFile} from 'remotion';","import {Audio} from '@remotion/media';",
 "import {Timeline} from './Timeline';",...imports,'',...components,'',
 'export const RemotionRoot = () => (','  <>',...registrations,'  </>',');',''
].join('\n'));
esbuild.buildSync({entryPoints:['src/Timeline.jsx'],bundle:true,minify:false,platform:'node',packages:'external',format:'cjs',outfile:'work/timeline.cjs'});
