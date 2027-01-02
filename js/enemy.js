import{moveBody}from'./physics.js';
import{hurt}from'./combat.js';
import{sfx}from'./audio.js';
const TYPES={1090:'stalker',1680:'crawler',2060:'stalker',2464:'crawler',1860:'stalker'};
const K={stalker:{w:10,h:30,see:120,walk:22,run:62,reach:28,wind:.55,act:.2,rest:.8,poise:1.1},
  crawler:{w:14,h:12,see:95,walk:34,run:78,reach:58,wind:.4,act:.45,rest:.65,poise:1}};
export function resetFoes(world){for(const e of world.cysts)if((e.type=e.kind||TYPES[e.home]))Object.assign(e,K[e.type],{x:e.home,y:e.sy??=e.y,vx:0,vy:0,dir:-1,state:'patrol',t:0,frame:0,steady:0})}
const go=(e,s,t=0)=>{e.state=s;e.t=t};
export function updateFoe(e,p,world,fx,dt){
  if(SPECIAL[e.type])return special(e,p,world,fx,dt);
  const k=K[e.type],dx=p.x-e.x,dist=Math.abs(dx),level=Math.abs(p.y-e.y)<40;
  const sees=p.hp>0&&level&&(dist<45||dist<k.see&&Math.sign(dx)===e.dir);
  const heard=level&&dist<200&&(p.atk>0||p.land>0);
  let v=0;e.t+=dt;
  const face=x=>e.dir=Math.sign(x-e.x)||e.dir;
  if(e.state==='patrol'||e.state==='return'||e.state==='look'){
    if(sees){go(e,'chase');sfx('cue')}
    else if(heard&&e.state!=='look'){e.goal=p.x;go(e,'look');sfx('cue')}
    else if(e.state==='look'){face(e.goal);v=Math.abs(e.goal-e.x)>8?k.walk:0;if(e.t>3)go(e,'return')}
    else if(e.state==='return'){face(e.home);v=k.walk;if(Math.abs(e.x-e.home)<6)go(e,'patrol')}
    else{if(Math.abs(e.x-e.home)>50)face(e.home);v=e.t%4<3?k.walk:0}
  }else if(e.state==='chase'){
    face(p.x);v=k.run;
    if(dist<k.reach&&level){go(e,'windup');sfx('cue')}
    else if(!level||dist>k.see*1.6||Math.abs(e.x-e.home)>180||p.hp<=0)go(e,'return');
  }else if(e.state==='windup'){
    if(e.t>k.wind){go(e,'strike');sfx('lunge');if(e.type==='crawler'){e.vy=-170;e.ground=false}}
  }else if(e.state==='strike'){
    v=e.type==='crawler'?150:40;
    const front=dx*e.dir;
    if(Math.abs(p.y-e.y)<24&&(e.type==='crawler'?dist<14:front>-6&&front<30))hurt(p,e.x,fx);
    if(e.t>k.act)go(e,'recover');
  }else if(e.state==='flee'){e.dir=Math.sign(e.x-p.x)||e.dir;v=k.run;if(e.t>1.4)go(e,'return')}
  else if(e.state==='stun'&&e.type==='crawler'&&e.t<0)e.scared=true;
  else if(e.t>(e.state==='stun'?.25:k.rest)){go(e,e.scared?'flee':'chase');e.scared=false}
  // never walk off a ledge
  if(v&&e.ground&&!world.at(e.x+e.dir*(e.w/2+3),e.y+2))v=0;
  e.kick=(e.kick||0)*.86;e.vx=v*e.dir+e.kick;moveBody(e,world,dt);
  e.frame=e.hit>0||e.state==='stun'?5:e.state==='windup'?2:e.state==='strike'?3:e.state==='recover'?4:v?(e.t*(e.state==='chase'?10:5)|0)%2:0;
}
export function drawFoe(g,art,e){
  const i=art['enemy/'+e.type],h=i.height;
  g.save();g.translate(Math.round(e.x),Math.round(e.y));g.scale(e.dir,1);g.drawImage(i,e.frame*32,0,32,h,-16,1-h,32,h);g.restore();
  if(e.type==='sentinel'&&e.hp>0&&(e.state==='windup'||e.state==='strike')){const fire=e.state==='strike';g.fillStyle=fire?'#ffd0c0':'#ff5a4a88';for(let i=10;i<130;i+=fire?2:7)g.fillRect(e.x+e.dir*i,e.y-20,2,fire?3:1)}
  const mark=e.state==='windup'?'!':e.state==='look'?'?':'';
  if(mark){g.font='bold 10px monospace';g.textAlign='center';g.fillStyle=mark==='!'?'#ff6a5a':'#e0d080';g.fillText(mark,e.x,e.y-h-1)}
}
// New species. Same state names as the hunters, so hits, Pulse stun and the !/? marks already apply.
Object.assign(K,{sentinel:{w:14,h:28,poise:2.6},burrower:{w:18,h:20},watcher:{w:14,h:28},specimen:{w:12,h:28,poise:1.1,angry:false,last:null,swung:null}});
// walls hide the player
const clear=(e,p,world)=>{for(let x=Math.min(e.x,p.x);x<Math.max(e.x,p.x);x+=8)if([1,3,4].includes(world.at(x,e.y-20)))return false;return true};
const level=(e,p)=>p.hp>0&&Math.abs(p.y-e.y)<40;
const hunters=(e,world,range)=>world.cysts.filter(o=>o.hp>0&&(o.type==='stalker'||o.type==='crawler')&&Math.abs(o.y-e.y)<40&&Math.abs(o.x-e.x)<range);
const SPECIAL={
  // copies you, mirrored: walks when you walk, jumps when you jump. Harmless until struck, then it answers each swing.
  // Pulse makes it forget.
  specimen(e,p,world,fx,dt){
    const dist=Math.abs(p.x-e.x),near=level(e,p)&&dist<130&&clear(e,p,world);
    if(e.last!==null&&e.hp<e.last)e.angry=true;e.last=e.hp;
    const swung=e.swung!==null&&p.swing!==e.swung;e.swung=p.swing;
    let v=0;
    if(e.state==='patrol'){
      if(near){e.dir=Math.sign(p.x-e.x)||e.dir;v=-p.vx*(e.angry?1:.8);if(!p.ground&&p.jt<.05&&e.ground)e.vy=-250}
      else if(Math.abs(e.x-e.home)>4)v=Math.sign(e.home-e.x)*25;
      if(e.angry&&near&&(dist<34||swung&&dist<70)){go(e,'windup');sfx('cue')}
    }else if(e.state==='windup'){if(e.t>.5){go(e,'strike');sfx('lunge')}}
    else if(e.state==='strike'){v=e.dir*130;const front=(p.x-e.x)*e.dir;if(front>-6&&front<24&&Math.abs(p.y-e.y)<24)hurt(p,e.x,fx);if(e.t>.22)go(e,'recover')}
    else if(e.state==='stun'){if(e.t<0)e.angry=false;if(e.t>.25)go(e,'patrol')}
    else if(e.t>.8)go(e,'patrol');
    // stays near its place and never walks off an edge
    if(v&&(Math.abs(e.x+Math.sign(v)*2-e.home)>80&&Math.sign(v)===Math.sign(e.x-e.home)||e.ground&&!world.at(e.x+Math.sign(v)*9,e.y+2)))v=0;
    e.kick=(e.kick||0)*.86;e.vx=v+e.kick;moveBody(e,world,dt);
  },
  // sweeps left/right, locks, fires a jumpable beam. Armoured from the front while scanning. Pulse shorts it out.
  sentinel(e,p,world,fx){
    const front=(p.x-e.x)*e.dir;
    if(e.state==='patrol'){if(level(e,p)&&front>0&&front<130){go(e,'windup');sfx('charge')}else if(e.t>2.2){e.dir*=-1;e.t=0}}
    else if(e.state==='windup'){if(e.t>.8){go(e,'strike');sfx('zap')}}
    else if(e.state==='strike'){
      if(front>8&&front<130&&p.y>e.y-19&&p.y-p.h<e.y-19)hurt(p,e.x,fx);
      for(const o of hunters(e,world,130))if((o.x-e.x)*e.dir>0){o.state='stun';o.t=0;o.hit=.1}
      if(e.t>.3)go(e,'recover');
    }else if(e.state==='stun'){if(e.t<0&&!e.shorted){e.t=-3;e.shorted=true}if(e.t>.25){e.shorted=false;go(e,'patrol')}}
    else if(e.t>1.3)go(e,'patrol');
  },
  // feels footsteps: stand still or stay airborne and it stays asleep. Only hittable once surfaced.
  burrower(e,p,world,fx,dt){
    const dist=Math.abs(p.x-e.x);e.up-=dt;
    if(e.state==='patrol'){if(level(e,p)&&p.ground&&Math.abs(p.vx)>20&&dist<90){go(e,'windup');sfx('cue')}}
    else if(e.state==='windup'){
      const x=e.x+Math.sign(p.x-e.x)*70*dt;
      if(e.t<.5&&Math.abs(x-e.home)<70&&world.at(x,e.y+2))e.x=x;
      if(Math.random()<.4)fx.burst(e.x,e.y-2,'#6a6258',1);
      if(e.t>.75){go(e,'strike');sfx('break')}
    }else if(e.state==='strike'){
      if(dist<16&&p.y>e.y-24&&level(e,p))hurt(p,e.x,fx);
      if(e.t>.35){go(e,'recover');e.up=1.6}
    }else if(e.state==='stun'){if(e.t<0)e.up=1.5;if(e.t>.25)go(e,e.up>0?'recover':'sink')}
    else if(e.state==='recover'){if(e.up<=0)go(e,'sink')}
    else if(e.t>.5)go(e,'patrol');
    e.hidden=['patrol','windup','sink'].includes(e.state);
  },
  // never attacks. Stares, then shrieks for nearby hunters. Break line of sight before the eye opens.
  watcher(e,p,world){
    const sees=level(e,p)&&Math.abs(p.x-e.x)<140&&clear(e,p,world);
    if(sees)e.dir=Math.sign(p.x-e.x)||e.dir;
    if(e.state==='patrol'){if(sees&&e.t>.3){go(e,'windup');sfx('cue')}else if(!sees)e.t=0}
    else if(e.state==='windup'){if(!sees)go(e,'patrol');else if(e.t>1.2){go(e,'strike');sfx('alarm');for(const o of hunters(e,world,240)){o.goal=p.x;o.state='look';o.t=0}}}
    else if(e.state==='strike'){if(e.t>.6)go(e,'recover')}
    else if(e.state==='stun'){if(e.t>.25)go(e,'recover')}
    else if(e.t>6)go(e,'patrol');
  }
};
function special(e,p,world,fx,dt){
  e.t+=dt;SPECIAL[e.type](e,p,world,fx,dt);
  e.frame=e.hit>0||e.state==='stun'?5:e.state==='windup'?2:e.state==='strike'?3:e.state==='recover'?4:e.state==='sink'?2:(e.t*3|0)%2;
  if(e.type==='burrower'&&e.state==='patrol')e.frame=0;
}
export const isSpecial=e=>e.type in SPECIAL;
// harmless vermin: scatter from footsteps and Pulse, then creep back
export const createMites=()=>[[700,240],[2400,816],[900,1200]].flatMap(([x,y])=>[0,1,2,3,4].map(i=>({x:x+i*9,home:x+i*9,y,v:0})));
export function updateMites(mites,p,fx,dt){
  for(const m of mites){
    const scare=Math.abs(m.y-p.y)<50&&(Math.abs(m.x-p.x)<45||fx.rings?.length&&Math.abs(m.x-p.x)<90);
    m.v=scare?(Math.sign(m.x-p.x)||1)*80:Math.sign(m.home-m.x)*(Math.abs(m.home-m.x)>2?12:0);
    m.x=Math.max(m.home-60,Math.min(m.home+60,m.x+m.v*dt));
  }
}
export function drawMites(g,mites,time){
  for(const m of mites){const x=Math.round(m.x),s=m.v?(time*14+m.home|0)&1:0;g.fillStyle='#4e3a5c';g.fillRect(x-2,m.y-3,4,2);g.fillStyle='#8f8c88';g.fillRect(x-2+s,m.y-1,1,1);g.fillRect(x+1-s,m.y-1,1,1);g.fillStyle='#c4f070';g.fillRect(x+(m.v<0?-2:1),m.y-3,1,1)}
}
