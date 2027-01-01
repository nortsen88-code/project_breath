export function createCamera(){return{x:0,y:0}}
// room: pixel rectangle {x,y,w,h}; rooms smaller than the view are centred
export function updateCamera(c,p,view,room,dt,snap){
  const k=snap?1:1-Math.exp(-7*dt);
  const fit=(v,o,s,m)=>s<=m?o-(m-s)/2:Math.max(o,Math.min(o+s-m,v));
  c.x+=(fit(p.x+p.dir*30-view.w/2,room.x,room.w,view.w)-c.x)*k;
  c.y+=(fit(p.y-view.h*.65,room.y,room.h,view.h)-c.y)*k;
}
