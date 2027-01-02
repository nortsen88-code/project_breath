# New enemy sheets, 32px frames: idle, idle, windup, strike, recover, hurt, remains
from PIL import Image, ImageDraw
OUT=(21,19,26,255);M='#596068';D='#30353c';L='#8f979c';P='#7a5a8c';B='#b090c0';I='#c9c3ac';S='#6f6d66';E='#c4f070';R='#ff5a4a'
def sheet(n,h,fn):
    s=Image.new('RGBA',(224,h))
    for f in range(7):
        im=Image.new('RGBA',(32,h));fn(ImageDraw.Draw(im),f);px=im.load();o=im.copy()
        for y in range(h):
            for x in range(32):
                if not px[x,y][3] and any(0<=x+i<32 and 0<=y+j<h and px[x+i,y+j][3] for i,j in((1,0),(-1,0),(0,1),(0,-1))):o.putpixel((x,y),OUT)
        s.paste(o,(f*32,0))
    s.save(f'assets/enemy/{n}.png')
def sentinel(d,f):  # security post: tripod, boxed lens head
    d.line([16,22,7,30],fill=D,width=2);d.line([16,22,25,30],fill=D,width=2);d.rectangle([14,14,18,27],fill=M)
    if f==6:d.polygon([(6,29),(12,23),(24,27),(22,30)],fill=D);d.point((19,27),S);return
    y=(5,6,4,4,7,5)[f];x=(0,0,0,-2,0,-3)[f]
    d.rectangle([9+x,y,23+x,y+9],fill=M);d.line([10+x,y+1,22+x,y+1],fill=L);d.rectangle([23+x,y+3,26+x,y+7],fill=D)
    d.rectangle([24+x,y+4,25+x,y+6],fill=(E,E,R,'#ffffff',S,S)[f]);d.line([12+x,y-3,12+x,y],fill=L);d.point((12+x,y-3),R)
def burrower(d,f):  # segmented digger with split jaws
    if f<3:
        d.ellipse([8-f,22,24+f,29],fill='#4a443c')
        for i in range(f+1):d.point((11+i*5,20-(i+f)%3),S)
        if f:d.point((16,21),E)
        return
    if f==6:
        for x in(6,13,20):d.ellipse([x,23,x+7,27],fill=S)
        return
    top=(3,11,8)[f-3]
    for i,y in enumerate(range(top+7,26,5)):d.ellipse([9+i,y,22-i,y+7],fill=(I,S)[i%2])
    g=(7,4,2)[f-3];d.polygon([(11,top+9),(14-g,top),(16,top+7)],fill=P);d.polygon([(21,top+9),(18+g,top),(16,top+7)],fill=P);d.point((16,top+6),E)
    d.ellipse([6,25,26,29],fill='#4a443c')
def watcher(d,f):  # rooted stalk with one lidded eye
    for x in(6,11,22,26):d.line([16,27,x,30],fill=P)
    if f==6:d.line([16,27,22,28,27,29],fill=P,width=2);d.ellipse([24,26,29,30],fill=S);return
    y=(9,8,6,5,19,11)[f];d.line([16,29,(12,20,14,16,17,12)[f],(y+30)//2,16,y+6],fill=P,width=3)
    d.ellipse([9,y-6,23,y+7],fill=P);d.ellipse([11,y-4,14,y-1],fill=B)
    o=(1,2,4,5,0,0)[f]
    if o:d.ellipse([14,y-o,23,y+o],fill=I);d.ellipse([19,y-min(o,2),22,y+min(o,2)],fill=R if f==3 else E)
    else:d.line([14,y,22,y],fill=OUT)
sheet('sentinel',32,sentinel);sheet('burrower',30,burrower);sheet('watcher',32,watcher)
def specimen(d,f):  # echo organism: split oval head, thin legs, one long blade arm
    if f==6:d.ellipse([5,25,17,30],fill=I);d.line([11,28,21,29],fill=E);d.line([18,28,29,27],fill=S,width=2);return
    x=(0,0,-2,2,-1,-3)[f];s=(3,-3,1,4,2,-2)[f]
    for foot,c in((16-s,S),(16+s,I)):d.line([15+x//2,21,foot,25,foot+1,30],fill=c,width=2)
    d.polygon([(13+x,12),(19+x,13),(17,22),(14,22)],fill=S)
    d.ellipse([10+x,1,23+x,13],fill=I);d.line([17+x,2,15+x,7,18+x,12],fill=E if f in(2,3) else P);d.point((20+x,6),OUT)
    hand=[(21,24),(20,24),(7,2),(31,16),(27,26),(6,20)][f]
    d.line([18+x,15,(18+x+hand[0])//2,(15+hand[1])//2+3,*hand],fill=I,width=2);d.line([*hand,min(31,hand[0]+3),hand[1]+4],fill=B)
sheet('specimen',32,specimen)
