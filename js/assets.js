// Temporary pixel art is generated here. To replace one, add e.g. 'player/idle':'assets/player/idle.png'
const OVERRIDES={};
export const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
export const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const PAL={o:'#17151c',i:'#d8d2c2',g:'#8f8c88',G:'#c4f070',p:'#7a5a8c'};
const TOP=["....oooo......","...oiiiio.....","..oiiiiiio....","..oiiiiiio....","..oiiiiGio....","..ogiiiiio....","...oggiio.....","....ogio......","..oooiiooo....",".ogiiiiiiio...",".ogigiiiiiio..",".ogogiiipiio..",".ogogiiipiio..",".ogoogiiioio..",".oo.ogiio.oio.","....ogiio.oio.","....oggio..oo."];
const LEGS={
 idle:["...ogiiio.....","...ogioio.....","...ogo.oio....","...ogo.oio....","..ogo..oio....","..ogo...oio...","..ogo...oio...","..ooo...oooo.."],
 run0:["...ogiiio.....","..ogioooio....",".ogo....oio...",".ogo.....oio..","ogo.......oio.","ogo.......oio.","oo.........oo.",".............."],
 run1:["...ogiiio.....","...ogioio.....","...ogooio.....","..ogo.oio.....","..oo..oio.....",".....oio......",".....oio......",".....oooo....."],
 jump:["...ogiiio.....","..ogioooiio...","..ogo...oio...",".ogo....oio...",".oo....oio....","......ooo.....","..............",".............."]};
function sprite(rows){const[c,x]=canvas(14,rows.length);rows.forEach((r,j)=>[...r].forEach((p,i)=>{if(PAL[p]){x.fillStyle=PAL[p];x.fillRect(i,j,1,1)}}));return c}
function speckle(x,r,px,py,w,h,cols,n){for(let i=0;i<n;i++){x.fillStyle=cols[r()*cols.length|0];x.fillRect(px+(r()*w|0),py+(r()*h|0),1+(r()*2|0),1)}}
export function box(x,px,py,w,h,c,hi='#ffffff18',lo='#00000066'){x.fillStyle=c;x.fillRect(px,py,w,h);x.fillStyle=hi;x.fillRect(px,py,w,1);x.fillRect(px,py,1,h);x.fillStyle=lo;x.fillRect(px,py+h-1,w,1);x.fillRect(px+w-1,py,1,h)}
export function tile(x,r,px,py,type){
  if(type===2){box(x,px,py,16,4,'#55585c');for(let i=2;i<16;i+=4)box(x,px+i,py+4,1,3,'#33363b');return}
  box(x,px,py,16,16,r()<.5?'#262a2f':'#2a2e33');speckle(x,r,px,py,16,16,['#1c1f23','#353a40','#22252a'],22);
  if(r()<.3){box(x,px+2,py+2,2,2,'#4a4e54');box(x,px+12,py+2,2,2,'#4a4e54')}
  if(r()<.12)speckle(x,r,px,py+8,16,8,['#4b5a34','#5c4468'],14);
}
export async function loadAssets(){
  const a={};for(const k in LEGS)a['player/'+k]=sprite([...TOP,...LEGS[k]]);
  await Promise.all(Object.entries(OVERRIDES).map(([k,src])=>new Promise(ok=>{const i=new Image();i.onload=()=>{a[k]=i;ok()};i.onerror=ok;i.src=src})));
  return a;
}
