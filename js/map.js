import{T,ROOMS,LINKS}from'./world.js';
export function drawMap(ctx,view,seen,cur,p,records){
  const s=1.5,ox=(view.w-208*s)/2,oy=62;
  ctx.fillStyle='#07080af2';ctx.fillRect(0,0,view.w,view.h);
  const near=new Set();LINKS.forEach(([a,b])=>{if(seen.has(a))near.add(b);if(seen.has(b))near.add(a)});
  ctx.textAlign='center';ctx.font='8px monospace';
  for(const r of ROOMS){
    const x=ox+r.x*s,y=oy+r.y*s,w=r.w*s-2,h=r.h*s-2;
    if(seen.has(r.id)){ctx.fillStyle=r===cur?'#4b5a34':'#2a2d32';ctx.fillRect(x,y,w,h);ctx.strokeStyle='#d8d2c2';ctx.strokeRect(x+.5,y+.5,w-1,h-1)}
    else if(near.has(r.id)){ctx.strokeStyle='#55585c';ctx.strokeRect(x+.5,y+.5,w-1,h-1);ctx.fillStyle='#8f8c88';ctx.fillText('?',x+w/2,y+h/2+3)}
  }
  ctx.fillStyle='#c4f070';ctx.fillRect(ox+p.x/T*s-2,oy+p.y/T*s-4,4,4);
  ctx.fillStyle='#d8d2c2';ctx.fillText(cur.name,view.w/2,34);
  ctx.fillText('Records '+records+'/6',view.w/2,168);
  ctx.fillStyle='#8f8c88';ctx.fillText('Map to close. Use twice to erase progress.',view.w/2,190);
}
