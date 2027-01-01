const KEYS={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',KeyW:'jump',ArrowUp:'jump',KeyJ:'attack',KeyX:'attack',KeyE:'use',KeyM:'map',KeyK:'pulse',KeyC:'pulse'};
export function createInput(){
  const keys=new Set(),touches=new Map(),pressed=new Set();
  const down=a=>[...keys].some(k=>KEYS[k]===a)||[...touches.values()].includes(a);
  addEventListener('keydown',e=>{const a=KEYS[e.code];if(!a||document.body.hasAttribute('data-paused'))return;e.preventDefault();if(!e.repeat)pressed.add(a);keys.add(e.code)});
  addEventListener('keyup',e=>keys.delete(e.code));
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
  return{down,hit:a=>pressed.has(a),flush:()=>pressed.clear(),clear(){keys.clear();touches.clear();pressed.clear();paint()}};
}
