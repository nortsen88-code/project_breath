import{loadAssets}from'./assets.js';
import{createInput}from'./input.js';
import{createWorld,roomAt,ROOMS,T}from'./world.js';
import{createPlayer,updatePlayer}from'./player.js';
import{animate}from'./anim.js';
import{createCamera,updateCamera}from'./camera.js';
import{updateCombat}from'./combat.js';
import{createRenderer}from'./render.js';
import{useGate}from'./gate.js';
import{drawMap,notice}from'./map.js';
import{sfx,ambience}from'./audio.js';
import{resetFoes,createMites}from'./enemy.js';
import{addObjects,updateObjects}from'./interact.js';
import{SEED,awaken,updateAbilities}from'./abilities.js';
import{createMenu}from'./menu.js';
import{load,store}from'./save.js';
import{say,drawUI}from'./ui.js';
import{NPCS,TRACES,talk}from'./npc.js';
import{createOpening}from'./opening.js';
const cv=document.getElementById('game'),ctx=cv.getContext('2d'),view={w:384,h:216};
function resize(){
  const vw=window.visualViewport?.width??innerWidth,vh=window.visualViewport?.height??innerHeight;
  view.w=Math.round(Math.max(320,Math.min(480,216*vw/vh)));cv.width=view.w;cv.dataset.drawn='';cv.height=view.h;
  const s=Math.min(vw/view.w,vh/view.h);cv.style.width=view.w*s+'px';cv.style.height=view.h*s+'px';
}
addEventListener('resize',resize);resize();
const art=await loadAssets(),input=createInput(),cam=createCamera(),save=load();
const flags=new Set(save.flags),seen=new Set(save.seen),world=createWorld(flags);
let check=world.unstick(save.at||world.spawn),player=createPlayer(check),room=roomAt(check.x,check.y-1),time=0,last=performance.now(),acc=0,near,open=false,fade=0,pending=false;
if(save.at)player.wake=.8;
animate(player,0);
seen.add(room.id);
addObjects(world);world.mites=createMites();world.things.push(...NPCS.map(n=>({x:n.x,y:n.y,npc:n})),...TRACES);world.things.push(SEED);world.hazards[2].off='bud';resetFoes(world);let stride=0;
const fx={stop:0,shake:0,flash:0,parts:[],rings:[],burst(x,y,c,n){while(n--)this.parts.push({x,y,c,vx:Math.random()*120-60,vy:-Math.random()*110,life:.5})}};
const draw=createRenderer(ctx,art,world);
updateCamera(cam,player,view,bounds(),0,true);
function bounds(){return{x:room.x*T,y:room.y*T,w:room.w*T,h:room.h*T}}
const persist=()=>store(flags,seen,check);
const records=()=>world.things.filter(o=>o.rec&&flags.has('r'+o.x)).length;
const menu=createMenu(input,()=>({rooms:seen.size+' / '+ROOMS.length,records:records()+' / '+world.things.filter(o=>o.rec).length,pulse:flags.has('pulse'),files:world.things.filter(o=>o.rec).map((o,i)=>({o,n:i+1})).filter(r=>flags.has('r'+r.o.x)).map(({o,n})=>({n,room:roomAt(o.x,o.y-1).name,text:o.rec}))}));
// new game only: a save (written when the opening ends or is skipped) suppresses it
let intro=null;
if(!save.at){player.wake=0;intro=createOpening({ctx,view,draw,player,fx,room,bounds,paused:()=>menu.open,onEnd(length){
  intro=null;time=length;player.anim=null;animate(player,0);fx.parts=[];fade=0;
  updateCamera(cam,player,view,bounds(),0,true);input.clear();persist();say('SUBJECT Ø\nContainment status: ███████',4);
}})}
const still={down:()=>false,hit:()=>false};
function use(t){
  sfx('use');
  if(t.npc){say(talk(t.npc,flags),7);persist()}
  else if(t.seed){if(flags.has('pulse'))say('The husk is empty. Still warm.');else{awaken(player);say('It beats in time with you.',2.4)}}
  else if(t.need&&!flags.has(t.need))say(t.off);
  else if(t.lever){if(!flags.has(t.lever)){world.set(t.lever);fx.shake=.5;say(t.msg);draw.reset();persist()}}
  else if(t.rec){const fresh=!flags.has('r'+t.x);flags.add('r'+t.x);say(t.rec+(fresh?'\nRecord filed. Reread it under Pause > Records.':''),8);persist()}
  else if(t.seal){flags.add(t.seal.id);say(t.seal.msg);persist()}
  else if(t.gate){say(useGate(flags,fx),8);persist()}
  else say(flags.has('lowergate')&&t.opened||t.text,7);
}
function step(dt){
  if(menu.open){input.flush();return}
  if(intro){intro.update(dt);input.flush();return}
  if(input.hit('map'))open=!open;
  if(open){input.flush();return}
  if(fx.stop>0){fx.stop-=dt;return}
  ambience(dt,flags.has('power'));
  time+=dt;fx.shake-=dt;fx.flash-=dt;fade-=dt;
  if(player.hp<=0){player.dead+=dt;if(player.dead<1.1){animate(player,dt);input.flush();return}}
  else{
    const land=player.land;updatePlayer(player,player.cast||player.morph>0?still:input,world,dt);if(updateAbilities(player,input,world,fx,dt)){draw.reset();persist()}updateObjects(world,player,input,fx,dt);
    if(player.land>land)fx.burst(player.x,player.y-2,'#8f8c88',8);
    if(player.ground&&Math.abs(player.vx)>20&&(stride-=dt)<0){stride=.25;sfx('step')}
  }
  if(player.hp>0&&!(player.morph>0)&&updateCombat(player,world,fx,time)){draw.reset();persist()}
  animate(player,dt);
  const now=roomAt(player.x,player.y-1);
  const moved=now&&now!==room;
  if(moved){room=now;fade=.35;pending=true;if(!seen.has(room.id))say(room.name,3);seen.add(room.id);persist()}
  // checkpoint: first safe footing inside a newly entered room
  const inX=player.x-room.x*T;
  if(pending&&player.ground&&inX>40&&inX<room.w*T-40){check={x:player.x,y:player.y};pending=false;persist()}
  updateCamera(cam,player,view,bounds(),dt,moved);
  for(const q of fx.parts){q.vy+=300*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt}
  fx.parts=fx.parts.filter(q=>q.life>0);
  if(player.hp<=0&&player.dead>=1.1){player=createPlayer(check);player.wake=.9;animate(player,0);resetFoes(world);room=roomAt(check.x,check.y-1);updateCamera(cam,player,view,bounds(),0,true);say('Again, you wake.',4)}
  near=world.things.find(t=>!(t.seal&&flags.has(t.seal.id))&&Math.abs(t.x-player.x)<20&&Math.abs(t.y-player.y)<20);
  if(near&&!player.cast&&!(player.morph>0)&&input.hit('use'))use(near);
  if(player.hp>0&&notice(world,player,near))persist();
  document.querySelector('[data-a=use]').classList.toggle('near',!!near);
  document.querySelector('[data-a=pulse]').hidden=!(player.pulse=flags.has('pulse'));
  input.flush();
}
requestAnimationFrame(function loop(t){
  const frame=Math.max(0,Math.min((t-last)/1000,.1));acc+=frame;last=t;
  while(acc>=1/60){step(1/60);acc-=1/60}
  if(menu.open&&cv.dataset.drawn){requestAnimationFrame(loop);return}
  if(intro){intro.render();cv.dataset.drawn=1;requestAnimationFrame(loop);return}
  draw(view,cam,player,fx,time,room);cv.dataset.drawn=1;
  if(fade>0){ctx.fillStyle=`rgba(0,0,0,${fade*2.8})`;ctx.fillRect(0,0,view.w,view.h)}
  drawUI(ctx,view,player,fx,near&&(matchMedia('(pointer:coarse)').matches?'Press Use':'Press '+input.label('use')),menu.open?0:frame);
  if(open)drawMap(ctx,view,seen,room,player,records(),world);
  requestAnimationFrame(loop);
});
