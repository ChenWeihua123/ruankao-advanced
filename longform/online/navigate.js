// Web-only entry points share the signed-in Site, but never persist a URL or a credential.
$('spot').hidden=!hasFilm(0);
$('retry').onclick=()=>{
 const t=cleanTime((Number.isFinite(v.currentTime)&&v.currentTime>0?v.currentTime*1000:0)||pending||startAt);
 v.load();load(active,t,true,false)
};
function openLocation(first){
 const p=new URLSearchParams(location.hash.slice(1));
 const code=p.get('section');
 const section=code&&Object.hasOwn(ref,code);
 const dest=section?at(code):null;
 const specified=p.has('chapter')&&/^\d{1,2}$/.test(p.get('chapter'))&&hasFilm(+p.get('chapter'));
 const n=dest?dest[0]:specified?+p.get('chapter'):active;
 const pos=dest?dest[1]:specified&&p.has('t')&&Number.isFinite(+p.get('t'))?Math.max(0,+p.get('t')*1000):0;
 if(!first&&!dest&&!specified)return;
 if(n===0&&active>0)state.lastChapter=active;
 load(n,pos,false,!first);
 // A cross-site link is not a user playback gesture. Preload the matched frame
 // on deep links and wait for Play to keep both sound and autoplay predictable.
 if(pos>0&&v.readyState<1){
  pending=cleanTime(pos);v.preload='auto';v.load();
 }
 drawNav();renderBrowse();
}
openLocation(true);
window.addEventListener('hashchange',()=>openLocation(false));
