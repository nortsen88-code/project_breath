// The Lower Gate: two seals found in the facility, seated in two sockets. 'set_' flags mark a filled socket.
import{sfx}from'./audio.js';
export const SEALS=[
  {id:'gseal1',x:180,y:1696,mark:'#c4a0e0',name:'a cradle',msg:'A heavy seal, stamped with a cradle.'},
  {id:'gseal2',x:60,y:1200,mark:'#e0c060',name:'a storage stamp',msg:'A heavy seal with a storage stamp.'}];
const seated=(f,s)=>f.has('set_'+s.id);
export function useGate(f,fx){
  if(f.has('lowergate'))return'The gate stands open on a shaft with no lift. Far below, a light comes on. Then the next one up.';
  for(const s of SEALS)if(f.has(s.id))f.add('set_'+s.id);
  const empty=SEALS.filter(s=>!seated(f,s));
  if(!empty.length){f.add('lowergate');fx.shake=.8;sfx('pulse');return'Both seals turn. The Lower Gate parts. Cold air rises from far below.'}
  if(empty.length===1)return'One seal is seated. The other socket, marked with '+empty[0].name+', is still empty.';
  return'Two seal sockets, both empty. The gate will not move. Not yet.\nOne is marked with a cradle, the other with a storage stamp.';
}
export function drawGate(g,f,time){
  const r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
  for(const s of SEALS)if(!f.has(s.id)){const y=s.y-12+Math.sin(time*2.4)*2;r('#e8e4cc',s.x-6,y-6,12,12);r(s.mark,s.x-4,y-4,8,8);r('#07060b',s.x-1,y-1,2,2)}
  if(f.has('lowergate')){ // doors drawn apart; floors light one at a time, far below; a rail marks it impassable
    r('#020104',3174,640,52,176);r('#5e5868',3170,640,4,176);r('#5e5868',3226,640,4,176);
    for(let i=0;i<6;i++){const w=40-i*6;if((time*1.2|0)%8>=i)r(i%2?'#8fae5a':'#c4f070',3200-w/2,700+i*15,w,2)}
    r('#8f8c88',3174,792,52,3);for(let x=3176;x<3226;x+=12)r('#8f8c88',x,792,2,24);
  }
  SEALS.forEach((s,i)=>{const x=i?3244:3156;r('#6b4a80',x-7,763,14,14);r(seated(f,s)?s.mark:'#08070a',x-4,766,8,8)});
}
