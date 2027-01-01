import{moveBody}from'./physics.js';
export function createPlayer(s){return{x:s.x,y:s.y,vx:0,vy:0,w:8,h:25,dir:1,hp:5,ground:false,coyote:0,buffer:0,atk:0,cool:0,inv:0,wake:2.2,t:0,swing:0}}
export function updatePlayer(p,input,world,dt){
  p.t+=dt;p.inv-=dt;p.atk-=dt;p.cool-=dt;
  if(p.wake>0){p.wake-=dt;return}
  const dir=input.down('right')-input.down('left');
  if(dir&&p.atk<=0)p.dir=dir;
  if(p.inv<.7){const target=dir*105,acc=(p.ground?900:550)*dt;p.vx+=Math.max(-acc,Math.min(acc,target-p.vx))}
  p.coyote=p.ground?.09:p.coyote-dt;
  p.buffer=input.hit('jump')?.12:p.buffer-dt;
  if(p.buffer>0&&p.coyote>0){p.vy=-285;p.buffer=p.coyote=0}
  else if(p.vy<-90&&!input.down('jump'))p.vy=-90;
  if(input.hit('attack')&&p.cool<=0){p.atk=.16;p.cool=.32;p.swing++}
  moveBody(p,world,dt);
}
export function frameOf(p){
  if(!p.ground&&p.wake<=0)return'jump';
  if(Math.abs(p.vx)>15)return(p.t*9|0)%2?'run1':'run0';
  return'idle';
}
