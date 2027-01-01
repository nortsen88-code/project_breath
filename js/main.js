import{loadAssets}from'./assets.js';
import{createInput}from'./input.js';
import{createWorld,roomAt,T}from'./world.js';
import{createPlayer,updatePlayer}from'./player.js';
import{createCamera,updateCamera}from'./camera.js';
import{updateCombat}from'./combat.js';
import{createRenderer}from'./render.js';
import{drawMap}from'./map.js';
import{load,store,wipe}from'./save.js';
import{say,drawUI}from'./ui.js';
const cv=document.getElementById('game'),ctx=cv.getContext('2d'),view={w:384,h:216};
function resize(){
  const vw=window.visualViewport?.width??innerWidth,vh=window.visualViewport?.height??innerHeight;
  view.w=Math.round(Math.max(320,Math.min(480,216*vw/vh)));cv.width=view.w;cv.height=view.h;
  const s=Math.min(vw/view.w,vh/view.h);cv.style.width=view.w*s+'px';cv.style.height=view.h*s+'px';
}
addEventListener('resize',resize);resize();
const art=await loadAssets(),input=createInput(),cam=createCamera(),save=load();
const flags=new Set(save.flags),seen=new Set(save.seen),world=createWorld(flags);
let check=save.at||world.spawn,player=createPlayer(check),room=roomAt(check.x,check.y-1),time=0,last=performance.now(),acc=0,near,open=false,erase=false,fade=0,pending=false;
if(save.at)player.wake=.8;else say('SUBJECT Ø\nContainment status: ███████',4);
seen.add(room.id);
const fx={shake:0,flash:0,parts:[],burst(x,y,c,n){while(n--)this.parts.push({x,y,c,vx:Math.random()*120-60,vy:-Math.random()*110,life:.5})}};
const draw=createRenderer(ctx,art,world);
updateCamera(cam,player,view,bounds(),0,true);
function bounds(){return{x:room.x*T,y:room.y*T,w:room.w*T,h:room.h*T}}
const persist=()=>store(flags,seen,check);
function use(t){
  if(t.lever){if(!flags.has(t.lever)){world.set(t.lever);fx.shake=.5;say(t.msg);draw.reset();persist()}}
  else if(t.rec){flags.add('r'+t.x);say(t.rec,8);persist()}
  else say(t.text,7);
}
function step(dt){
  if(input.hit('map')){open=!open;erase=false}
  if(open){if(input.hit('use')){if(erase){wipe();location.reload()}erase=true}input.flush();return}
  time+=dt;fx.shake-=dt;fx.flash-=dt;fade-=dt;
  if(player.hp<=0){player.dead+=dt;if(player.dead<1.1){input.flush();return}}
  else updatePlayer(player,input,world,dt);
  if(player.hp>0&&updateCombat(player,world,fx,time)){draw.reset();persist()}
  const now=roomAt(player.x,player.y-1);
  const moved=now&&now!==room;
  if(moved){room=now;fade=.35;pending=true;if(!seen.has(room.id))say(room.name,3);seen.add(room.id);persist()}
  // checkpoint: first safe footing inside a newly entered room
  const inX=player.x-room.x*T;
  if(pending&&player.ground&&inX>40&&inX<room.w*T-40){check={x:player.x,y:player.y};pending=false;persist()}
  updateCamera(cam,player,view,bounds(),dt,moved);
  for(const q of fx.parts){q.vy+=300*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt}
  fx.parts=fx.parts.filter(q=>q.life>0);
  if(player.hp<=0&&player.dead>=1.1){player=createPlayer(check);player.wake=.9;room=roomAt(check.x,check.y-1);updateCamera(cam,player,view,bounds(),0,true);say('Again, you wake.',4)}
  near=world.things.find(t=>Math.abs(t.x-player.x)<20&&Math.abs(t.y-player.y)<20);
  if(near&&input.hit('use'))use(near);
  input.flush();
}
requestAnimationFrame(function loop(t){
  const frame=Math.max(0,Math.min((t-last)/1000,.1));acc+=frame;last=t;
  while(acc>=1/60){step(1/60);acc-=1/60}
  draw(view,cam,player,fx,time,room);
  if(fade>0){ctx.fillStyle=`rgba(0,0,0,${fade*2.8})`;ctx.fillRect(0,0,view.w,view.h)}
  drawUI(ctx,view,player,fx,near&&(matchMedia('(pointer:coarse)').matches?'Press Use':'Press E'),frame);
  if(open)drawMap(ctx,view,seen,room,player,world.things.filter(o=>o.rec&&flags.has('r'+o.x)).length);
  requestAnimationFrame(loop);
});
