import{canvas,rng,box,tile}from'./assets.js';
import{T,W,H}from'./world.js';
import{frameOf}from'./player.js';
const WW=W*T,HH=H*T;
export function createRenderer(ctx,art,world){
  const r=rng(77),layer=f=>{const[c,x]=canvas(WW,HH);f(x);return c};
  const far=layer(x=>{
    const g=x.createLinearGradient(0,0,0,HH);g.addColorStop(0,'#0b0d11');g.addColorStop(.7,'#171d1e');g.addColorStop(1,'#0d0f11');x.fillStyle=g;x.fillRect(0,0,WW,HH);
    for(let i=0;i<WW;i+=90){box(x,i,0,18,HH,'#14171b');const h=70+r()*80;box(x,i+34,240-h,36,h,'#1b2324');box(x,i+38,250-h,28,h-20,'#26352a');for(let b=0;b<12;b++)box(x,i+40+r()*22,255-h+r()*(h-40),2,2,'#4a6040')}
  });
  const mid=layer(x=>{
    for(let i=60;i<WW;i+=230){box(x,i,88,112,70,'#3a3e44');box(x,i+5,93,102,60,'#0c1413');
      for(let v=1;v<3;v++)box(x,i+5+v*34,93,3,60,'#3a3e44');box(x,i+22,112,12,41,'#17241c');box(x,i+24,103,8,9,'#17241c');
      x.fillStyle='#b8d0c014';for(let s=0;s<14;s++)x.fillRect(i+70+s,96+s*3,6,3)}
    for(const y of[44,56,186]){box(x,0,y,WW,7,'#2d3136');for(let i=0;i<WW;i+=48)box(x,i,y-2,5,11,'#454a50')}
    for(let i=150;i<WW;i+=170){box(x,i,44,8,196,'#262a2f');box(x,i-3,120,14,6,'#50545a')}
  });
  const front=layer(x=>{
    const desk=px=>{box(x,px,222,40,4,'#5a5e62');box(x,px+3,226,3,14,'#393d42');box(x,px+34,226,3,14,'#393d42');box(x,px+8,205,20,15,'#44484e');box(x,px+10,207,16,11,'#3f5a36');box(x,px+16,220,4,2,'#393d42');box(x,px+29,219,8,3,'#d8d2c2')};
    desk(295);desk(1112);desk(760);
    box(x,112,168,58,8,'#5b5f66');box(x,112,234,58,6,'#5b5f66');x.fillStyle='#8fae5a1c';x.fillRect(118,176,46,58);
    x.fillStyle='#bcd8c866';for(const[px,h]of[[118,44],[119,30],[162,58],[161,20]])x.fillRect(px,176,1,h);
    for(let i=0;i<22;i++)x.fillRect(100+r()*90,237+r()*3,2+r()*3,1);
    for(let i=60;i<WW-80;i+=30+r()*90|0){x.fillStyle=r()<.7?'#43552e':'#4e3a5c';x.fillRect(i,239,4+r()*18,2)}
    for(let i=20;i<WW;i+=60+r()*80|0){x.strokeStyle='#0a0b0d';x.lineWidth=2;x.beginPath();x.moveTo(i,32);x.quadraticCurveTo(i+30,80+r()*50,i+50+r()*30,32);x.stroke()}
    world.map.forEach((row,j)=>row.forEach((t,i)=>{if(t===1||t===2)tile(x,r,i*T,j*T,t)}));
  });
  const[lc,l]=canvas(480,216);
  const motes=Array.from({length:60},()=>({x:r()*480,y:r()*216,s:2+r()*5}));
  function glow(g,x,y,rad,col){const q=g.createRadialGradient(x,y,0,x,y,rad);q.addColorStop(0,col);q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(x-rad,y-rad,rad*2,rad*2)}
  return function draw(view,cam,p,fx,time){
    const cx=Math.round(cam.x+(fx.shake>0?Math.random()*4-2:0)),cy=Math.round(cam.y);
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(far,-Math.round(cx*.3),-Math.round(cy*.3));
    ctx.drawImage(mid,-Math.round(cx*.65),-Math.round(cy*.65)+20);
    ctx.save();ctx.translate(-cx,-cy);
    ctx.drawImage(front,0,0);
    box(ctx,1248,world.open?116:176,16,64,'#656a70');box(ctx,1252,world.open?144:204,8,3,world.open?'#8fae5a':'#c23b3b');
    box(ctx,724,132,9,12,'#50545a');box(ctx,727,world.open?139:127,3,8,world.open?'#8fae5a':'#c23b3b');
    for(const c of world.cysts){
      if(c.hp<=0){box(ctx,c.x-9,c.y-2,18,2,'#4b5a34');continue}
      const s=Math.round(Math.sin(time*3+c.x));
      ctx.fillStyle=c.hit>0?'#fff':'#5c4468';ctx.beginPath();ctx.ellipse(c.x,c.y-7,9+s,8-s,0,0,7);ctx.fill();
      box(ctx,c.x-4,c.y-11,4,4,'#a8c860');box(ctx,c.x+2,c.y-6,2,2,'#a8c860');
    }
    ctx.strokeStyle='#08090b';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(870,32);ctx.bezierCurveTo(850,180,880,240,896,237);ctx.stroke();
    if(p.inv<=0||(time*16&1)){
      ctx.save();ctx.translate(Math.round(p.x),Math.round(p.y));
      if(p.wake>.7){ctx.translate(-12,-5);ctx.rotate(Math.PI/2)}
      ctx.scale(p.dir,1);
      const breathe=p.ground&&Math.abs(p.vx)<15&&Math.sin(time*2)>.5?1:0;
      ctx.drawImage(art['player/'+frameOf(p)],-7,-25+breathe,14,25-breathe);ctx.restore();
    }
    if(p.atk>0){ctx.strokeStyle='#e8f0d0';ctx.lineWidth=2;ctx.beginPath();const a=p.dir>0?0:Math.PI;ctx.arc(p.x+p.dir*5,p.y-13,17,a-1.1,a+1.1);ctx.stroke()}
    for(const q of fx.parts){ctx.fillStyle=q.c;ctx.fillRect(q.x|0,q.y|0,2,2)}
    box(ctx,470,32+(time*90)%208,1,3,'#8fae5a');
    ctx.restore();
    const lights=[[141,200,80],[321,212,48],[728,140,50],[896,50,80],[1138,212,48],[1240,190,70],[p.x,p.y-14,66]];
    for(let i=90;i<WW;i+=230)lights.push([i,140,65]);
    l.globalCompositeOperation='source-over';l.clearRect(0,0,480,216);l.fillStyle='#04050acc';l.fillRect(0,0,480,216);
    l.globalCompositeOperation='destination-out';for(const[x,y,s]of lights)glow(l,x-cx,y-cy,s,'#000d');
    ctx.drawImage(lc,0,0);
    ctx.globalCompositeOperation='lighter';
    glow(ctx,141-cx,205-cy,60,'#5a803030');glow(ctx,1248-cx,180-cy,50,world.open?'#5a803044':'#a0202044');
    if(Math.sin(time*2.5)>0)glow(ctx,896-cx,45-cy,90,'#80182050');
    for(const c of world.cysts)if(c.hp>0)glow(ctx,c.x-cx,c.y-8-cy,26,'#60803038');
    ctx.globalCompositeOperation='source-over';
    ctx.fillStyle='#d8d2c255';for(const m of motes)ctx.fillRect(((m.x+time*m.s-cx*.8)%480+480)%480|0,(m.y+Math.sin(time+m.s)*6)|0,1,1);
    for(let i=100;i<WW;i+=310)box(ctx,i-Math.round(cx*1.25),0,5,30+(i%70),'#050607','#050607','#050607');
  };
}
