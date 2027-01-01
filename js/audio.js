// All sound is synthesised here, so there are no third-party audio files.
let ac,out,hum,vol=.6;
try{vol=+(localStorage.breathVol??.6)}catch{}
const node=(gain,to=out)=>{const g=ac.createGain();g.gain.value=gain;g.connect(to);return g};
function tone(f,end,dur,type='sine',gain=.2){if(!ac)return;const t=ac.currentTime,o=ac.createOscillator(),g=node(gain);o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+dur);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);o.start();o.stop(t+dur)}
let buf;
function noise(dur,freq,gain,loop){if(!ac)return;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=node(gain);s.buffer=buf;s.loop=!!loop;f.frequency.value=freq;s.connect(f);f.connect(g);s.start();if(!loop){g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+dur);s.stop(ac.currentTime+dur)}}
function unlock(){
  if(ac){if(!held)ac.resume();return}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  ac=new C();out=ac.createGain();out.gain.value=vol;out.connect(ac.destination);
  buf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  for(const f of[48,48.6]){const o=ac.createOscillator();o.frequency.value=f;o.connect(node(.07));o.start()}
  noise(0,240,.09,true);
  hum=node(0);const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=100;o.connect(hum);o.start();
}
const S={beat:()=>{tone(70,38,.16,'sine',.4);setTimeout(()=>tone(60,34,.14,'sine',.25),190)},alarm:()=>{tone(330,300,.45,'triangle',.06);setTimeout(()=>tone(247,230,.5,'triangle',.05),420)},hiss:()=>noise(1.6,3800,.16),drip:()=>tone(950,480,.08,'sine',.07),step:()=>noise(.06,500,.18),jump:()=>tone(160,300,.1,'triangle',.12),land:()=>noise(.12,300,.4),swing:()=>noise(.09,2600,.18),
  hit:()=>{noise(.1,900,.5);tone(180,50,.12,'square',.15)},hurt:()=>tone(320,70,.3,'sawtooth',.2),cue:()=>tone(90,55,.4,'sawtooth',.18),lunge:()=>tone(120,380,.18,'sawtooth',.12),
  use:()=>{tone(700,700,.06,'square',.08);tone(1050,1050,.14,'square',.05)},break:()=>noise(.5,1400,.5),clank:()=>tone(210,180,.25,'triangle',.05),zap:()=>noise(.08,5000,.08),charge:()=>tone(55,150,.45,'sine',.35),pulse:()=>{tone(95,30,.7,'sine',.5);noise(.4,700,.4)}};
export const sfx=n=>S[n]?.();
let beat=0;
export function ambience(dt,power){if(!ac)return;hum.gain.value=power?.012:0;if((beat-=dt)<0){beat=1.5+Math.random()*4;sfx(Math.random()<.5?'clank':'zap')}}
addEventListener('pointerdown',unlock);addEventListener('keydown',unlock);
let last=vol||.6,held=false;
export const getVol=()=>vol;
export function setVol(v){vol=v;if(v)last=v;if(out)out.gain.value=v;try{localStorage.breathVol=v}catch{}}
export const toggleMute=()=>setVol(vol?0:last);
export function hold(v){held=v;if(ac)v?ac.suspend():ac.resume()}
addEventListener('keydown',e=>{if(e.code==='KeyV'&&!e.repeat&&!held)setVol(vol>.9?0:vol>.5?1:vol>.2?.6:.3)});
