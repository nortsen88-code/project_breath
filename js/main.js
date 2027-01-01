import{loadAssets}from'./assets.js';
import{createInput}from'./input.js';
import{createWorld}from'./world.js';
import{createPlayer,updatePlayer}from'./player.js';
import{createCamera,updateCamera}from'./camera.js';
import{updateCombat}from'./combat.js';
import{createRenderer}from'./render.js';
import{say,drawUI}from'./ui.js';
const cv=document.getElementById('game'),ctx=cv.getContext('2d'),view={w:384,h:216};
function resize(){
  const vw=window.visualViewport?.width??innerWidth,vh=window.visualViewport?.height??innerHeight;
  view.w=Math.round(Math.max(320,Math.min(480,216*vw/vh)));cv.width=view.w;cv.height=view.h;
  const s=Math.min(vw/view.w,vh/view.h);cv.style.width=view.w*s+'px';cv.style.height=view.h*s+'px';
}
addEventListener('resize',resize);resize();
const art=await loadAssets(),input=createInput(),world=createWorld(),cam=createCamera();
let player=createPlayer(world.spawn),time=0,last=performance.now(),acc=0,near;
const fx={shake:0,flash:0,parts:[],burst(x,y,c,n){while(n--)this.parts.push({x,y,c,vx:Math.random()*120-60,vy:-Math.random()*110,life:.5})}};
const draw=createRenderer(ctx,art,world);
say('SUBJECT Ø\nContainment status: ███████',4);
function step(dt){
  time+=dt;fx.shake-=dt;fx.flash-=dt;
  updatePlayer(player,input,world,dt);updateCombat(player,world,fx,time);updateCamera(cam,player,view,world,dt);
  for(const q of fx.parts){q.vy+=300*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt}
  fx.parts=fx.parts.filter(q=>q.life>0);
  if(player.hp<=0){player=createPlayer(world.spawn);say('Again, you wake.',4)}
  near=world.things.find(t=>Math.abs(t.x-player.x)<22&&Math.abs(t.y-player.y)<20);
  if(near&&input.hit('use')){
    if(near.lever){if(!world.open){world.openDoor();fx.shake=.5;say('Somewhere to the right, a seal releases.')}}
    else if(near.door)say(world.open?'Beyond: a shaft, leading down into the dark.\n\nEnd of the Containment Ward.':'Sealed. A power line runs back to the upper walkway.',7);
    else say(near.text,7);
  }
  input.flush();
}
requestAnimationFrame(function loop(now){
  const frame=Math.max(0,Math.min((now-last)/1000,.1));acc+=frame;last=now;
  while(acc>=1/60){step(1/60);acc-=1/60}
  draw(view,cam,player,fx,time);
  drawUI(ctx,view,player,fx,near&&(matchMedia('(pointer:coarse)').matches?'Press Use':'Press E'),frame);
  requestAnimationFrame(loop);
});
