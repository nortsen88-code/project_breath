import{DISTRICTS,DOORS,CLIMBS,LEDGES,WALLS,NEW_LINKS,THINGS,FOES,STEAM}from'./districts.js';
import{SEALS}from'./gate.js';
export const T=16,W=208,H=108;
const room=(id,name,x,y,w,h)=>({id,name,x,y,w,h});
export const ROOMS=[room('ward','Containment Ward',0,0,80,18),room('obs','Observation Wing',80,0,60,18),room('shaft','Maintenance Shafts',140,0,28,54),room('quarters','Personnel Quarters',80,36,60,18),room('riser','Service Riser',84,18,10,18),room('alcove','Specimen Alcove',168,18,20,18),room('gate','The Lower Gate',168,36,40,18),...DISTRICTS];
export const LINKS=[['ward','obs'],['obs','shaft'],['shaft','quarters'],['quarters','riser'],['riser','obs'],['shaft','alcove'],['shaft','gate'],...NEW_LINKS];
export const roomAt=(x,y)=>ROOMS.find(r=>x>=r.x*T&&x<(r.x+r.w)*T&&y>=r.y*T&&y<(r.y+r.h)*T);
export function createWorld(flags){
  const map=Array.from({length:H},()=>Array(W).fill(1));
  const fill=(x,y,w,h,t)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)map[j][i]=t};
  // interiors
  [[2,2,76,13],[82,2,56,13],[142,2,24,49],[82,38,56,13],[87,18,6,18],[170,20,16,13],[170,38,36,13]].forEach(a=>fill(...a,0));
  // doorways
  [[78,11,4],[138,11,4],[138,47,4],[166,47,4],[166,29,4]].forEach(([x,y,w])=>fill(x,y,w,4,0));
  fill(87,36,6,2,0);
  // ward and wing platforms
  [[25,13,3,2,1],[62,13,2,2,1],[30,12,8,1,2],[40,9,9,1,2],[52,12,6,1,2],[94,12,8,1,2],[120,12,8,1,2]].forEach(a=>fill(...a));
  // shaft and riser ladders
  for(let r=48,i=0;r>=15;r-=3,i++){const[x,w]=[[149,11],[157,9],[149,11],[142,10]][i%4];fill(x,r,w,1,2)}
  for(let r=48,i=0;r>=18;r-=3,i++)fill(i%2?90:87,r,3,1,2);
  const walls=[{id:'barricade',x:112,y:2,w:2,h:13,brk:1},{id:'crack',x:166,y:29,w:2,h:4,brk:1},...WALLS];
  const ledge=(x,y,w)=>{for(let i=x;i<x+w;i++)if(!map[y][i])map[y][i]=2};
  const ledges=()=>{LEDGES.forEach(a=>ledge(...a));for(const[x,lo,hi,w]of CLIMBS){for(let r=lo-3;r>hi+2;r-=3)ledge(x,r,w);ledge(x,hi+2,w)}};
  DOORS.forEach(a=>fill(...a,0));CLIMBS.forEach(([x,lo,hi,w])=>fill(x,hi,w,lo-hi,0));
  const apply=id=>{
    const w=walls.find(w=>w.id===id);if(w)fill(w.x,w.y,w.w,w.h,0);
    if(id==='vault')fill(85,38,1,13,0);
    if(id==='door')fill(78,11,1,4,0);
    if(id==='hatch'){fill(87,15,6,3,0);fill(87,17,3,1,2)}
  };
  walls.forEach(w=>fill(w.x,w.y,w.w,w.h,4));fill(78,11,1,4,3);fill(87,15,6,3,3);fill(85,38,1,13,3); // 3 = solid, drawn by its own sprite (doors, shutter)
  flags.forEach(apply);ledges();
  const set=id=>{flags.add(id);apply(id);ledges()};
  const foe=(x,y,hp,range=0)=>({id:'e'+x+'_'+y,home:x,x,y,hp:flags.has('e'+x+'_'+y)?0:hp,range});
  const more=FOES.map(([x,y,hp,kind])=>({...foe(x,y,hp),kind}));
  return{map,flags,walls,set,spawn:{x:140,y:240},
    // saves made while the shutter was passable may sit inside it
    unstick(p){
      // older saves: never load inside the Cradle seal, or shut in below it without Pulse
      if(!flags.has('cradleseal')&&p.x<1280&&(p.x>476&&p.x<548&&p.y>1200&&p.y<=1248||!flags.has('pulse')&&!flags.has('memB')&&p.y>1248&&p.y<=1728))return{x:580,y:1200};
      return !flags.has('vault')&&p.x>1356&&p.x<1380&&p.y>608&&p.y<=816?{x:p.x<1368?1350:1386,y:p.y}:p},
    at(x,y){return map[Math.floor(y/T)]?.[Math.floor(x/T)]??1},
    smash(x,y){const w=walls.find(w=>w.brk&&y>=w.y*T&&y<(w.y+w.h)*T&&x>=w.x*T-2&&x<(w.x+w.w)*T+2&&!flags.has(w.id));if(w)set(w.id);return w},
    cysts:[foe(575,240,3),foe(700,144,3),foe(1090,240,4),foe(1680,240,3,60),foe(2060,240,3,40),foe(2464,480,3,50),foe(1860,816,3,90),foe(2848,528,5),...more],
    hazards:[{x:896,y:240,k:'spark',o:0},{x:2336,y:624,k:'steam',o:.8},{x:2464,y:384,k:'steam',o:1.9},{x:2050,y:816,k:'spark',o:1},...STEAM],
    things:[...THINGS,...SEALS.map(s=>({x:s.x,y:s.y,seal:s})),
      {x:170,y:240,text:'The glass broke outward.'},
      {x:312,y:240,rec:'Terminal 04: "...Ø shows no response to stimulus. Correction. It waited until we looked away."'},
      {x:728,y:144,lever:'door',msg:'Somewhere to the right, a seal releases.'},
      {x:1236,y:240,text:'The door controls. A power line runs back to the upper walkway.'},
      {x:1496,y:240,rec:'Duty roster: night watch doubled. Every name after Thursday is blank.'},
      {x:1980,y:240,text:'The monitors still track a heartbeat. The room behind the glass is empty.'},
      {x:1550,y:816,lever:'hatch',msg:'Overhead, a hatch unlocks. A way back up.'},
      {x:1700,y:816,text:'Trays still on the tables. A chair lies where someone left in a hurry.'},
      {x:1950,y:816,rec:'Note on a bunk: "Saved you the top one. Call your mum on Sunday."'},
      {x:2150,y:816,rec:'Voice memo: "They said drill. Drills don\'t lock the lifts."'},
      {x:2928,y:528,rec:'Specimen card: "Culture 7 grows toward whoever is speaking."'},
      {x:3180,y:816,text:'Through the slit: lights, far below, going on one floor at a time.',opened:'Over the rail: lights, far below, still going on one floor at a time.'},
      {x:3230,y:816,gate:1,text:'Two seal sockets, both empty. The gate will not move. Not yet.'}]};
}
