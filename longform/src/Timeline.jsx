import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, Track, useCurrentFrame, useVideoConfig} from 'remotion';
import {makeStage} from '../work/atelier.cjs';

const sections = (book) => {
  const {cuts,units}=book;
  if(book.id==='Promo')return cuts.map((c,i)=>({from:c.fromFrame,len:c.end-c.fromFrame,h:c.h,cut:i}));
  const timeline=[{from:0,len:cuts[0].end,h:'开场 · '+book.edition.story,cut:0}];
  for(let i=0;i<units.length;i++){
    const u=units[i];
    timeline.push({from:u.fromFrame,len:u.end-u.fromFrame,h:u.title,cut:cuts.findIndex(c=>c.unit===i)});
  }
  timeline.push({from:cuts.at(-1).fromFrame,len:cuts.at(-1).end-cuts.at(-1).fromFrame,h:'全景回顾',cut:cuts.length-1});
  return timeline;
};
function getIndex(a,f,key){
  let lo=0,hi=a.length;
  while(lo+1<hi){
    const j=(lo+hi)>>>1;
    if(a[j][key]<=f)lo=j;else hi=j;
  }
  return lo;
}

// A single deterministic frame description is used in Studio, Chrome and the long-form
// render worker. Sequences and the frame clock remain Remotion's in all three paths.
function ChapterScene({book,scene,stage,paintTarget}){
  const fr=useCurrentFrame();
  const frame=scene.from+fr;
  const {width,height,fps}=useVideoConfig();
  const ref=useRef(null);
  const cutIndex=getIndex(book.cuts,frame,'fromFrame');
  const shot=book.cuts[cutIndex];
  const intro=interpolate(frame-shot.fromFrame,[0,fps*.34],[0,1],{
    easing:Easing.bezier(.32,0,.15,1),extrapolateLeft:'clamp',extrapolateRight:'clamp'
  });
  const blend=interpolate(frame-shot.fromFrame,[0,fps*.38],[0,1],{
    easing:Easing.inOut(Easing.cubic),extrapolateLeft:'clamp',extrapolateRight:'clamp'
  });
  const paint=(surface)=>stage.draw(surface,cutIndex,frame,{intro,blend});
  useLayoutEffect(()=>{if(ref.current)paint(ref.current)},[frame,stage]);
  if(paintTarget){
    paintTarget.frame=frame;
    paint(paintTarget.canvas);
    return null;
  }
  return <canvas ref={ref} width={width} height={height} style={{display:'block',width:'100%',height:'100%'}}/>;
}

export function Timeline({book,paintTarget,children}){
  const frame=useCurrentFrame();
  const stage=useMemo(()=>paintTarget?.stage??makeStage(book),[book,paintTarget]);
  const spans=useMemo(()=>paintTarget?.sections??sections(book),[book,paintTarget]);
  const current=getIndex(spans,frame,'from');
  const visible=paintTarget?[spans[current]]:spans;
  const timeline=visible.map(span=>(
    <Sequence key={span.from} from={span.from} durationInFrames={span.len} name={span.h}
      layout="none">
      <ChapterScene book={book} scene={span} stage={stage} paintTarget={paintTarget}/>
    </Sequence>
  ));
  if (paintTarget) return timeline;
  return (
    <AbsoluteFill style={{backgroundColor:'#ddf1fa'}}>
      <Track name={book.id==='Promo'?'一分的时间旅行':'小签的项目课'}>{timeline}</Track>
      {children?<Track name="旁白与配乐">
        {children}
      </Track>:null}
    </AbsoluteFill>
  );
}
export const newSurface=(book,canvas)=>({canvas,stage:makeStage(book),sections:sections(book),frame:-1});
