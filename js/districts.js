// Foundation expansion. Rooms and doors are in tiles, objects in pixels.
import{box}from'./assets.js';
const many=(a,b,s,f)=>{for(let i=a;i<b;i+=s)f(i)};
const D=(id,name,x,y,w,h,like,tint,paint,anim)=>({id,name,x,y,w,h,like,tint,paint,anim});
export const DISTRICTS=[
 D('med','Medical Wing',0,18,84,18,'ward','#6fb8a8',(g,W,H)=>{many(0,W,20,i=>many(60,H,20,j=>box(g,i,j,19,19,'#1d2d2c')));many(70,W,170,i=>{box(g,i+30,0,3,70,'#556');box(g,i,70,64,12,'#aeb8b0');box(g,i+6,160,4,90,'#889');box(g,i+8,160,60,70,'#5f8078');box(g,i+90,200,50,10,'#c8c4b4')})}),
 D('arch','Research Archive',0,36,80,18,'quarters','#b08a50',(g,W,H,r)=>many(20,W,90,i=>{box(g,i,30,70,H,'#2b2018');many(40,H-30,28,j=>{box(g,i,j+22,70,3,'#6a5238');many(3,66,7,k=>r()<.8&&box(g,i+k,j+4+r()*6,5,14,['#7a4a40','#4a6058','#8a7a5c'][r()*3|0]))})})),
 D('decon','Decontamination',94,18,46,18,'obs','#c8b040',(g,W,H)=>{box(g,0,0,W,H,'#1b1f1c');many(0,W,24,i=>box(g,i,48,12,10,'#b09040'));many(60,W,110,i=>{box(g,i,60,8,140,'#6a7276');box(g,i-14,66,36,8,'#8a9296')})},
   (g,x,y,t)=>many(0,5,1,i=>{g.fillStyle='#c0e0d030';g.fillRect(x+110+i*110+Math.sin(t*9+i)*4,y+75,12,(t*90+i*40)%150)})),
 D('mess','Forgotten Staff Mess',188,18,20,18,'quarters','#d09060',(g,W)=>{box(g,0,90,W,200,'#30241c');many(40,W-40,34,i=>box(g,i,130,30,60,'#4a5458'));box(g,60,100,50,24,'#8a7a5c');box(g,150,200,90,6,'#6a5844')}),
 D('storage','Biological Storage',0,54,80,24,'alcove','#70a050',(g,W,H)=>many(30,W,74,i=>many(60,H-60,130,j=>{box(g,i,j,44,104,'#1e3328');box(g,i+4,j+8,36,90,'#2f5238');box(g,i+16,j+30+i%40,12,34,'#a8c07055');box(g,i-4,j-8,52,10,'#555a60');box(g,i-4,j+104,52,10,'#555a60')})),
   (g,x,y,t)=>many(0,30,1,i=>{g.fillStyle='#c4f07088';g.fillRect(x+50+i%16*74+i%5*3,y+340-(t*14+i*29)%90,2,2)})),
 D('waste','Waste Processing',80,54,60,24,'shaft','#809030',(g,W,H)=>{many(0,H,90,j=>box(g,0,j+30,W,18,'#3a3428'));many(50,W,200,i=>{box(g,i,190,130,190,'#3c3a30');box(g,i+8,210,114,170,'#3f5224');box(g,i+55,0,20,190,'#4a4038')})},
   (g,x,y,t)=>many(0,24,1,i=>{g.fillStyle='#b8d04099';g.fillRect(x+60+i%4*200+i*17%110,y+260-(t*10+i*13)%45,3,3)})),
 D('lift','The Deep Lift',140,54,28,54,'riser','#5080b0',(g,W,H)=>{box(g,0,0,W,H,'#090b10');many(60,W,110,i=>box(g,i,0,10,H,'#2c333d'));many(20,H,96,j=>{box(g,0,j,W,7,'#222830');box(g,30,j+20,26,14,'#b0904066')})},
   (g,x,y,t)=>{const c=y+200+(Math.sin(t*.25)+1)*260;box(g,x+190,y,3,c-y,'#15181d');box(g,x+150,c,84,70,'#262b33');box(g,x+178,c+14,28,20,'#d0b06066')}),
 D('hall','Furnace Hall',80,78,60,30,'shaft','#b05028',(g,W,H)=>many(40,W,220,i=>{box(g,i+40,0,34,H-200,'#2a2220');box(g,i,H-220,120,220,'#33241e');box(g,i+30,H-120,60,70,'#120a08')}),
   (g,x,y,t)=>many(0,4,1,i=>{box(g,x+72+i*220,y+390+Math.sin(t*5+i)*3,56,40,'#d0602866');g.save();g.translate(x+100+i*220,y+150);g.rotate(t*(i&1?-.4:.4));many(0,4,1,k=>{g.rotate(.785);box(g,-40,-5,80,10,'#4a3a30')});g.restore()})),
 D('cradle','The Cradle',0,78,80,30,'gate','#8050a0',(g,W,H)=>{many(0,W,80,i=>box(g,i,0,14,H,'#1a1424'));const m=W/2;box(g,m-150,60,300,H,'#221a30');box(g,m-110,100,220,H-150,'#102018');many(70,H,52,j=>box(g,m-170,j,340,8,'#4a4458'));many(-200,201,50,k=>box(g,m+k,0,6,70,'#5c4468'))},
   (g,x,y,t)=>{const b=Math.max(0,Math.sin(t*1.4))**6;g.fillStyle=`rgba(168,200,96,${.15+b*.3})`;g.beginPath();g.ellipse(x+640,y+270,50+b*6,90+b*8,0,0,7);g.fill()}),
 D('check','Security Checkpoint',168,54,40,18,'obs','#a04040',(g,W,H)=>{box(g,0,0,W,H,'#171a1f');many(60,W,130,i=>{box(g,i,70,80,50,'#3a3e44');box(g,i+5,75,70,40,'#0c1413');box(g,i+100,140,8,140,'#6a7276')});many(0,W,28,i=>box(g,i,40,14,8,'#a8433d'))},
   (g,x,y,t)=>Math.sin(t*3)>0&&box(g,x+300,y+60,10,8,'#ff5a4a'))];
export const DOORS=[[82,29,5,4],[78,47,4,4],[93,23,3,4],[138,23,4,4],[186,29,4,4],[78,71,4,4],[138,71,4,4],[138,102,4,4],[78,102,4,4],[166,65,4,4],[10,71,4,4],[8,47,4,4],
 // interiors
 [2,20,80,13],[12,38,66,13],[2,47,6,4],[96,20,42,7],[190,24,16,9],[14,56,64,19],[2,71,8,4],[82,56,56,19],[142,56,24,50],[82,80,56,26],[2,80,76,26],[170,60,36,9]];
// [x, lower floor row, upper floor row, width]: a shaft with ledges
export const CLIMBS=[[48,33,15,4],[40,51,33,4],[20,75,51,4],[109,75,51,4],[30,106,75,4],[90,106,75,4],[157,75,51,5],[174,69,51,4]];
export const LEDGES=[[102,30,6],[118,30,6],[160,69,6],[30,27,10],[62,27,10],[30,45,12],[58,45,10],[30,69,12],[50,63,12],[66,69,8],[100,69,10],[126,69,8],
 [100,103,8],[110,100,8],[100,97,8],[112,94,14],[130,91,8],[14,103,8],[56,100,8],[62,97,8],[50,94,10],
 ...Array.from({length:16},(_,i)=>[[155,148,142,150][i%4],103-i*3,8])];
const W=(id,x,y,w,h,kind)=>({id,x,y,w,h,[kind]:1});
export const WALLS=[W('medlift',48,15,4,5),W('cradleseal',30,75,4,2,'pulse'),W('memA',40,33,4,3,'pulse'),W('decon',138,23,2,4),W('mess',186,29,2,4,'brk'),W('vaultA',8,47,2,4,'brk'),W('memC',10,71,2,4,'pulse'),
 W('furnace',90,75,4,5),W('memB',79,102,2,4,'pulse'),W('power',157,51,5,5),W('gatelift',174,51,4,9)];
export const PULSE_NODES=[['memA',700,528],['memC',248,1200],['memB',1312,1696]].map(([id,x,y])=>({id,x,y,msg:'The membrane recoils and parts.'}));
// the only other way into The Cradle: a membrane over the Storage shaft
PULSE_NODES.push({id:'cradleseal',x:556,y:1200,msg:'The seal draws back. Below, The Cradle is open.'});
export const NEW_LINKS='ward-med med-riser med-arch arch-quarters arch-storage riser-decon decon-shaft alcove-mess quarters-waste storage-waste shaft-lift waste-lift waste-hall lift-hall hall-cradle storage-cradle lift-check check-gate'.split(' ').map(s=>s.split('-'));
const say=(x,y,text)=>({x,y,text}),rec=(x,y,rec)=>({x,y,rec}),lever=(x,y,lever,msg)=>({x,y,lever,msg});
export const THINGS=[
 lever(880,528,'medlift','A ceiling hatch grinds open toward the ward.'),say(300,528,'Restraints on the bed, buckled. Nobody undid them.'),rec(1100,528,'Chart Ø-7: "Wound closed before suture. Do not tell the subject."'),
 rec(420,816,'Index card: "Projects 1 to 6 discontinued. See Cradle."'),say(700,816,'A desk lamp, a cold mug, a half-written resignation.'),rec(64,816,'Private file: "It is not learning from us. It is remembering."'),
 lever(2170,432,'decon','The far seal unlocks onto the shafts.'),say(1650,432,'Bootprints walk into the showers. None walk out.'),
 say(3100,528,'The kettle is faintly warm.'),rec(3200,528,'Rota scrawl: "Whoever is still here, Thursdays are mine. I will be back."'),
 rec(100,1200,'Sealed label: "Donor material. Source: Ø. Quantity: more than one body allows."'),say(556,1200,'A membrane seals the shaft down to THE CRADLE. It flutters with your heartbeat, as if waiting for a stronger one.'),say(600,1200,'One tank is open from the inside.'),
 say(1500,1200,'Someone has sorted scrap into neat piles, recently.'),rec(2080,1200,'Work order: "Incinerator full. Use the lower one. Do not look in."'),
 lever(1600,1696,'furnace','A service hatch opens up to Waste Processing.'),say(2100,1696,'A bedroll behind the boiler. Still shaped like someone.'),
 rec(640,1696,'Plate on the vessel: "CRADLE. Occupancy: 1." The glass is split.'),say(300,1696,'Chalk tally marks. Hundreds, in a small hand.'),
 lever(3220,1104,'gatelift','A lift hatch opens beneath the Lower Gate.'),rec(2900,1104,'Guard log: "Nothing gets below the Gate. Nothing comes up either. Orders."'),
 say(2400,1696,'Floor indicator: FOUNDATION, level 1. Below it, forty unlit buttons.')];
// [x, floor y, hp, kind]
export const FOES=[[620,528,3,'stalker'],[1000,528,3,'crawler'],[900,816,3,'stalker'],[1900,432,3,'crawler'],[800,1200,3,'crawler'],[1750,1200,3,'stalker'],[1950,1200,3,'crawler'],[1850,1696,4,'stalker'],[1450,1696,3,'crawler'],[500,1696,5],[960,1696,3,'stalker'],[2940,1104,4,'stalker'],[450,1200,4],[800,528,2,'watcher'],[1620,1200,3,'burrower'],[2870,1104,4,'sentinel'],[320,1200,4,'specimen']];
export const STEAM=[{x:1550,y:432,k:'spark',o:.4},{x:1660,y:1200,k:'steam',o:1},{x:1750,y:1696,k:'steam',o:.2},{x:2000,y:1696,k:'spark',o:1.5}];
