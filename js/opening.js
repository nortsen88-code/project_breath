// Opening sequence: Subject Ø wakes in the ward pod. Presentation only.
import{createCutscene,ramp,mix}from'./cutscene.js';
import{createCamera,updateCamera}from'./camera.js';
import{sfx,ambience}from'./audio.js';
import{canvas}from'./assets.js';
const BREAK=21.5,LAND=22.1,END=34;
const CRACK=[[150,177],[147,186],[152,193],[144,200],[149,209],[138,214],[143,224],[133,232]];
// [time, death-sheet frame] while getting up
const RISE=[[LAND,7],[25.2,6],[25.5,7],[26.8,6],[27.7,5],[28.6,1],[29.9,2]];
export function createOpening({ctx,view,draw,player,fx,room,bounds,onEnd,paused}){
  const[buf,b]=canvas(480,216);
  const play=(at,...n)=>[at,()=>n.forEach(sfx)];
  const cues=[play(1.2,'drip'),play(3.5,'clank'),play(8,'zap'),play(10.5,'drip'),play(13,'beat'),play(14.7,'beat'),play(15.6,'alarm'),play(16.2,'beat'),play(17.2,'beat','zap'),play(18,'beat','alarm'),play(18.7,'beat'),play(19.3,'beat'),play(19.7,'charge','clank'),play(20.4,'beat','zap'),play(20.9,'beat','clank'),
    [BREAK,()=>{sfx('break');sfx('hiss');fx.burst(141,205,'#bcd8c8',34);fx.burst(141,218,'#4f8a70',26)}],
    [LAND,()=>{sfx('land');fx.burst(141,238,'#4f8a70',14)}],
    play(23.8,'drip'),play(25.2,'beat'),play(27,'drip'),play(30.6,'alarm')];
  function pose(t){
    if(t<BREAK){const twitch=t>13&&t%1.7<.12;return{x:141+(twitch?1:0),y:225+Math.round(Math.sin(t*1.3)),frame:['death',twitch?2:3]}}
    if(t<LAND){const k=(t-BREAK)/(LAND-BREAK);return{x:141,y:mix(225,240,k*k),frame:['death',k<.5?5:6]}}
    const x=Math.round(mix(141,player.x,ramp(t,29,31)));
    if(t>=31)return{x,y:240,frame:['idle',(t*4|0)%6]};
    return{x,y:240,frame:['death',RISE.filter(r=>r[0]<=t).pop()[1]]};
  }
  function render(t,waiting){
    const end=createCamera();updateCamera(end,player,view,bounds(),0,true);
    const pan=ramp(t,3,12),shake=t>19.7&&t<22.2?(t>BREAK?2:1):0,jit=()=>Math.round((Math.random()*2-1)*shake);
    const cam={x:Math.round(mix(end.x+430,end.x,pan))+jit(),y:Math.round(mix(Math.max(0,end.y-48),end.y,pan))+jit()};
    draw(view,cam,{...player,...pose(t),anim:{frame:pose(t).frame},inv:0,atk:0},fx,t,room);
    const r=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x|0,y|0,w,h)};
    ctx.save();ctx.translate(-cam.x,-cam.y);
    if(t<BREAK){
      r('#2a6a4a4c',118,176,46,58);
      if(t>12)r(`rgba(196,240,112,${.14*Math.max(0,Math.sin(t*(t>18?9:4)))**3})`,118,176,46,58);
      for(let i=0;i<7;i++)r('#bcd8c8aa',121+i*6+Math.sin(t*3+i),232-(t*(6+i)+i*17)%54,1+(i%3===0),1+(i%3===0));
      r('#bcd8c866',122,180,2,48);r('#bcd8c833',127,180,1,36);r('#bcd8c8',118,176,1,58);r('#bcd8c8',163,176,1,58);
      const n=ramp(t,17,21.3)*(CRACK.length-1);
      ctx.strokeStyle='#e8e4cc';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(...CRACK[0]);
      for(let i=1;i<=n;i++){ctx.lineTo(...CRACK[i]);if(i%2)ctx.lineTo(CRACK[i][0]+9,CRACK[i][1]+3),ctx.moveTo(...CRACK[i])}
      ctx.stroke();
    }else{
      ctx.globalAlpha=1-ramp(t,28,33);const s=ramp(t,BREAK,25);
      r('#4f8a7088',141-40*s,238,80*s,2);r('#bcd8c8',112,237,3,2);r('#bcd8c8',171,238,4,1);r('#bcd8c8',128,238,2,1);ctx.globalAlpha=1;
    }
    if(t>8&&t<30&&t%2.3<.25)for(let i=0;i<5;i++)r('#e8f4b0',166+Math.random()*9,170+Math.random()*14,1,2);
    ctx.restore();
    const red=ramp(t,15,17)*(1-ramp(t,29,33))*(.5+.5*Math.sin(t*3.5));
    r(`rgba(150,30,25,${red*.17})`,0,0,view.w,view.h);
    const z=1+.9*ramp(t,11,17)-.9*ramp(t,30.5,33.5);
    if(z>1.001){
      const w=view.w/z,h=view.h/z,clamp=(v,m)=>Math.max(0,Math.min(m,v));
      b.clearRect(0,0,480,216);b.drawImage(ctx.canvas,0,0);
      ctx.drawImage(buf,clamp(141-cam.x-w/2,view.w-w),clamp(210-cam.y-h/2,view.h-h),w,h,0,0,view.w,view.h);
    }
    r(`rgba(0,0,0,${1-ramp(t,2.5,8.5)})`,0,0,view.w,view.h);
    const bar=Math.round(18*(1-ramp(t,32.5,END)));r('#000',0,0,view.w,bar);r('#000',0,view.h-bar,view.w,bar);
    if(waiting){ctx.font='8px monospace';ctx.textAlign='center';ctx.fillStyle='#8f8c88';ctx.fillText('PRESS ANY KEY OR TAP',view.w/2,view.h/2)}
  }
  function tick(t,dt){
    ambience(dt,false);
    for(const q of fx.parts){q.vy+=300*dt;q.x+=q.vx*dt;q.y=Math.min(239,q.y+q.vy*dt);if(q.y===239)q.vx=0;q.life-=dt}
    fx.parts=fx.parts.filter(q=>q.life>0);
  }
  return createCutscene({duration:END,cues,tick,render,paused,onEnd:()=>onEnd(END)});
}
