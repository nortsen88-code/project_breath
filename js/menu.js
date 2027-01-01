import{getVol,setVol,toggleMute,hold}from'./audio.js';
import{wipe}from'./save.js';
export function createMenu(input,info){
  const el=document.getElementById('menu'),body=el.querySelector('div'),title=el.querySelector('h2');
  let open=false;
  const b=(go,text,cls='')=>`<button data-go="${go}" class="${cls}">${text}</button>`,row=(a,c)=>`<dt>${a}</dt><dd>${c}</dd>`;
  const VIEWS={
    main:['Paused',()=>b('resume','Resume')+b('controls','Controls')+b('audio','Audio settings')+b('save','Save management')],
    controls:['Controls',()=>'<dl>'+[['Move','A / D or ← / →'],['Jump','Space, W or ↑'],['Attack','J or X'],['Pulse (once found)','K or C'],['Interact','E'],['Map','M'],['Pause','Esc or P'],['Audio level','V']].map(a=>row(...a)).join('')+'</dl>'+(matchMedia('(pointer:coarse)').matches?'<p>Touch: ◀ ▶ move. Jump, Strike, Use and Pulse are on the right. Map and pause are at the top.</p>':'')+b('main','Back')],
    audio:['Audio settings',()=>`<label>Master volume <output>${Math.round(getVol()*100)}%</output><input type="range" min="0" max="100" value="${Math.round(getVol()*100)}"></label>`+b('mute',getVol()?'Mute':'Unmute')+b('main','Back')],
    save:['Save management',()=>{const i=info();return'<p>Progress saves automatically on this device.</p><dl>'+row('Rooms explored',i.rooms)+row('Records found',i.records)+row('Pulse',i.pulse?'Acquired':'Not found')+'</dl>'+b('main','Back')+b('confirm','Reset progress…','danger')}],
    confirm:['Delete all progress?',()=>'<p>Rooms, records, opened routes and abilities will be erased. This cannot be undone.</p>'+b('save','Keep my progress')+b('wipe','Delete progress','danger')]
  };
  function show(v){title.textContent=VIEWS[v][0];body.innerHTML=VIEWS[v][1]();body.querySelector('button,input').focus()}
  function set(v){open=v;el.hidden=!v;document.body.toggleAttribute('data-paused',v);input.clear();hold(v);if(v)show('main')}
  body.onclick=e=>{const go=e.target.dataset.go;if(!go)return;
    if(go==='resume')set(false);else if(go==='wipe'){wipe();location.reload()}else if(go==='mute'){toggleMute();show('audio')}else show(go)};
  body.oninput=e=>{setVol(e.target.value/100);body.querySelector('output').textContent=e.target.value+'%';body.querySelector('[data-go=mute]').textContent=getVol()?'Mute':'Unmute'};
  document.getElementById('pausebtn').onclick=e=>{e.target.blur();set(!open)};
  addEventListener('keydown',e=>{if((e.code==='Escape'||e.code==='KeyP')&&!e.repeat){e.preventDefault();set(!open)}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&!open)set(true)});
  return{get open(){return open}};
}
