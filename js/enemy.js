import{moveBody}from'./physics.js';
import{hurt}from'./combat.js';
import{sfx}from'./audio.js';
const TYPES={1090:'stalker',1680:'crawler',2060:'stalker',2464:'crawler',1860:'stalker'};
const K={stalker:{w:10,h:30,see:120,walk:22,run:62,reach:28,wind:.55,act:.2,rest:.8},
  crawler:{w:14,h:12,see:95,walk:34,run:78,reach:58,wind:.4,act:.45,rest:.65}};
export function resetFoes(world){for(const e of world.cysts)if((e.type=e.kind||TYPES[e.home]))Object.assign(e,K[e.type],{x:e.home,y:e.sy??=e.y,vx:0,vy:0,dir:-1,state:'patrol',t:0,frame:0})}
const go=(e,s,t=0)=>{e.state=s;e.t=t};
export function updateFoe(e,p,world,fx,dt){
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
  }else if(e.t>(e.state==='stun'?.25:k.rest))go(e,'chase');
  // never walk off a ledge
  if(v&&e.ground&&!world.at(e.x+e.dir*(e.w/2+3),e.y+2))v=0;
  e.kick=(e.kick||0)*.86;e.vx=v*e.dir+e.kick;moveBody(e,world,dt);
  e.frame=e.hit>0||e.state==='stun'?5:e.state==='windup'?2:e.state==='strike'?3:e.state==='recover'?4:v?(e.t*(e.state==='chase'?10:5)|0)%2:0;
}
export function drawFoe(g,art,e){
  const i=art['enemy/'+e.type],h=i.height;
  g.save();g.translate(Math.round(e.x),Math.round(e.y));g.scale(e.dir,1);g.drawImage(i,e.frame*32,0,32,h,-16,1-h,32,h);g.restore();
  const mark=e.state==='windup'?'!':e.state==='look'?'?':'';
  if(mark){g.font='bold 10px monospace';g.textAlign='center';g.fillStyle=mark==='!'?'#ff6a5a':'#e0d080';g.fillText(mark,e.x,e.y-h-1)}
}
