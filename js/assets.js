export const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
export const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
export function box(x,px,py,w,h,c,hi='#ffffff18',lo='#00000066'){x.fillStyle=c;x.fillRect(px,py,w,h);x.fillStyle=hi;x.fillRect(px,py,w,1);x.fillRect(px,py,1,h);x.fillStyle=lo;x.fillRect(px,py+h-1,w,1);x.fillRect(px+w-1,py,1,h)}
const FILES=[...'idle twitch start stop walk run jump fall land attack attackup attackdown charge release hurt death'.split(' ').map(n=>'player/'+n),'enemy/stalker','npc/npcs','enemy/sentinel','enemy/burrower','enemy/watcher','enemy/specimen','enemy/crawler',...'ward obs shaft quarters riser alcove gate'.split(' ').map(n=>'tiles/'+n),...'tank glass vent pipes console machine growth crack locker door cable fan fog'.split(' ').map(n=>'props/'+n)];
export async function loadAssets(){
  const a={};
  await Promise.all(FILES.map(k=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{a[k]=i;ok()};i.onerror=()=>no(Error('Missing asset '+k));i.src=`assets/${k}.png`})));
  return a;
}
