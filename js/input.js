export const ACTIONS={left:'Move left',right:'Move right',up:'Aim up',down:'Aim down',jump:'Jump',attack:'Attack',use:'Interact',pulse:'Pulse',map:'Map',pause:'Pause'};
const DEFAULTS={left:['KeyA','ArrowLeft'],right:['KeyD','ArrowRight'],up:['KeyW','ArrowUp'],down:['KeyS','ArrowDown'],jump:['Space','KeyZ',null],attack:['KeyJ','KeyX'],use:['KeyE',null],pulse:['KeyK','KeyC'],map:['KeyM',null],pause:['KeyP',null]};
const STORE='breath-keys'; // separate from the progress save
const RESERVED=/^(Escape|Tab|KeyV|Backspace|Delete|F\d+|(Control|Alt|Meta|OS).*|ContextMenu|Unidentified|)$/;
const copy=o=>Object.fromEntries(Object.entries(o).map(([a,k])=>[a,[...k]]));
let binds=copy(DEFAULTS),names={};
try{
  const s=JSON.parse(localStorage.getItem(STORE)),used=new Set(),next={};
  // settings saved before up/down existed keep their keys; the new actions take what is free
  const added=['up','down'].filter(a=>!s.binds[a]);
  if(added.length){
    const taken=new Set(Object.values(s.binds).flat());
    for(const a of added){
      const j=s.binds.jump;
      if(a==='up'&&j.some(c=>c&&!DEFAULTS.up.includes(c))){s.binds.jump=j.map(c=>DEFAULTS.up.includes(c)?null:c);DEFAULTS.up.forEach(c=>taken.delete(c))}
      let k=DEFAULTS[a].filter(c=>!taken.has(c));
      if(!k.length)k=[(a==='up'?['KeyI','KeyR','KeyT']:['KeyN','KeyB','KeyG']).find(c=>!taken.has(c))];
      s.binds[a]=k;k.forEach(c=>taken.add(c));
    }
  }
  for(const a in DEFAULTS){
    next[a]=DEFAULTS[a].map((_,i)=>{const c=s.binds[a][i];if(typeof c!=='string'||RESERVED.test(c)||used.has(c))return null;used.add(c);return c});
    if(a!=='pause'&&!next[a].some(Boolean))throw 0;
  }
  binds=next;names=s.names||{};
}catch{}
const persist=()=>{try{localStorage.setItem(STORE,JSON.stringify({binds,names}))}catch{}};
const actionOf=code=>Object.keys(binds).find(a=>binds[a].includes(code));
const SHORT={ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',ShiftLeft:'L Shift',ShiftRight:'R Shift'};
const keyName=c=>c?SHORT[c]||names[c]||c.replace(/^(Key|Digit)/,'').replace('Numpad','Num '):'—';
// show the printed letters on AZERTY and other layouts where the browser can tell us
globalThis.navigator?.keyboard?.getLayoutMap?.().then(m=>m.forEach((k,c)=>{if(k.trim())names[c]=k.toUpperCase()})).catch(()=>{});
export const keys_={
  get:a=>binds[a],name:keyName,isPause:c=>c==='Escape'||binds.pause.includes(c),
  reset(){binds=copy(DEFAULTS);persist()},
  // returns a message for the player; a taken key is swapped, never duplicated
  assign(action,i,code,key){
    const clear=code==='Backspace'||code==='Delete';
    if(!clear&&RESERVED.test(code))return'That key is reserved. Nothing changed.';
    if(clear)code=null;else if(key?.trim()&&key.length===1)names[code]=key.toUpperCase();
    const next=copy(binds),old=next[action][i],other=code&&actionOf(code);
    if(other){const j=next[other].indexOf(code);next[other][j]=old}
    next[action][i]=code;
    const empty=Object.keys(next).find(a=>a!=='pause'&&!next[a].some(Boolean));
    if(empty)return`${ACTIONS[empty]} needs at least one key. Nothing changed.`;
    binds=next;persist();
    return other&&other!==action?`${keyName(code)} was on ${ACTIONS[other]}. ${old?'The two keys were swapped.':'It was moved here.'}`:'Saved.';
  }
};
export function createInput(){
  const keys=new Set(),touches=new Map(),pressed=new Set();
  const down=a=>[...keys].some(k=>actionOf(k)===a)||[...touches.values()].includes(a);
  addEventListener('keydown',e=>{const a=actionOf(e.code);if(!a||a==='pause'||e.ctrlKey||e.metaKey||e.altKey||document.body.hasAttribute('data-paused'))return;e.preventDefault();if(!e.repeat)pressed.add(a);keys.add(e.code)});
  // macOS drops keyup for keys released while Command is held
  addEventListener('keyup',e=>e.key==='Meta'?keys.clear():keys.delete(e.code));
  const buttons=document.querySelectorAll('[data-a]');
  const paint=()=>buttons.forEach(b=>b.classList.toggle('on',[...touches.values()].includes(b.dataset.a)));
  const track=e=>{
    const a=document.elementFromPoint(e.clientX,e.clientY)?.dataset?.a;
    if(a&&touches.get(e.pointerId)!==a)pressed.add(a);
    touches.set(e.pointerId,a);paint();
  };
  const end=e=>{touches.delete(e.pointerId);paint()};
  addEventListener('pointerdown',e=>{if(e.target.dataset.a){e.preventDefault();e.target.releasePointerCapture?.(e.pointerId);track(e)}});
  addEventListener('pointermove',e=>{if(touches.has(e.pointerId))track(e)});
  addEventListener('pointerup',end);addEventListener('pointercancel',end);
  addEventListener('blur',()=>{keys.clear();touches.clear();paint()});
  addEventListener('contextmenu',e=>e.preventDefault());
  return{down,label:a=>keyName(binds[a].find(Boolean)),hit:a=>pressed.has(a),flush:()=>pressed.clear(),clear(){keys.clear();touches.clear();pressed.clear();paint()}};
}
