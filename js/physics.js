import{T}from'./world.js';
const solid=t=>t===1||t===3||t===4;
// true only when everything under the feet is one-way (no solid floor to pass through)
export function onLedge(b,w){const t=[b.x-b.w/2+.5,b.x+b.w/2-.5].map(x=>w.at(x,b.y));return t.includes(2)&&!t.some(solid)}
// b: x = centre, y = feet
export function moveBody(b,w,dt){
  b.vy=Math.min(b.vy+750*dt,360);
  const hw=b.w/2;
  let nx=b.x+b.vx*dt;
  const edge=nx+Math.sign(b.vx)*hw;
  if(b.vx&&[1,b.h/2,b.h-1].some(o=>solid(w.at(edge,b.y-o)))){nx=b.vx>0?Math.floor(edge/T)*T-hw-.01:(Math.floor(edge/T)+1)*T+hw+.01;b.vx=0}
  b.x=nx;
  let ny=b.y+b.vy*dt;b.ground=false;
  const xs=[b.x-hw+.5,b.x+hw-.5];
  if(b.vy>=0){
    const top=Math.floor(ny/T)*T;
    if(xs.some(x=>{const t=w.at(x,ny);return solid(t)||(t===2&&b.drop!==top/T&&b.y<=top+.5)})){ny=top;b.vy=0;b.ground=true}
  }else if(xs.some(x=>solid(w.at(x,ny-b.h)))){
    const o=[2,-2,4,-4].find(o=>xs.every(x=>!solid(w.at(x+o,ny-b.h))&&!solid(w.at(x+o,b.y-b.h/2))&&!solid(w.at(x+o,b.y-1))));
    if(o)b.x+=o;else ny=(Math.floor((ny-b.h)/T)+1)*T+b.h;b.vy=0}
  b.y=ny;
  // the dropped platform collides again once the head is below it, or on any landing
  if(b.drop!=null&&(b.ground||b.y-b.h>b.drop*T))b.drop=null;
}
