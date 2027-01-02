// Foundation population. An NPC is an ordinary world "thing"; what has been heard is kept in the save flags.
// talk: [required flag or '', lines]. Each unlocked entry is heard once, in order; then the latest repeats.
export const NPCS=[
 {id:'vale',row:0,x:200,y:528,prop:'tank',name:'DR. OREN VALE · Medical research',talk:[
  ['',['"Stop there. Please. I took your readings for months. You never once looked at me."','"I measured what they asked me to measure. Nobody told me what it was for."']],
  ['r1100',['"You read the chart. I wrote half of it. I still don\'t know why you healed."']],
  ['pulse',['"That pulse wasn\'t in any of my files. Don\'t do it near me."']]]},
 {id:'marsh',row:1,x:560,y:816,prop:'locker',name:'INES MARSH · Records',talk:[
  ['',['"I file things. I don\'t experiment on them. I stayed because paper burns."','"The index has gaps. Some were there before the alarms."']],
  ['r420',['"That card was never meant to leave its drawer. I only know the drawer."']],
  ['r64',['"I catalogued that file unopened. Don\'t tell me the rest."']]]},
 {id:'reyes',row:2,x:3140,y:1104,prop:'console',name:'OFFICER DANA REYES · Containment response',talk:[
  ['',['"Hands where I can see them. My orders say nothing leaves through the Gate."','"They don\'t say what you are. Nobody has answered this radio, so the orders stand."']],
  ['gatelift',['"You opened the lift. I should stop you. I\'m no longer sure who I\'d be doing it for."']]]},
 {id:'kessler',row:3,x:2330,y:816,prop:'machine',name:'BRAM KESSLER · Electrical maintenance',talk:[
  ['',['"Don\'t care what you are. See that breaker beside me? It feeds the consoles upstairs."','"Service ledges go where your badge wouldn\'t. That\'s the job."']],
  ['power',['"Lights. Good. Half of what just woke up isn\'t on my drawings."']],
  ['furnace',['"You found the hatch past the boiler. I slept down there. Once."']]]},
 {id:'ortiz',row:4,x:3056,y:528,prop:'locker',name:'SAL ORTIZ · Mess steward, scavenger',talk:[
  ['',['"Kettle\'s mine. So is everything in the sacks. Finders, now."','"I told someone I\'d hold Thursdays. So I\'m holding them."','"Bring me something worth having and we\'ll talk. Not yet. I\'m still counting."']],
  ['power',['"Power\'s back? Then the cold stores work. Then I\'m not leaving yet."']]]},
 {id:'sorter',row:5,x:1140,y:1200,prop:'tank',name:'UNREGISTERED SUBJECT',talk:[
  ['',['It lines up three bolts by size. It does not look up.','It slides the smallest bolt toward your foot, then waits.']],
  ['pulse',['It presses a hand to its own ribs, in time with yours.']]]}];
// departmental traces that tell the story without anyone present
export const TRACES=[
 {x:440,y:528,text:'Medical rota. Vale, O. is down for a double shift. No relief is listed.'},
 {x:880,y:816,text:'Archive request slips, all stamped. The last one is still blank.'},
 {x:2800,y:1104,text:'Evacuation checklist. "Staff" is ticked. "Subjects" has no box.'}];
export function drawNpc(g,art,t,p,time){
  const n=t.npc,prop=art['props/'+n.prop],w=prop.width/2,h=prop.height/2;
  g.drawImage(prop,t.x-14-w,t.y-h,w,h);
  g.save();g.translate(Math.round(t.x),Math.round(t.y));if(p.x<t.x)g.scale(-1,1);
  g.drawImage(art['npc/npcs'],((time*1.6+n.row*.4)&1)*24,n.row*32,24,32,-12,-31,24,32);g.restore();
}
export function talk(n,flags){
  const open=n.talk.map(([f,lines],k)=>({f,lines,k})).filter(e=>!e.f||flags.has(e.f));
  const key=(e,i)=>`n:${n.id}:${e.k}:${i}`;
  const e=open.find(e=>!flags.has(key(e,e.lines.length-1)))||open.at(-1);
  let i=0;while(i<e.lines.length-1&&flags.has(key(e,i)))i++;
  flags.add(key(e,i));
  return n.name+'\n'+e.lines[i];
}
