import{updateFoe}from'./enemy.js';
import{sfx}from'./audio.js';
export function hurt(p,fromX,fx){
  if(p.inv>0)return;
  p.hp--;p.inv=1;fx.stop=.09;sfx('hurt');fx.burst(p.x,p.y-14,'#c23b3b',14);p.vx=p.x<fromX?-140:140;p.vy=-160;fx.shake=.3;fx.flash=.35;
}
export const live=(h,time)=>(time+h.o)%2.4<.9;
export function updateCombat(p,world,fx,time){
  let changed=false;
  if(p.atk>0){const x=p.x+p.dir*14;if(world.at(x,p.y-13)===4&&world.smash(x,p.y-13)){changed=true;fx.shake=.35;fx.burst(x,p.y-13,'#8f8c88',40)}}
  for(const c of world.cysts){
    if(c.hp<=0)continue;
    c.hit=(c.hit||0)-1/60;if(c.type)updateFoe(c,p,world,fx,1/60);else c.x=c.home+Math.sin(time*.9)*c.range;
    if(p.atk>0&&c.seen!==p.swing&&Math.abs(c.x-(p.x+p.dir*14))<18&&Math.abs(c.y-p.y)<24){
      c.seen=p.swing;c.hp--;c.hit=.15;fx.stop=.06;sfx('hit');fx.burst(c.x,c.y-14,'#f0ffd0',6);if(c.type){c.kick=p.dir*190;if(c.state!=='strike'){c.state='stun';c.t=0}}fx.shake=.1;fx.burst(c.x,c.y-8,'#a8c860',c.hp?8:26);
      if(!c.hp){world.set(c.id);changed=true}
    }
    if(!c.type&&c.hp>0&&Math.abs(c.x-p.x)<11&&Math.abs(c.y-p.y)<16)hurt(p,c.x,fx);
  }
  for(const h of world.hazards)if(!world.flags.has(h.off)&&live(h,time)){
    if(Math.random()<.4)fx.burst(h.x,h.y-3,h.k==='steam'?'#a8b0b088':'#e8f4b0',1);
    if(Math.abs(h.x-p.x)<11&&p.y>h.y-(h.k==='steam'?34:10)&&p.y<=h.y+2)hurt(p,h.x,fx);
  }
  return changed;
}
