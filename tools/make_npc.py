# Foundation NPC sheet: 6 people x 2 idle frames, 24x32 each, facing right.
from PIL import Image, ImageDraw
OUT=(21,19,26,255)
# coat, trousers, skin, hair
P=[('#b9bfb4','#3b4148','#c99c7c','#8a8580'),  # Vale: stained lab coat
   ('#6d5560','#2f2a33','#a9775a','#2a2022'),  # Marsh: cardigan
   ('#34404f','#222833','#8d6248','#17151c'),  # Reyes: armour
   ('#9a7a34','#4a4030','#c8997a','#5a3a28'),  # Kessler: work overalls
   ('#58664a','#33302a','#b98a68','#6a6a66'),  # Ortiz: patched jacket
   ('#c9c8b4','#c9c8b4','#d5d6c0',None)]       # the Sorter: pale, crouched
sheet=Image.new('RGBA',(48,32*6))
for n,(coat,leg,skin,hair) in enumerate(P):
    for f in range(2):
        im=Image.new('RGBA',(24,32));d=ImageDraw.Draw(im);r=lambda x,y,w,h,c:d.rectangle([x,y,x+w-1,y+h-1],fill=c)
        if n==5:
            r(6,21+f,11,7,coat);r(13,16+f,7,7,skin);r(17,19+f,1,1,'#17151c');r(7,27,3,4,leg);r(14,27,3,4,leg);r(17,23+f,3,8-f,skin);r(6,20+f,5,4,'#7a5a8c');r(8,21+f,1,1,'#c4f070')
        else:
            b=f;r(9,21,3,10,leg);r(13,21,3,10,leg);r(8,11+b,9,12-b,coat);r(9,4+b,7,7,skin);r(9,3+b,7,3,hair);r(9,5+b,2,4,hair);r(14,7+b,1,1,'#17151c');r(11,13+b,3,8,coat);r(11,13+b,1,8,'#00000055');r(12,21,2,2,skin)
            if n==0:r(8,21,9,5,coat);r(13,7+b,3,1,'#6fb8a8')
            if n==1:r(13,6+b,3,2,'#d8d2c2');r(14,15+b,5,7,'#8a7a5c')
            if n==2:r(8,2+b,9,3,'#222c3a');r(8,13+b,9,5,'#1b222c');r(15,14+b,2,2,'#a8433d');r(5,20+b,12,2,'#17151c')
            if n==3:r(8,3+b,9,2,'#d0a030');r(8,19,9,2,'#2a2420');r(17,22,4,4,'#a8433d')
            if n==4:r(4,11+b,5,11,'#5a4a34');r(10,10+b,6,2,'#a05040');r(15,16+b,2,2,'#c4a060')
        px=im.load();o=im.copy()
        for y in range(32):
            for x in range(24):
                if not px[x,y][3] and any(0<=x+i<24 and 0<=y+j<32 and px[x+i,y+j][3] for i,j in((1,0),(-1,0),(0,1),(0,-1))):o.putpixel((x,y),OUT)
        sheet.paste(o,(f*24,n*32))
import os;os.makedirs('assets/npc',exist_ok=True);sheet.save('assets/npc/npcs.png')
