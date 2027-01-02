// Biological adaptations. Add an entry to ABILITIES (and a key in input.js) for a new one.
import{sfx}from'./audio.js';
import{say}from'./ui.js';
import{drawGate}from'./gate.js';
import{PULSE_NODES}from'./districts.js';
export const SEED={x:2885,y:528,seed:1};
export const NODES=[
  {id:'bloom',x:2780,y:528,msg:'The bud opens toward you.'},
  {id:'bud',x:2464,y:384,msg:'The growth swells and chokes the steam vent.'},
  {id:'veins',x:520,y:240,msg:'Veins light under the floor, all running back the way you woke.'},...PULSE_NODES];
const near=(o,p,r)=>Math.hypot(o.x-p.x,o.y-p.y)<r;
export const ABILITIES={pulse:{wind:.45,cooldown:4,radius:72,
  release(p,world,fx){
    let changed=false;p.burst=.25;sfx('pulse');fx.shake=.25;fx.rings.push({x:p.x,y:p.y-14,t:0,r:this.radius});
    fx.burst(p.x,p.y-14,'#e8e4cc',14);fx.burst(p.x,p.y-14,'#9bb05a',18);
    for(const e of world.cysts)if(e.hp>0&&near(e,p,this.radius)){
      e.hit=.2;
      if(e.type){e.state='stun';e.t=-1.4;e.kick=(Math.sign(e.x-p.x)||p.dir)*230} // hunters are staggered, not hurt
      else if(!--e.hp){world.set(e.id);fx.burst(e.x,e.y-8,'#a8c860',26);changed=true}
    }
    for(const n of NODES)if(!world.flags.has(n.id)&&near(n,p,this.radius)){world.set(n.id);say(n.msg);fx.burst(n.x,n.y-8,'#c4f070',24);changed=true}
    return changed;
  }}};
export function awaken(p){p.morph=2.6;p.vx=0;sfx('pulse')}
export function updateAbilities(p,input,world,fx,dt){
  let changed=false;p.cd||={};
  for(const q of fx.rings)q.t+=dt;fx.rings=fx.rings.filter(q=>q.t<.5);
  for(const k in p.cd)p.cd[k]-=dt;
  if(p.morph>0){
    p.morph-=dt;
    if(Math.random()<.5)fx.parts.push({x:p.x+Math.random()*40-20,y:p.y-14,c:'#9bb05a',vx:0,vy:-60,life:.35});
    if(p.morph<=0){world.set('pulse');ABILITIES.pulse.release(p,world,fx);changed=true;
      say('Something under your ribs answers.\n'+(matchMedia('(pointer:coarse)').matches?'Tap Pulse':'Press '+input.label('pulse'))+' while standing.',8)}
  }else if(p.cast){
    const a=ABILITIES[p.cast.id];
    if(p.inv>.7){p.cd[p.cast.id]=1;p.cast=null}
    else if((p.cast.t+=dt)>=a.wind){changed=a.release(p,world,fx);p.cd[p.cast.id]=a.cooldown;p.cast=null}
  }else for(const id in ABILITIES)
    if(input.hit(id)&&world.flags.has(id)&&p.ground&&p.wake<=0&&p.atk<=0&&!(p.cd[id]>0)){p.cast={id,t:0};sfx('charge');break}
  return changed;
}
export function drawAbilities(g,world,p,time,fx){
  const f=world.flags,r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
  const orb=(c,x,y,a,b=a)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
  const ring=(x,y,rad,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let i=0;i<=40;i++){const a=i/40*6.283,d=rad+Math.sin(a*7+time*18)*2;g.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}g.stroke()};
  drawGate(g,f,time);
  const beat=Math.sin(time*2.4),{x,y}=SEED;
  r('#3c2c48',x-1,y-48,2,30);orb(f.has('pulse')?'#3c2c48':'#5c4468',x,y-13,8,11+beat);
  if(!f.has('pulse')){orb('#9bb05a66',x,y-13,5+beat);orb('#e8e4cc',x,y-13,2)}
  for(const n of NODES){
    const on=f.has(n.id),seal=n.id==='cradleseal';
    if(seal&&!on){g.globalAlpha=.35+.3*Math.sin(time*2.4);r('#e8e4cc',482,1201,60,1);r('#9bb05a',490,1208,44,1);g.globalAlpha=1} // breathes like Subject Ø
    orb('#5c4468',n.x,n.y-3,7,4);orb(on?'#e8e4cc':'#6a7a48',n.x,n.y-6,on?3:2);
    if(!on)continue;
    if(n.id==='veins')for(let i=170;i<n.x-44;i+=14)r((i/14+time*3|0)%5?'#9bb05a':'#e8f4b0',i,n.y-2-(i%3===0),13,2); // pulses toward the pod // back to the pod
    const lean=n.id==='bloom'?Math.sign(p.x-n.x)*4:0; // the bud opens toward Subject Ø
    for(let i=-2;i<=2;i++){orb('#9bb05a',n.x+lean+i*5,n.y-8-(2-Math.abs(i))*3+beat,2,5);if(!seal||i>=0)r('#9bb05a88',n.x+i*22,n.y-1-(n.id==='veins'?0:i&1),18,1)}
    if(n.id==='bud')orb('#4e3a5c',n.x,n.y-3,12,6);
  }
  const cx=p.x+p.dir,cy=p.y-16;
  if(p.hp>0&&p.wake<=0&&f.has('pulse')){ // the change: a lit organ, two veins, a drifting spore
    const ready=!(p.cd?.pulse>0);
    orb(ready?'#9bb05a55':'#9bb05a18',cx,cy,3.5+beat*.8);r(ready?'#e8e4cc':'#7d8466',cx-1,cy-1,2,2);
    r('#9bb05a',cx-p.dir*2,cy+2,1,3);r('#9bb05a',cx+p.dir,cy-4,1,2);
    if(Math.abs(p.vx)<5){const a=time*.45%1;r('#c4f070',p.x-p.dir*4+Math.sin(a*8)*2,p.y-22-a*14,1,1)}
  }
  if(p.cast){const k=p.cast.t/ABILITIES[p.cast.id].wind;ring(cx,cy,26*(1-k)+4,'#9bb05a',1);orb('#e8e4cc99',cx,cy,1+k*5)}
  if(p.morph>0){const k=1-p.morph/2.6;for(let i=0;i<3;i++)ring(cx,cy,34*(1-(k*3+i/3)%1)+3,i&1?'#e8e4cc':'#9bb05a',1);orb('#e8e4cc88',cx,cy,k*9)}
  for(const q of fx.rings){
    const k=q.t/.5,rad=6+q.r*(1-(1-k)**3),m=g.getTransform(),sx=q.x+m.e,sy=q.y+m.f;
    g.save();g.beginPath();g.arc(q.x,q.y,rad+6,0,7);g.arc(q.x,q.y,Math.max(1,rad-8),0,7);g.clip('evenodd');
    g.setTransform(1,0,0,1,0,0);g.drawImage(g.canvas,-sx*.06,-sy*.06,g.canvas.width*1.06,g.canvas.height*1.06);g.restore();
    g.globalAlpha=1-k;ring(q.x,q.y,rad,'#e8e4cc',2);ring(q.x,q.y,rad*.86,'#9bb05a',3);g.globalAlpha=1;
  }
}
