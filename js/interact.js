import{moveBody}from'./physics.js';
import{say}from'./ui.js';
import{sfx}from'./audio.js';
export function addObjects(world){
  world.crate={x:world.flags.has('capped')?896:840,y:240,w:14,h:14,vx:0,vy:0};
  world.fuse={x:2290,y:624};
  world.hazards[0].off='capped';world.hazards[1].off='fuse';
  world.things.push(
    {x:2420,y:816,lever:'power',msg:'Breakers catch. Somewhere above, dead consoles wake.'},
    {x:1395,y:816,lever:'vault',need:'power',off:'A sealed observation room. The panel has no power.',msg:'The shutter retracts.'},
    {x:1900,y:240,need:'power',off:'A dark observation scope.',rec2:1,text:'The scope is trained on the quarters. On one bunk. The log stops mid-sentence.'},
    {x:1326,y:816,glint:1,text:'A chair faces the one-way glass. Beside it, a child\'s drawing of a pale figure, waving.'},
    {x:2180,y:240,glint:1,text:'A staff badge, bent. The photograph has been scratched out, carefully.'},
    {x:2750,y:528,glint:1,odd:1,text:'A sample jar. What is inside turns to keep facing you.'},
    {x:3060,y:816,glint:1,odd:1,text:'Frost on the steel, in the shape of a hand. The hand is yours.'});
  for(const t of world.things)if(t.rec?.includes('Culture'))t.odd=1;
}
export function updateObjects(world,p,input,fx,dt){
  const c=world.crate,dir=input.down('right')-input.down('left');
  c.vx=0;
  if(!world.flags.has('capped')){
    if(dir&&p.ground&&Math.abs(p.y-c.y)<6&&Math.sign(c.x-p.x)===dir&&Math.abs(c.x-p.x)<13){c.vx=p.vx=dir*45}
    if(Math.abs(c.x-896)<5){c.x=896;c.vx=0;world.set('capped');sfx('break');say('The crate smothers the broken cable.')}
  }
  moveBody(c,world,dt);
  if(c.vx)p.x=c.x-dir*11;
  if(p.vy>=0&&Math.abs(p.x-c.x)<11&&p.y>=c.y-14&&p.y<=c.y-7){p.y=c.y-14;p.vy=0;p.ground=true}
  const f=world.fuse;
  if(!world.flags.has('fuse')&&p.atk>0&&!p.aim&&Math.abs(f.x-p.x-p.dir*14)<14&&Math.abs(f.y-p.y)<20){world.set('fuse');fx.shake=.4;fx.stop=.08;fx.burst(f.x,f.y-14,'#e8f4b0',30);sfx('break');say('The valve controller bursts. The steam dies.')}
}
export function drawObjects(g,art,world,p,time){
  const f=world.flags,c=world.crate,u=world.fuse,r=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x|0,y|0,w,h)};
  g.drawImage(art['props/machine'],0,0,56,48,c.x-8,c.y-14,16,14);
  g.drawImage(art['props/console'],u.x-10,u.y-22,20,22);
  if(!f.has('fuse'))r(time*6&1?'#ff6a5a':'#803028',u.x-2,u.y-26,4,3);
  if(!f.has('vault'))for(let k=0;k<208;k+=64)g.drawImage(art['props/door'],0,0,16,Math.min(64,208-k),1360,608+k,16,Math.min(64,208-k));
  for(const t of world.things){
    if(t.glint&&(time*1.3+t.x)%2<.25)r('#f0ffd0',t.x,t.y-6,2,2);
    if(t.need)r(f.has(t.need)?'#c4f070':'#803028',t.x-2,t.y-22,4,2);
  }
  // Subject Ø answers strange things nearby
  const o=[...world.things.filter(t=>t.odd),...world.cysts.filter(e=>!e.type&&e.hp>0)].find(t=>Math.abs(t.x-p.x)<60&&Math.abs(t.y-p.y)<40);
  if(o&&p.hp>0){for(let i=0;i<5;i++){const a=(time*.7+i/5)%1;r('#c4f070',o.x+(p.x-o.x)*a,o.y-8+(p.y-16-o.y)*a+Math.sin(a*9+i)*4,1,1)}if(Math.sin(time*5)>0)r('#c4f07066',p.x+p.dir*1-2,p.y-26,5,4)}
}
