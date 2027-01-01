import{box}from'./assets.js';
const el=document.getElementById('msg');let timer=0;
export function say(text,s=5){el.textContent=text;el.hidden=false;timer=s}
export function drawUI(ctx,view,p,fx,prompt,dt){
  if((timer-=dt)<=0)el.hidden=true;
  const fade=Math.max(p.wake-1,0);if(fade){ctx.fillStyle=`rgba(0,0,0,${fade})`;ctx.fillRect(0,0,view.w,view.h)}
  if(fx.flash>0){ctx.fillStyle=`rgba(194,59,59,${fx.flash})`;ctx.fillRect(0,0,view.w,view.h)}
  box(ctx,5,5,66,22,'#14181a','#8f8c88');ctx.font='6px monospace';ctx.textAlign='left';ctx.fillStyle='#8fae5a';ctx.fillText('LUNG INC. VITALS',8,11);
  for(let i=0;i<5;i++){box(ctx,9+i*12,14,9,10,'#07080a');if(i<p.hp)box(ctx,11+i*12,16,5,6,p.hp<3?'#e0524a':'#c4f070')}
  if(p.pulse){box(ctx,5,29,66,5,'#07080a');ctx.fillStyle='#9bb05a';ctx.fillRect(7,31,62*Math.min(1,1-(p.cd?.pulse||0)/4),1)}
  ctx.font='8px monospace';ctx.fillStyle='#d8d2c2';ctx.textAlign='center';
  if(prompt)ctx.fillText(prompt,view.w/2,40);
}
