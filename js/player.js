import{sfx}from'./audio.js';
import{moveBody}from'./physics.js';
export function createPlayer(s){return{x:s.x,y:s.y,vx:0,vy:0,w:8,h:25,dir:1,hp:5,ground:false,coyote:0,buffer:0,atk:0,cool:0,inv:0,wake:2.2,t:0,swing:0,land:0,dead:0}}
export function updatePlayer(p,input,world,dt){
  p.t+=dt;p.land-=dt;p.inv-=dt;p.atk-=dt;p.cool-=dt;
  if(p.wake>0){p.wake-=dt;return}
  const dir=input.down('right')-input.down('left');
  if(dir&&p.atk<=0)p.dir=dir;
  if(p.inv<.7){const target=dir*105,acc=(p.ground?(!dir?1400:p.vx*dir<0?1800:1100):(dir?800:300))*dt;p.vx+=Math.max(-acc,Math.min(acc,target-p.vx))}
  p.coyote=p.ground?.09:p.coyote-dt;
  p.buffer=input.hit('jump')?.12:p.buffer-dt;
  if(p.buffer>0&&p.coyote>0){p.vy=-285;sfx('jump');p.buffer=p.coyote=0}
  else if(p.vy<-90&&!input.down('jump'))p.vy=-90;
  p.abuf=input.hit('attack')?.12:(p.abuf||0)-dt;
  if(!p.ground&&Math.abs(p.vy)<40&&input.down('jump'))p.vy-=260*dt;
  if(p.abuf>0&&p.cool<=0){p.abuf=0;sfx('swing');p.atk=.16;p.cool=.32;p.swing++}
  const air=!p.ground,fall=p.vy;moveBody(p,world,dt);
  if(air&&p.ground&&fall>150){p.land=.14;sfx('land')}
}
// Returns [sheet, frame]. Presentation only: never changes physics.
export function frameOf(p){
  const at=(rate,n)=>(p.t*rate|0)%n;
  if(p.hp<=0)return['death',Math.min(5,p.dead*8|0)];
  if(p.cast||p.morph>0)return['land',0];
  if(p.wake>0)return['death',Math.min(5,p.wake*6|0)];
  if(p.inv>.7)return['hurt',at(10,2)];
  if(p.cool>.08)return['attack',Math.max(0,Math.min(3,(.32-p.cool)/.06|0))];
  if(!p.ground)return p.vy<0?['jump',p.vy<-140?0:1]:['fall',p.vy>180?1:0];
  if(p.land>0)return['land',p.land>.07?0:1];
  const v=Math.abs(p.vx);
  return v>70?['run',at(12,6)]:v>15?['walk',at(9,6)]:['idle',at(3,4)];
}
