import{T,ROOMS,LINKS,roomAt}from'./world.js';
// Markers cover only what Subject Ø has come close to. 'm:' flags remember the encounter.
const key=o=>'m:'+(o.id||o.x+'_'+o.y);
const kind=t=>t.rec?'rec':t.lever||t.seed?'use':t.x===3230&&t.y===816?'gate':0;
export function notice(world,p,near){
  const found=near&&kind(near)?[near]:[];
  for(const w of world.walls)if(w.pulse&&Math.abs(p.x-(w.x+w.w/2)*T)<w.w*T/2+48&&p.y>w.y*T-24&&p.y<(w.y+w.h)*T+32)found.push(w);
  const fresh=found.map(key).filter(k=>!world.flags.has(k));fresh.forEach(k=>world.flags.add(k));return fresh.length>0;
}
function markers(world,seen){
  const f=world.flags,out=[],add=(type,o,x,y,done)=>{if((done||f.has(key(o)))&&seen.has(roomAt(x,y)?.id))out.push({type,x,y,done})};
  for(const t of world.things){const k=kind(t);if(k)add(k==='gate'?'seal':k,t,t.x,t.y-1,k==='gate'?f.has('lowergate'):k==='rec'?f.has('r'+t.x):k==='use'&&f.has(t.seed?'pulse':t.lever))}
  for(const w of world.walls)if(w.pulse)add('seal',w,(w.x+w.w/2)*T,(w.y+w.h/2)*T,f.has(w.id));
  return out;
}
function mark(ctx,{type,done},x,y){
  x=Math.round(x);y=Math.round(y);
  ctx.fillStyle=type==='rec'?'#e8e4cc':type==='use'?'#e0c060':done?'#8fae5a':'#ff6a5a';
  if(type==='seal'){if(done){ctx.fillRect(x-3,y-2,2,5);ctx.fillRect(x+2,y-2,2,5)}else ctx.fillRect(x-3,y-1,7,3);return}
  if(type==='use'){ctx.fillRect(x,y-2,1,5);ctx.fillRect(x-2,y,5,1);if(done)ctx.fillRect(x-1,y-1,3,3);return}
  ctx.fillRect(x-2,y-2,4,4);if(!done){ctx.fillStyle='#07080a';ctx.fillRect(x-1,y-1,2,2)}
}
export function drawMap(ctx,view,seen,cur,p,records,world){
  const s=1.25,ox=(view.w-208*s)/2,oy=42;
  ctx.fillStyle='#07080af2';ctx.fillRect(0,0,view.w,view.h);
  const near=new Set();LINKS.forEach(([a,b])=>{if(seen.has(a))near.add(b);if(seen.has(b))near.add(a)});
  ctx.textAlign='center';ctx.font='8px monospace';
  ctx.strokeStyle='#4f6a48';ctx.strokeRect(8.5,8.5,view.w-17,view.h-17);
  for(let x=16;x<view.w-12;x+=16){ctx.fillStyle='#8fae5a14';ctx.fillRect(x,40,1,140)}
  ctx.fillStyle='#8fae5a';ctx.fillText('LUNG INC. FACILITY PLAN',view.w/2,21);
  for(const r of ROOMS){
    const x=ox+r.x*s,y=oy+r.y*s,w=r.w*s-2,h=r.h*s-2;
    if(seen.has(r.id)){ctx.fillStyle=r===cur?'#4b5a34':'#2a2d32';ctx.fillRect(x,y,w,h);ctx.strokeStyle='#d8d2c2';ctx.strokeRect(x+.5,y+.5,w-1,h-1)}
    else if(near.has(r.id)){ctx.strokeStyle='#55585c';ctx.strokeRect(x+.5,y+.5,w-1,h-1);ctx.fillStyle='#8f8c88';ctx.fillText('?',x+w/2,y+h/2+3)}
  }
  for(const q of markers(world,seen))mark(ctx,q,ox+q.x/T*s,oy+q.y/T*s-(q.type==='seal'?0:2));
  ctx.fillStyle='#c4f070';ctx.fillRect(ox+p.x/T*s-2,oy+p.y/T*s-4,4,4);
  ctx.fillStyle='#d8d2c2';ctx.fillText(cur.name,view.w/2,34);
  ctx.font='7px monospace';let lx=view.w/2-130;
  for(const[type,done,label]of[['rec',true,'filed'],['rec',false,'unread'],['use',false,'switch'],['use',true,'used'],['seal',false,'sealed'],['seal',true,'open']]){
    mark(ctx,{type,done},lx,184);ctx.fillStyle='#8f8c88';ctx.textAlign='left';ctx.fillText(label,lx+6,187);lx+=label.length*4.4+18}
  ctx.textAlign='center';ctx.font='8px monospace';ctx.fillStyle='#d8d2c2';
  ctx.fillText('Records '+records,view.w/2,196);
  ctx.fillStyle='#8f8c88';ctx.fillText('Map to close.',view.w/2,205);
}
