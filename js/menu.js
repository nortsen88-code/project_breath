import{getVol,setVol,toggleMute,hold}from'./audio.js';
import{keys_ as keys,ACTIONS}from'./input.js';
import{wipe}from'./save.js';
export function createMenu(input,info){
  const el=document.getElementById('menu'),body=el.querySelector('div'),title=el.querySelector('h2');
  let open=false,wait=null,note='',swallow;
  const b=(go,text,cls='')=>`<button data-go="${go}" class="${cls}">${text}</button>`,row=(a,c)=>`<dt>${a}</dt><dd>${c}</dd>`;
  const VIEWS={
    main:['Paused',()=>b('resume','Resume')+b('records','Records')+b('controls','Controls')+b('audio','Audio settings')+b('save','Save management')],
    records:['Records',()=>{const{files}=info();return b('main','Back')+(files.map(r=>`<h3>File ${r.n} · ${r.room}</h3><p>${r.text}</p>`).join('')||'<p>No records filed yet.</p>')}],
    controls:['Controls',()=>Object.entries(ACTIONS).map(([a,n])=>`<div class="bind"><span>${n}</span>${keys.get(a).map((c,i)=>`<button data-bind="${a}:${i}" aria-label="${n}, key ${i+1}: ${keys.name(c)}" class="${wait===a+':'+i?'wait':''}">${wait===a+':'+i?'Press…':keys.name(c)}</button>`).join('')}</div>`).join('')+`<p role="status">${wait?'Waiting for a key. Esc cancels, Delete clears.':note||'Select a key to change it. Esc always pauses; V is audio level.'}</p>`+(matchMedia('(pointer:coarse)').matches?'<p>Touch: ◀ ▶ move, ▲ ▼ aim. ▼ + Jump drops through ledges. Jump, Strike, Use and Pulse are on the right. Map and pause are at the top.</p>':'')+b('defaults','Restore defaults')+b('main','Back')],
    audio:['Audio settings',()=>`<label>Master volume <output>${Math.round(getVol()*100)}%</output><input type="range" min="0" max="100" value="${Math.round(getVol()*100)}"></label>`+b('mute',getVol()?'Mute':'Unmute')+b('main','Back')],
    save:['Save management',()=>{const i=info();return'<p>Progress saves automatically on this device.</p><dl>'+row('Rooms explored',i.rooms)+row('Records found',i.records)+row('Pulse',i.pulse?'Acquired':'Not found')+'</dl>'+b('main','Back')+b('confirm','Reset progress…','danger')}],
    confirm:['Delete all progress?',()=>'<p>Rooms, records, opened routes and abilities will be erased. This cannot be undone.</p>'+b('save','Keep my progress')+b('wipe','Delete progress','danger')]
  };
  function show(v){title.textContent=VIEWS[v][0];body.innerHTML=VIEWS[v][1]();body.querySelector('button,input').focus()}
  const redraw=slot=>{show('controls');body.querySelector(`[data-bind="${slot}"]`)?.focus()};
  function set(v){wait=null;note='';open=v;el.hidden=!v;document.body.toggleAttribute('data-paused',v);input.clear();hold(v);if(v)show('main')}
  body.onclick=e=>{const{go,bind}=e.target.dataset;if(bind){wait=bind;return redraw(bind)}if(!go)return;
    wait=null;note='';
    if(go==='defaults'){keys.reset();input.clear();note='Default keys restored.';show('controls')}else if(go==='resume')set(false);else if(go==='wipe'){wipe();location.reload()}else if(go==='mute'){toggleMute();show('audio')}else show(go)};
  body.oninput=e=>{setVol(e.target.value/100);body.querySelector('output').textContent=e.target.value+'%';body.querySelector('[data-go=mute]').textContent=getVol()?'Mute':'Unmute'};
  document.getElementById('pausebtn').onclick=e=>{e.target.blur();set(!open)};
  // capture phase: a key being assigned never reaches gameplay, pause or audio
  addEventListener('keydown',e=>{if(!wait)return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
    const slot=wait,[a,i]=slot.split(':');wait=null;swallow=e.code;
    note=e.code==='Escape'?'Cancelled.':keys.assign(a,+i,e.code,e.key);input.clear();redraw(slot)},true);
  addEventListener('keyup',e=>{if(e.code===swallow){e.preventDefault();swallow=null}},true);
  addEventListener('keydown',e=>{if(keys.isPause(e.code)&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!(open&&(e.code==='Enter'||e.code==='Space'))){e.preventDefault();set(!open)}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&!open)set(true)});
  return{get open(){return open}};
}
