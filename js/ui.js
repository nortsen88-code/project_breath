import{box}from'./assets.js';
const el=document.getElementById('msg');let timer=0;
export function say(text,s=5){el.textContent=text;el.hidden=false;timer=s}
export function drawUI(ctx,view,p,fx,prompt,dt){
  if((timer-=dt)<=0)el.hidden=true;
  const fade=Math.max(p.wake-1,0);if(fade){ctx.fillStyle=`rgba(0,0,0,${fade})`;ctx.fillRect(0,0,view.w,view.h)}
  if(fx.flash>0){ctx.fillStyle=`rgba(194,59,59,${fx.flash})`;ctx.fillRect(0,0,view.w,view.h)}
  for(let i=0;i<5;i++)box(ctx,8+i*11,8,8,8,i<p.hp?'#d8d2c2':'#2a2d32');
  ctx.font='8px monospace';ctx.fillStyle='#d8d2c2';ctx.textAlign='center';
  if(prompt)ctx.fillText(prompt,view.w/2,40);
}
