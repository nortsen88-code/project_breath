export function createCamera(){return{x:0,y:72}}
export function updateCamera(c,p,view,world,dt){
  const k=1-Math.exp(-7*dt),clamp=(v,m)=>Math.max(0,Math.min(m,v));
  c.x+=(clamp(p.x+p.dir*30-view.w/2,world.w-view.w)-c.x)*k;
  c.y+=(clamp(p.y-view.h*.65,world.h-view.h)-c.y)*k;
}
