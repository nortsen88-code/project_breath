// Subject Ø animation controller. Presentation only: it reads gameplay state and never changes movement, damage or abilities.
import{ABILITIES}from'./abilities.js';
const loop=(t,fps,n)=>(t*fps|0)%n,once=(t,fps,n)=>Math.max(0,Math.min(n-1,t*fps|0));
// highest priority first
function pick(p,a){
  const v=Math.abs(p.vx);
  if(p.hp<=0)return'death';
  if(p.wake>0)return'wake';
  if(p.morph>0)return'morph';
  if(p.inv>.7||a.name==='hurt'&&p.inv>.62)return'hurt'; // covers the end of the knockback slide
  if(p.cast)return'charge';
  if(p.burst>0)return'release';
  if(p.cool>.08||p.cool>0&&p.ground&&v<15)return'attack';
  if(!p.ground)return p.vy<-40||p.jt<.07?'jump':p.vy<=40?'apex':'fall';
  if(p.land>.09||p.land>0&&v<15)return'land';
  // braking: speed is falling out of a run (the brake itself lasts only a few physics frames)
  if(a.name==='run'&&v<a.v||a.name==='stop'&&a.t<.2&&v<=a.v)return'stop';
  if(v>15){
    if(['idle','stop','land'].includes(a.name)||a.face!==p.dir||a.name==='start'&&a.t<.08)return'start';
    return v>70?'run':'walk';
  }
  return'idle';
}
const FRAME={
  idle:(p,t)=>t%6>5.25?['twitch',once(t%6-5.25,8,6)]:['idle',loop(t,4,6)],
  start:(p,t)=>['start',once(t,25,2)],
  stop:(p,t)=>['stop',once(t,15,3)],
  walk:(p,t)=>['walk',loop(t,9,6)],
  run:(p,t)=>['run',loop(t,12,6)],
  jump:p=>['jump',p.jt<.07?0:p.vy<-140?1:2],
  apex:()=>['jump',3],
  fall:p=>['fall',p.vy>180?1:0],
  land:p=>['land',p.land>.09?0:p.land>.045?1:2],
  // the hit lands on the first frame of a swing, so anticipation is very short
  attack:p=>{const e=.32-p.cool;return[p.aim<0?'attackup':p.aim>0?'attackdown':'attack',e<.035?0:e<.1?1:e<.16?2:e<.24?3:4]},
  charge:p=>['charge',Math.min(3,p.cast.t/ABILITIES[p.cast.id].wind*4|0)],
  release:p=>['release',once(.25-p.burst,12,3)],
  morph:p=>{const e=2.6-p.morph;return['charge',Math.min(3,(e/2.6*3|0)+loop(e,4+e*3,2))]},
  hurt:p=>['hurt',once(1-p.inv,10,3)],
  death:(p,t)=>['death',once(t,9,8)],
  wake:p=>['death',2+Math.min(5,p.wake*6|0)]
};
export function animate(p,dt){
  const a=p.anim||={name:'idle',t:0,face:p.dir,v:0};
  p.burst-=dt;
  const next=pick(p,a);
  if(next!==a.name||next==='start'&&a.face!==p.dir){a.name=next;a.t=0}else a.t+=dt;
  a.face=p.dir;a.v=Math.abs(p.vx);a.frame=FRAME[next](p,a.t);
}
