import{updateFoe,updateMites}from'./enemy.js';
import{sfx}from'./audio.js';
export function hurt(p,fromX,fx){
  if(p.inv>0)return;
  p.hp--;p.inv=1;fx.stop=.09;sfx('hurt');fx.burst(p.x,p.y-14,'#c23b3b',14);p.vx=p.x<fromX?-140:140;p.vy=-160;fx.shake=.3;fx.flash=.35;
}
export const live=(h,time)=>(time+h.o)%2.4<.9;
// does the current swing reach this body? x = centre, y = feet
export function reaches(p,c,world){
  if(!p.aim)return Math.abs(c.x-(p.x+p.dir*14))<18&&Math.abs(c.y-p.y)<24;
  const w=c.w||18,h=c.h||14,mid=c.y-h/2,up=p.aim<0;
  if(Math.abs(c.x-p.x)>=11+w/2||c.y<=(up?p.y-46:p.y-8)||c.y-h>=(up?p.y-18:p.y+20))return false;
  if(up?mid>=p.y-18:p.y>mid+2)return false; // the target must really be above, or below
  const t=world.at(c.x,(mid+(up?p.y-13:p.y))/2);return t!==1&&t!==3&&t!==4; // never through solid floors
}
export function updateCombat(p,world,fx,time){
  let changed=false;
  updateMites(world.mites,p,fx,1/60);
  if(p.atk>0&&!p.aim){const x=p.x+p.dir*14;if(world.at(x,p.y-13)===4&&world.smash(x,p.y-13)){changed=true;fx.shake=.35;fx.burst(x,p.y-13,'#8f8c88',40)}}
  for(const c of world.cysts){
    if(c.hp<=0)continue;
    c.hit=(c.hit||0)-1/60;c.steady=(c.steady||0)-1/60;if(c.type)updateFoe(c,p,world,fx,1/60);else c.x=c.home+Math.sin(time*.9)*c.range;
    const guard=c.type==='sentinel'&&c.state==='patrol'&&!p.aim&&(p.x-c.x)*c.dir>0;
    if(guard&&p.atk>0&&c.seen!==p.swing&&reaches(p,c,world)){c.seen=p.swing;sfx('clank');fx.burst(c.x+c.dir*10,c.y-20,'#e8f4b0',5)}
    if(!c.hidden&&p.atk>0&&c.seen!==p.swing&&reaches(p,c,world)){
      c.seen=p.swing;c.hp--;c.hit=.15;fx.stop=.06;sfx('hit');fx.burst(c.x,c.y-14,'#f0ffd0',6);if(c.type){c.kick=p.aim?0:p.dir*190;// a hit interrupts, then the foe keeps its footing for c.poise seconds (a Pulse stun can still be cut short)
        if(c.state!=='strike'&&(!(c.steady>0)||c.state==='stun'&&c.t<0)){c.state='stun';c.t=0;c.steady=c.poise||0}}fx.shake=.1;fx.burst(c.x,c.y-8,'#a8c860',c.hp?8:26);
      // pogo: only a landed downward hit in the air bounces
      if(p.aim>0&&!p.ground){p.vy=-250;p.bounce=true;p.pogo=.15;p.jt=1;fx.stop=.08;fx.burst(p.x,p.y+4,'#e8f0d0',6)}
      if(!c.hp){world.set(c.id);changed=true}
    }
    if(!c.type&&c.hp>0&&!(p.pogo>0&&c.seen===p.swing)&&Math.abs(c.x-p.x)<11&&Math.abs(c.y-p.y)<16)hurt(p,c.x,fx);
  }
  for(const h of world.hazards)if(!world.flags.has(h.off)&&live(h,time)){
    if(Math.random()<.4)fx.burst(h.x,h.y-3,h.k==='steam'?'#a8b0b088':'#e8f4b0',1);
    if(Math.abs(h.x-p.x)<11&&p.y>h.y-(h.k==='steam'?34:10)&&p.y<=h.y+2)hurt(p,h.x,fx);
  }
  return changed;
}
