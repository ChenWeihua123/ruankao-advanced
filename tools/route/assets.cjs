'use strict';
const {out,films,stamp,file}=require('./film.cjs');
const {setup}=require('./render.cjs');
const fs=require('node:fs'),path=require('node:path');
const icons='route book-open notebook-pen library-big chevron-down chevron-right chevron-up chevron-left arrow-left arrow-right arrow-up-right circle-play circle-check play pause search clock-3 check check-check map-pin goal flag trophy target lock-keyhole arrow-up menu x bookmark bookmark-check trash-2 download file-down file-up upload graduation-cap list-video circle-help badge-check table-of-contents film panels-top-left list-checks clipboard-check calculator lightbulb volume-2 volume-x captions maximize minimize rotate-ccw rotate-cw repeat skip-forward skip-back fast-forward list-ordered layout-grid history refresh-cw timer info square-arrow-out-up-right book-marked compass monitor-play fullscreen settings-2 accessibility keyboard messages-square arrow-down filter list-restart panel-right-open external-link'.split(' ');
const glyphs={};
for(const name of icons){
 const icon=path.resolve(__dirname,'../node_modules/lucide-static/icons/'+name+'.svg');
 if(!fs.existsSync(icon)){console.log('missing',name);continue}
 glyphs[name]=fs.readFileSync(icon,'utf8').replace(/^[\s\S]*?<svg[^>]*>/,'').replace(/<\/svg>[\s\S]*$/,'').trim()
}
fs.writeFileSync(path.join(out,'icons.js'),'/* Lucide, ISC license in LUCIDE-LICENSE.txt */window.CourseIcons='+JSON.stringify(glyphs)+';\n');
fs.copyFileSync(path.resolve(out,'../LUCIDE-LICENSE.txt'),path.join(out,'LUCIDE-LICENSE.txt'));
const thumb=path.join(out,'art');fs.mkdirSync(thumb,{recursive:true});
const {pen,canvas}=setup(384);
const choices='queue link team calendar sort target server scan flag gate coins merge stamp people box desk split archive clock path team bar path coins calc test mail talk risk alert chart scale truck contract vote truck net cloud gear fix chart build book link lock law train team idea mail talk inspect shield box calc file stamp undo sign people calendar flag clock search chart train loop book people scale gauge gear truck path desk mail'.split(' ');
if(choices.length!==films.length)throw Error(choices.length+' scenes');
for(const f of films){
  pen.cover(choices[+f.id-1],+f.id);fs.writeFileSync(file(f.id,'webp',thumb),canvas.toBuffer('image/webp',91))
}
for(const [w,name] of [[1536,'banner'],[384,'mark']]){
 const {pen,canvas}=setup(w);pen.cover('book',4,name);
 fs.writeFileSync(path.join(thumb,name+'.webp'),canvas.toBuffer('image/webp',94))
}
fs.copyFileSync(path.resolve(out,'../media/brand.svg'),path.join(out,'brand.svg'));
