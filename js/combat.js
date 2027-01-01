export function hurt(p,fromX,fx){
  if(p.inv>0)return;
  p.hp--;p.inv=1;p.vx=p.x<fromX?-140:140;p.vy=-160;fx.shake=.3;fx.flash=.35;
}
export function updateCombat(p,world,fx,time){
  for(const c of world.cysts){
    if(c.hp<=0)continue;
    c.hit=(c.hit||0)-1/60;
    if(p.atk>0&&c.seen!==p.swing&&Math.abs(c.x-(p.x+p.dir*14))<18&&Math.abs(c.y-p.y)<24){
      c.seen=p.swing;c.hp--;c.hit=.15;fx.shake=.1;fx.burst(c.x,c.y-8,'#a8c860',c.hp?8:26);
    }
    if(c.hp>0&&Math.abs(c.x-p.x)<11&&Math.abs(c.y-p.y)<16)hurt(p,c.x,fx);
  }
  const k=world.cable;
  if(time%2.4<.9){
    if(Math.random()<.3)fx.burst(k.x,k.y-3,'#e8f4b0',1);
    if(Math.abs(k.x-p.x)<12&&p.y>k.y-10)hurt(p,k.x,fx);
  }
}
