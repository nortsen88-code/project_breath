import{T}from'./world.js';
import{sfx}from'./audio.js';
import{moveBody,onLedge}from'./physics.js';
export function createPlayer(s){return{x:s.x,y:s.y,vx:0,vy:0,w:8,h:25,dir:1,hp:5,ground:false,coyote:0,buffer:0,atk:0,cool:0,inv:0,wake:2.2,t:0,swing:0,land:0,dead:0,aim:0,drop:null,pogo:0,bounce:false}}
export function updatePlayer(p,input,world,dt){
  p.t+=dt;p.land-=dt;p.inv-=dt;p.atk-=dt;p.cool-=dt;p.pogo-=dt;
  if(p.wake>0){p.wake-=dt;return}
  const dir=input.down('right')-input.down('left');
  if(dir&&p.atk<=0)p.dir=dir;
  if(p.inv<.7){const target=dir*105,acc=(p.ground?(!dir?1800:p.vx*dir<0?2400:1400):(!dir?700:p.vx*dir<0?1800:1100))*dt;p.vx+=Math.max(-acc,Math.min(acc,target-p.vx))}
  p.coyote=p.ground?.1:p.coyote-dt;
  p.buffer=input.hit('jump')?.13:p.buffer-dt;
  if(p.buffer>0&&p.ground&&p.inv<=.7&&input.down('down')&&onLedge(p,world)){p.drop=Math.round(p.y/T);p.vy=60;p.buffer=p.coyote=0;p.ground=false;p.jt=1}
  else if(p.buffer>0&&p.coyote>0){p.vy=-285;sfx('jump');p.buffer=p.coyote=0;p.ground=false;p.jt=0}
  else p.jt=(p.jt??1)+dt;
  if(p.vy>=0||p.ground||p.inv>.7)p.bounce=false; // a pogo rise is not cut by a released jump button
  // release cuts the rise, after a short minimum so taps and buffered jumps hop the same height
  if(p.vy<-90&&!p.bounce&&!input.down('jump')&&(p.jt>=.06||p.inv>.7))p.vy=-90;
  p.abuf=input.hit('attack')?.12:(p.abuf||0)-dt;
  if(!p.ground&&Math.abs(p.vy)<40&&input.down('jump'))p.vy-=260*dt;
  if(p.abuf>0&&p.cool<=0){p.abuf=0;sfx('swing');p.atk=.16;p.cool=.32;p.swing++;p.aim=input.down('up')?-1:input.down('down')?1:0}
  const air=!p.ground,fall=p.vy;moveBody(p,world,dt);
  if(air&&p.ground&&fall>150){p.land=.14;sfx('land')}
}
