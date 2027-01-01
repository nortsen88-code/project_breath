export const T=16,W=80,H=18;
export function createWorld(){
  const map=Array.from({length:H},()=>Array(W).fill(0));
  const fill=(x,y,w,h,t)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)map[j][i]=t};
  [[0,15,80,3,1],[0,0,80,2,1],[0,2,2,13,1],[78,2,2,9,1],[25,13,3,2,1],[62,13,2,2,1],[30,12,8,1,2],[40,9,9,1,2],[52,12,6,1,2]].forEach(r=>fill(...r));
  fill(78,11,1,4,3);
  return{map,w:W*T,h:H*T,spawn:{x:140,y:240},open:false,
    at(x,y){return map[Math.floor(y/T)]?.[Math.floor(x/T)]??1},
    openDoor(){this.open=true;fill(78,11,1,4,0)},
    cysts:[{x:575,y:240,hp:3},{x:700,y:144,hp:3},{x:1090,y:240,hp:4}],
    cable:{x:896,y:240},
    things:[
      {x:170,y:240,text:'The glass broke outward.'},
      {x:312,y:240,text:'TERMINAL 04, partial log\n"...Ø shows no response to stimulus."\n"...correction. It waited until we looked away."'},
      {x:728,y:144,lever:true},
      {x:1130,y:240,text:'A mug, still full, skinned over with grey film.\nScratched into the desk: DON\'T LET IT SEE YOU.'},
      {x:1236,y:240,door:true}]};
}
