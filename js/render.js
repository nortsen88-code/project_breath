import{canvas,rng,box}from'./assets.js';
import{T}from'./world.js';
import{DECOR,bake,animate,fog}from'./decor.js';
import{drawFoe,drawMites,isSpecial}from'./enemy.js';
import{drawObjects}from'./interact.js';
import{drawAbilities}from'./abilities.js';
import{DISTRICTS}from'./districts.js';
import{live}from'./combat.js';
import{drawNpc}from'./npc.js';
function glow(g,x,y,rad,col){const q=g.createRadialGradient(x,y,0,x,y,rad);q.addColorStop(0,col);q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(x-rad,y-rad,rad*2,rad*2)}
const every=(a,b,step,f)=>{for(let i=a;i<b;i+=step)f(i)};
const BG={ward:['#0b0d11','#171d1e'],obs:['#0d1216','#1a2528'],shaft:['#08090b','#1c1a18'],quarters:['#17120f','#2a211a'],riser:['#08090b','#12151a'],alcove:['#120c18','#241a2c'],gate:['#07060b','#1b1424']};
const BACK={
  ward(x,w,h,r){every(0,w,90,i=>{box(x,i,0,18,h,'#14171b');const t=70+r()*80;box(x,i+34,240-t,36,t,'#1b2324');box(x,i+38,250-t,28,t-20,'#26352a')});
    every(60,w,230,i=>{box(x,i,88,112,70,'#3a3e44');box(x,i+5,93,102,60,'#0c1413');box(x,i+55,93,3,60,'#3a3e44')});box(x,0,48,w,7,'#2d3136')},
  obs(x,w,h){every(0,w,32,i=>box(x,i,40,31,200,'#1c272a'));every(40,w,190,i=>{box(x,i,80,130,90,'#52595c');box(x,i+5,85,120,80,'#091113');box(x,i+40,140,50,6,'#33474a');box(x,i+44,126,10,14,'#33474a');box(x,i+62,85,2,30,'#454a50');box(x,i+54,113,18,8,'#6b7578');x.fillStyle='#c0e0e012';x.fillRect(i+14,90,14,70)});box(x,0,52,w,10,'#3a3e44')},
  shaft(x,w,h,r){every(20,w,110,i=>{box(x,i,0,34,h,'#25221f');box(x,i+6,0,6,h,'#36302a');every(30,h,120,j=>box(x,i-5,j,44,10,'#4a4038'))});every(90,h,190,j=>box(x,0,j,w,16,'#2c2823'))},
  riser(x,w,h){every(12,w,26,i=>box(x,i,0,3,h,'#2a2f36'));every(20,h,40,j=>box(x,0,j,w,4,'#1d2127'))},
  quarters(x,w,h,r){box(x,0,190,w,60,'#221a15');every(30,w,150,i=>{box(x,i,130,46,110,'#3a2e24');box(x,i+6,138,34,40,'#120e0c');box(x,i+36,190,4,4,'#b08850')});every(100,w,75,i=>{box(x,i,110+r()*30,14,18,'#8a7a5c');box(x,i+2,113+r()*30,10,9,'#5a6a70')})},
  alcove(x,w,h,r){x.strokeStyle='#4e3a5c';every(0,w,14,i=>{x.lineWidth=1+r()*3;x.beginPath();x.moveTo(i,0);x.bezierCurveTo(i+50*r(),90,i-60*r(),170,i+30*r(),h);x.stroke()});box(x,110,90,60,130,'#1c2a1c');box(x,128,130,24,50,'#33502c')},
  gate(x,w,h,r){every(0,w,70,i=>box(x,i,0,12,h,'#17121f'));for(let i=0;i<90;i++)box(x,r()*w,150+r()*130,2,2,'#7a5a8c');every(60,h,100,j=>box(x,0,j,w,5,'#2a2233'))}
};
const PROPS={
  ward(x){const desk=i=>{box(x,i,222,40,4,'#5a5e62');box(x,i+3,226,3,14,'#393d42');box(x,i+34,226,3,14,'#393d42');box(x,i+8,205,20,15,'#44484e');box(x,i+10,207,16,11,'#3f5a36')};desk(295);desk(760);desk(1112);
    box(x,112,168,58,8,'#5b5f66');box(x,112,234,58,6,'#5b5f66');box(x,118,176,2,46,'#bcd8c855');box(x,162,176,2,58,'#bcd8c855');
    box(x,220,226,44,5,'#9a968c');box(x,224,231,2,9,'#555');box(x,258,231,2,9,'#555');box(x,268,190,2,50,'#777');box(x,263,190,12,14,'#8fae5a66')},
  obs(x){every(1330,2200,210,i=>{box(x,i,214,80,6,'#6a7276');box(x,i+5,220,3,20,'#3a4044');box(x,i+72,220,3,20,'#3a4044');every(8,70,14,j=>{box(x,i+j,204,6,10,'#7fa0a066');box(x,i+j+2,200,2,4,'#889')});box(x,i+96,222,14,4,'#555');box(x,i+106,206,4,34,'#555')})},
  quarters(x){every(1330,1500,80,i=>{every(0,2,1,j=>{box(x,i,760+j*34,56,8,'#6a5844');box(x,i+3,754+j*34,16,6,'#c8bca0');box(x,i+20,756+j*34,34,5,'#7a4a40')});box(x,i,750,3,66,'#444');box(x,i+55,750,3,66,'#444')});
    every(1620,1840,90,i=>{box(x,i,794,56,4,'#8a7458');box(x,i+26,798,4,18,'#4a3c2e');box(x,i+10,789,5,5,'#c8bca0');box(x,i+38,791,10,3,'#999')});
    every(2040,2190,20,i=>{box(x,i,756,18,60,'#4a5458');box(x,i+4,762,10,2,'#222')})},
  alcove(x){box(x,2900,508,50,20,'#3a3440');every(2740,2970,23,i=>box(x,i,525,14,3,'#6b4a80'))},
  gate(x){x.fillStyle='#3a3542';x.beginPath();x.arc(3200,740,100,0,7);x.fill();[84,62,30].forEach((q,i)=>{x.strokeStyle=['#5e5868','#221e2a','#6b4a80'][i];x.lineWidth=8;x.beginPath();x.arc(3200,740,q,0,7);x.stroke()});box(x,3197,640,6,176,'#08070a');box(x,3170,770,10,30,'#c4a0e044');every(2750,3040,24,i=>box(x,i,812,12,4,'#b09040'))},
  shaft(x){every(60,800,210,j=>{box(x,2272,j,30,14,'#4a4038');box(x,2626,j+90,30,14,'#4a4038')})},
  riser(){}
};
const NEW=Object.fromEntries(DISTRICTS.map(d=>[d.id,d]));
for(const d of DISTRICTS){BG[d.id]=['#08090c','#171a1e'];BACK[d.id]=d.paint;PROPS[d.id]=()=>{}}
export function createRenderer(ctx,art,world){
  const cache={};
  function build(room){
    const r=rng(room.x*7+room.y+77),[x0,y0,w,h]=[room.x,room.y,room.w,room.h].map(v=>v*T);
    const[back,b]=canvas(w,h),[front,f]=canvas(w,h);
    const g=b.createLinearGradient(0,0,0,h);g.addColorStop(0,BG[room.id][0]);g.addColorStop(1,BG[room.id][1]);b.fillStyle=g;b.fillRect(0,0,w,h);
    BACK[room.id](b,w,h,r);const d=NEW[room.id],like=d?.like||room.id;bake(b,art,like);
    f.translate(-x0,-y0);PROPS[room.id](f);
    for(let j=room.y;j<room.y+room.h;j++)for(let i=room.x;i<room.x+room.w;i++){const t=world.map[j][i];if(t!==1&&t!==2)continue;const open=(a,c)=>{const q=world.map[c]?.[a];return q===0||q===2},v=(i*7+j*13+(i*j)%5)%11,m=open(i,j-1)|open(i,j+1)<<1|open(i-1,j)<<2|open(i+1,j)<<3;f.drawImage(art['tiles/'+like],t===2?(i%4)*16:m*16,t===2?64:(v<8?v%3:3)*16,16,16,i*T,j*T,16,16)}
    if(d){f.globalCompositeOperation='source-atop';f.fillStyle=d.tint+'44';f.fillRect(x0,y0,w,h);f.globalCompositeOperation='source-over'}
    for(let i=x0+40;i<x0+w-40;i+=30+r()*90|0){f.fillStyle=r()<.6?'#43552e':'#4e3a5c';f.fillRect(i,y0+h-49,4+r()*18,2)}
    return{back,front};
  }
  const[lc,l]=canvas(480,288);
  const motes=Array.from({length:60},()=>({x:Math.random()*480,y:Math.random()*216,s:2+Math.random()*5}));
  const draw=function(view,cam,p,fx,time,room){
    const cx=Math.round(cam.x+(fx.shake>0?Math.random()*4-2:0)),cy=Math.round(cam.y),x0=room.x*T,y0=room.y*T,w=room.w*T,h=room.h*T;
    const c=cache[room.id]||=build(room);
    ctx.imageSmoothingEnabled=false;ctx.fillStyle='#050607';ctx.fillRect(0,0,view.w,view.h);
    ctx.save();ctx.translate(-cx,-cy);
    const bx=x0+Math.round((cx-x0)*(w>view.w?.35:0)),by=y0+Math.round((cy-y0)*.35);ctx.drawImage(c.back,bx,by);const d=NEW[room.id],like=d?.like||room.id;const on=room.id==='ward'||world.flags.has('power'); // the ward runs on its own supply
    animate(ctx,art,like,bx,by,time,on);d?.anim?.(ctx,bx,by,on||room.id!=='lift'&&room.id!=='hall'?time:0);
    ctx.drawImage(c.front,x0,y0);
    // doors, hatch, breakables
    const f=world.flags;
    ctx.drawImage(art['props/door'],1248,f.has('door')?116:176);
    if(!f.has('hatch'))box(ctx,1392,240,96,10,'#8a6a40');
    for(const q of world.walls)if(!f.has(q.id)){for(let j=0;j<q.h;j++){box(ctx,q.x*T,(q.y+j)*T,q.w*T,16,q.pulse?'#5c3450':q.brk?'#4a443c':'#47555c');box(ctx,q.x*T+6+j%3*6,(q.y+j)*T+2,2,12,'#17151c')}}
    for(const t of world.things){
      if(t.npc)drawNpc(ctx,art,t,p,time);
      if(t.lever){box(ctx,t.x-4,t.y-12,9,12,'#50545a');box(ctx,t.x-1,t.y-(f.has(t.lever)?5:17),3,8,f.has(t.lever)?'#8fae5a':'#c23b3b')}
      if(t.rec){box(ctx,t.x-5,t.y-9,10,9,'#393d42');box(ctx,t.x-3,t.y-7,6,4,f.has('r'+t.x)?'#55585c':Math.sin(time*5)>0?'#c4f070':'#6a8a3a')}
    }
    if(room.id==='obs')every(1300,2220,105,i=>{box(ctx,i,150,30,20,'#33383c');box(ctx,i+3,153,24,14,'#0c1a14');for(let k=0;k<22;k+=2)box(ctx,i+4+k,160+Math.round(Math.sin(k+time*6+i)*3),2,1,'#8fd070','#0000','#0000')});
    if(room.id==='shaft')every(140,800,220,j=>{ctx.save();ctx.translate(2460,j);ctx.rotate(on?time*2:0);for(let k=0;k<4;k++){ctx.rotate(Math.PI/2);box(ctx,3,-4,30,9,'#3c3630')}ctx.restore()});
    drawMites(ctx,world.mites,time);
    for(const e of world.cysts){
      if(e.hp<=0&&isSpecial(e)){e.frame=6;drawFoe(ctx,art,e);continue}
      if(e.hp<=0){box(ctx,e.x-9,e.y-2,18,2,'#4b5a34');continue}
      if(e.type){drawFoe(ctx,art,e);continue}
      const s=Math.round(Math.sin(time*3+e.home));
      if(e.range)for(let k=-9;k<=9;k+=6)box(ctx,e.x+k,e.y-4+((time*8+k|0)&1),2,4,'#3c2c48');
      ctx.fillStyle=e.hit>0?'#fff':'#5c4468';ctx.beginPath();ctx.ellipse(e.x,e.y-7,9+s,e.range?6:8-s,0,0,7);ctx.fill();box(ctx,e.x-4,e.y-10,4,3,'#a8c860');
    }
    for(const z of world.hazards){box(ctx,z.x-8,z.y-2,16,3,'#555a60');if(!f.has(z.off)&&live(z,time)){ctx.fillStyle=z.k==='steam'?'#c8d0d040':'#e8f4b0';for(let k=0;k<(z.k==='steam'?9:3);k++)ctx.fillRect(z.x-5+Math.random()*8,z.y-6-Math.random()*(z.k==='steam'?28:5),z.k==='steam'?5:1,z.k==='steam'?5:4)}}
    if(p.inv<=0||p.hp<=0||p.inv>.7||(time*16&1)){
      const[an,n]=p.anim?.frame||['idle',0];ctx.save();ctx.translate(Math.round(p.x),Math.round(p.y));ctx.scale(p.dir,1);
      ctx.drawImage(art['player/'+an],n*56,0,56,32,-28,-31,56,32);ctx.restore();
    }
    if(p.atk>0){ctx.strokeStyle='#e8f0d0';ctx.lineWidth=2;ctx.beginPath();const a=p.aim?p.aim*Math.PI/2:p.dir>0?0:Math.PI;ctx.arc(p.x+(p.aim?0:p.dir*5),p.y-(p.aim<0?18:p.aim>0?4:13),p.aim?20:17,a-1.1,a+1.1);ctx.stroke()}
    drawObjects(ctx,art,world,p,time);drawAbilities(ctx,world,p,time,fx);
    for(const q of fx.parts){ctx.fillStyle=q.c;ctx.fillRect(q.x|0,q.y|0,2,2)}
    ctx.restore();
    // lighting
    const lights=[[p.x,p.y-14,75]];
    every(x0+90,x0+w,190,i=>every(y0+150,y0+h,200,j=>lights.push([i,j,85])));
    for(const t of world.things)if(t.rec||t.lever||t.npc)lights.push([t.x,t.y-10,40]);
    for(const e of world.cysts)if(e.type&&e.hp>0)lights.push([e.x,e.y-14,34]);
    l.globalCompositeOperation='source-over';l.clearRect(0,0,480,288);const lit=room.id!=='ward'&&world.flags.has('power');l.fillStyle=room.id==='quarters'?(lit?'#0a060438':'#0a060488'):lit?'#04050a48':'#04050aa8';l.fillRect(0,0,480,288);
    l.globalCompositeOperation='destination-out';for(const[x,y,s]of lights)glow(l,x-cx,y-cy,s*(lit&&s===85?1.6:1)*((x+y)%7<2&&Math.sin(time*31+x)>.85?.6:1),'#000d');
    ctx.drawImage(lc,0,0);
    ctx.globalCompositeOperation='lighter';
    const tint={ward:'#5a803028',obs:'#30708028',shaft:'#80502022',quarters:'#a0702030',riser:'#30507022',alcove:'#70308040',gate:'#60309038'}[room.id]||d.tint+'28';
    for(const[x,y]of lights.slice(1))glow(ctx,x-cx,y-cy,55,tint);
    if(room.id==='gate')glow(ctx,3200-cx,740-cy,130,Math.sin(time*1.5)>0?'#70409048':'#70409028');
    ctx.globalCompositeOperation='source-over';
    fog(ctx,art,like,view.w,view.h,cx,time);ctx.fillStyle=room.id==='alcove'?'#a8c86088':room.id==='quarters'?'#e0b07066':'#d8d2c255';for(const m of motes)ctx.fillRect(((m.x+time*m.s-cx*.8)%480+480)%480|0,(m.y+Math.sin(time+m.s)*6)|0,1,1);
    every(x0+130,x0+w,310,i=>ctx.drawImage(art['props/cable'],i-cx-Math.round((i-cx-view.w/2)*-.25),y0-cy+(i%3)*8));
  };
  draw.reset=()=>{for(const k in cache)delete cache[k]};
  return draw;
}
