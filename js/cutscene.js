// Reusable scripted-sequence runner: sorted timed cues, a render(t) function, one exit path (finish).
export const ramp=(t,a,b)=>{const k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k)};
export const mix=(a,b,k)=>a+(b-a)*k;
export function createCutscene({duration,cues,tick,render,onEnd,paused}){
  let t=0,next=0,waiting=true,done=false;
  const ac=new AbortController(),btn=document.createElement('button');
  btn.id='skip';btn.textContent='Skip ▸▸';btn.hidden=true;document.body.append(btn);document.body.setAttribute('data-cine','');
  const finish=()=>{if(done)return;done=true;ac.abort();btn.remove();document.body.removeAttribute('data-cine');onEnd()};
  // the first gesture only starts the sequence (browsers keep audio locked until then)
  const begin=()=>{waiting=false;btn.hidden=false};
  addEventListener('keydown',e=>{if(paused()||e.repeat||e.code==='Escape')return;if(waiting)begin();else if(e.code==='Enter'){e.preventDefault();finish()}},{signal:ac.signal});
  addEventListener('pointerdown',e=>{if(waiting&&!paused()&&e.target.id!=='pausebtn')begin()},{signal:ac.signal});
  btn.onclick=()=>{if(!paused())finish()};
  return{
    update(dt){if(done||waiting)return;t+=dt;while(next<cues.length&&cues[next][0]<=t)cues[next++][1]();tick(t,dt);if(t>=duration)finish()},
    render(){render(t,waiting)},finish
  };
}
