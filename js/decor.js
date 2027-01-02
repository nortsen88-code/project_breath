// Hand-placed background dressing per region: "prop x y", in background-layer pixels.
const D={
ward:'tank 150 160;tank 182 160;glass 330 118;lamp 420 70;crack 520 52;vent 590 60;tank 660 160;console 760 188;glass 900 122;growth 990 192;tank 1060 160;lamp 1130 70',
obs:'console 60 188;console 104 188;glass 190 70;machine 330 168;vent 420 40;console 520 188;pipes 610 40;lamp 650 62;console 700 188;glass 780 66;crack 880 40',
shaft:'pipes 60 0;pipes 60 96;pipes 60 192;machine 130 200;vent 300 150;pipes 380 250;pipes 380 346;machine 120 420;arc 250 380;vent 150 560;pipes 300 520;lamp 330 600;machine 240 690;growth 350 760;crack 100 730',
quarters:'locker 90 168;locker 124 168;locker 300 168;crack 400 60;vent 470 50;locker 560 168;locker 594 168;lamp 700 90;locker 780 168',
riser:'pipes 30 20;pipes 30 116;pipes 106 60;pipes 106 156;vent 66 80;machine 54 180;lamp 80 50;arc 60 140',
alcove:'tank 70 160;growth 120 192;tank 160 160;growth 200 40;crack 40 60;console 240 188;growth 262 176;lamp 150 60',
gate:'machine 30 168;pipes 110 30;pipes 110 126;lamp 160 50;machine 220 168;vent 320 40;pipes 400 30;pipes 400 126;lamp 450 50;arc 520 90;machine 540 168'};
export const DECOR=Object.fromEntries(Object.entries(D).map(([k,v])=>[k,v.split(';').map(s=>{const[n,x,y]=s.split(' ');return{n,x:+x,y:+y}})]));
export function bake(g,art,id){for(const d of DECOR[id]){const i=art['props/'+d.n];if(i&&d.n!=='growth')g.drawImage(i,d.x,d.y)}}
const px=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w,h)};
export function animate(g,art,id,ox,oy,t,on){ // on: facility power; without it screens and rotors are dead
  for(const d of DECOR[id]){
    const x=ox+d.x,y=oy+d.y,k=d.x*7+d.y;
    if(d.n==='vent')g.drawImage(art['props/fan'],(((on?t*9:0)+k)%4|0)*24,0,24,24,x+2,y+2,24,24);
    if(d.n==='growth'){const s=Math.sin(t*2+k)>.4?1:0;g.drawImage(art['props/growth'],x-s,y-s,32+s*2,24+s)}
    if(on&&d.n==='console'&&Math.sin(t*23+k)<.96)for(let i=0;i<12;i++){px(g,'#8fd070',x+6+i,y+8+Math.round(Math.sin(i+t*6+k)*3),1,1);px(g,'#4f8a70',x+23,y+4+i%5*2,2+(i*5+(t*3|0))%9,1)}
    if(d.n==='machine'){const a=(on?t*2:0)+k;for(let i=0;i<4;i++){const b=a+i*Math.PI/2;for(let r=2;r<11;r+=2)px(g,'#8a745c',x+17+Math.cos(b)*r,y+27+Math.sin(b)*r,2,2)}px(g,on&&(t*2+k)%2<1?'#c4f070':'#3f5a36',x+42,y+38,3,2)}
    if(d.n==='lamp'){const on=Math.sin(t*3+k)>0;px(g,'#17151c',x,y,8,7);px(g,on?'#e0524a':'#58272a',x+2,y+2,4,3);if(on)px(g,'#e0524a28',x-5,y-4,18,15)}
    if(d.n==='arc'&&(t+k)%3.7<.18){let ay=y;for(let i=0;i<14;i++){px(g,'#e8f4b0',x+i*2,ay,2,2);ay+=Math.random()*6-3|0}}
  }
}
export function fog(g,art,id,w,h,cx,t){
  if(!['ward','shaft','alcove','gate','riser'].includes(id))return;
  for(let x=-(((cx*.6+t*7)%96)+96)%96;x<w;x+=96)g.drawImage(art['props/fog'],x|0,h-56);
}
