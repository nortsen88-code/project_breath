# Regenerates every PNG in assets/. Run from the project root.
import random,math
from PIL import Image,ImageDraw
O,I,S,G,E,P=('#17151c','#ddd6c4','#8f8c88','#5d5a60','#c4f070','#7a5a8c')
def new(w,h):
    im=Image.new('RGBA',(w,h));return im,ImageDraw.Draw(im)
def outline(im):
    a=im.copy();p=a.load();q=im.load();w,h=im.size
    for y in range(h):
        for x in range(w):
            if not p[x,y][3] and any(0<=x+i<w and 0<=y+j<h and p[x+i,y+j][3] for i,j in((1,0),(-1,0),(0,1),(0,-1))):q[x,y]=(23,21,28,255)
    return im
def body(f1=(-3,0),f2=(3,0),h1=(6,9),h2=(-5,11),drop=0,lean=0,br=0,head=(0,0),organ=0,flex=0):
    im,d=new(56,32);c=28;hip=(c,20+drop);sh=(c+lean,12+drop-br)
    def limb(a,b,bend,col):
        m=((a[0]+b[0])/2+bend,(a[1]+b[1])/2);d.line([a,m,b],fill=col,width=2)
    limb(sh,(sh[0]+h2[0],sh[1]+h2[1]),-2,G)
    limb(hip,(c+f2[0],30+f2[1]),2,S)
    d.polygon([(sh[0]-4,sh[1]),(sh[0]+3,sh[1]),(hip[0]+2,hip[1]+1),(hip[0]-2,hip[1]+1)],fill=I)
    for k in(2,4,6):d.point((sh[0]+1,sh[1]+k),S);d.point((sh[0]+2,sh[1]+k),S)
    for k in(0,3,6):d.point((sh[0]-5,sh[1]+k),S)          # spine nodes
    d.ellipse([sh[0]-5,sh[1]-2,sh[0]-1,sh[1]+2],fill=P)   # shoulder growth
    limb(hip,(c+f1[0],30+f1[1]),2,I)
    if br:d.ellipse([sh[0]-6,sh[1]-2,sh[0]-1,sh[1]+2],fill=P);d.point((sh[0]+3,sh[1]+2),I)
    x,y=sh[0]+1+head[0],sh[1]-6+head[1]
    d.ellipse([x-4,y-4,x+3,y+4],fill=I);d.line([x-4,y-1,x-4,y+2],fill=S);d.point((x+2,y),E);d.point((x,y+1),G)
    limb(sh,(sh[0]+h1[0],sh[1]+h1[1]),-1,I)
    d.point((sh[0]+h1[0]+1,sh[1]+h1[1]+1),S)              # long finger
    if flex:d.point((sh[0]+h1[0]+1+flex,sh[1]+h1[1]),I);d.point((sh[0]-5-flex//2,sh[1]-1),P)
    if organ:  # chest organ with uneven veins
        ox,oy=sh[0],sh[1]+3
        if organ>1:d.line([ox,oy,ox-3,oy-2,ox-5,oy-1],fill=E);d.line([ox,oy,ox+1,oy+4],fill=E)
        if organ>2:d.line([ox,oy,ox+3,oy-3],fill=E);d.line([ox+1,oy+4,ox-1,oy+7],fill=E)
        r=(0,1,1,2)[organ];d.ellipse([ox-r,oy-r,ox+r,oy+r],fill=E if organ>1 else '#9bb05a')
        if organ>2:d.rectangle([ox,oy-1,ox+1,oy],fill='#f4ffe0')
    return outline(im)
def sheet(n,frames):
    im,_=new(56*len(frames),32)
    for i,f in enumerate(frames):im.paste(f,(i*56,0))
    im.save(f'assets/player/{n}.png')
def gait(n,stride,lift,lean,drop):
    out=[]
    for i in range(n):
        a=i/n*math.tau;s,c=math.sin(a),math.cos(a)
        out.append(body((round(stride*s),-max(0,round(lift*c))),(round(-stride*s),-max(0,round(-lift*c))),(round(-stride*s)+2,9),(round(stride*s)-2,10),drop+(i%3==0),lean))
    return out
sheet('idle',[body(br=b,h1=(6,9+b),h2=(-5,11+h)) for b,h in((0,0),(0,0),(1,0),(1,1),(1,0),(0,0))])
sheet('twitch',[body(head=(0,1)),body(head=(-1,1),flex=1),body(head=(-1,1),flex=2,br=1,organ=1),body(head=(1,0),flex=1,br=1),body(head=(1,0),flex=2),body()])
sheet('start',[body((-2,0),(3,0),(3,10),(-4,10),2,2),body((5,-1),(-5,0),(-1,10),(1,9),1,4)])
sheet('stop',[body((7,0),(-3,0),(9,6),(3,8),2,-3),body((5,0),(-3,0),(8,8),(-2,10),2,-1,head=(1,0)),body((3,0),(-3,0),drop=1,br=1,head=(1,1))])
sheet('walk',gait(6,5,2,1,0));sheet('run',gait(6,8,5,4,1))
sheet('jump',[body((-1,0),(0,0),(2,11),(-2,12),-1,1,head=(1,0)),body((-2,-2),(4,-5),(7,2),(-6,6),-1,2),body((-1,-5),(4,-6),(6,0),(-7,4),0,1),body((-4,-6),(3,-5),(9,3),(-9,2),0,1,br=1,head=(0,1))])
sheet('fall',[body((-3,-3),(4,-2),(7,-2),(-7,0)),body((-4,0),(5,-2),(6,-6),(-6,-5))])
sheet('land',[body((-6,0),(6,0),(8,9),(-8,9),5,2,head=(1,2)),body((-5,0),(5,0),(7,9),(-7,10),3,1,head=(0,1)),body((-3,0),(3,0),drop=1,br=1)])
sheet('attack',[body((-3,0),(4,0),(-9,-2),(5,8),1,-3,head=(-1,0)),body((5,0),(-5,0),(13,0),(-7,6),1,4,flex=2),body((5,0),(-5,0),(13,5),(-7,8),2,4,flex=1),body((5,0),(-4,0),(9,10),(-6,9),2,3),body((3,0),(-3,0),(8,9),(-5,10),1,1)])
# upward swing: wind low, sweep overhead
sheet('attackup',[body((-3,0),(4,0),(-6,8),(5,8),2,-1),body((-3,0),(3,0),(5,-11),(-7,7),0,1,head=(-1,0),flex=1),body((-3,0),(3,0),(2,-12),(-7,8),-1,0,head=(-1,0),flex=2),body((-3,0),(3,0),(-6,-9),(-6,9),0,-1),body((-3,0),(3,0),(6,3),(-5,10),1,0)])
# downward strike: legs tucked, arm driven below the feet
sheet('attackdown',[body((-4,-6),(3,-7),(-5,-6),(-8,3),0,1),body((-6,-7),(2,-9),(5,17),(-8,-2),0,3,head=(0,1),flex=1),body((-6,-7),(2,-9),(3,18),(-9,0),0,2,head=(0,1),flex=2),body((-5,-6),(3,-7),(9,11),(-8,2),0,2),body((-3,-4),(4,-5),(8,6),(-7,6),0,1)])
sheet('charge',[body((-4,0),(4,0),(3,7),(-3,8),1,1,head=(0,1),organ=1),body((-5,0),(5,0),(2,5),(-1,7),2,2,head=(1,2),organ=2),body((-5,0),(5,0),(3,4),(0,6),3,2,head=(1,3),organ=2,br=1),body((-5,0),(5,0),(3,3),(0,4),3,3,head=(1,3),organ=3,flex=1)])
sheet('release',[body((-6,0),(6,0),(-9,1),(-11,4),0,-4,br=1,head=(-2,-1),organ=3,flex=2),body((-5,0),(5,0),(-8,5),(-9,7),0,-2,head=(-1,0),organ=2,flex=1),body((-3,0),(3,0),drop=1,organ=1)])
sheet('hurt',[body((-1,0),(5,-2),(-6,-3),(-8,3),0,-4,head=(-2,1),flex=2),body((-2,0),(5,0),(-4,0),(-7,6),1,-3,head=(-1,1)),body((-2,0),(4,0),(3,9),(-6,9),2,-1,head=(0,1))])
def fallen(a):
    im=body((-1,0),(2,0),(3,11),(-3,12),int(a/30)).rotate(a,Image.NEAREST,center=(28,30),translate=(0,-round(4*a/90)));return im
sheet('death',[body((-2,0),(5,0),(-7,-2),(-9,4),0,-4,head=(-2,-1),organ=2,flex=2),body((-3,0),(3,0),(2,6),(-2,8),3,2,head=(1,3),organ=1)]+[fallen(a) for a in(0,10,28,52,78,90)])

# tiles: 16 edge masks across (1 up,2 down,4 left,8 right open), 4 variants down, platforms on row 5
TS={'ward':('#a9a596','#6f6d66','#e3ddcb','#8fae5a'),'obs':('#3c5258','#233338','#86a4a6','#c4f070'),
'shaft':('#4a4038','#2a2420','#8a745c','#c08040'),'quarters':('#6a4c36','#3e2c20','#b8905c','#a05040'),
'riser':('#3a434f','#222831','#78879a','#c0a040'),'alcove':('#352a40','#1e1826','#6b5480','#a8c860'),'gate':('#2c2736','#16131d','#6a5c7c','#b09040')}
for n,(base,dk,lt,ac) in TS.items():
    r=random.Random(n);im,_=new(256,80)
    for v in range(4):
        for m in range(16):
            t,d=new(16,16);d.rectangle([0,0,15,15],fill=base if m else dk)
            for _i in range(14):d.point((r.randrange(16),r.randrange(16)),dk if r.random()<.7 else lt)
            if n=='quarters':
                for y in(5,11):d.line([0,y,15,y],fill=dk)
                d.line([3+v*3,0,3+v*3,4],fill=dk)
            elif n=='gate':
                d.line([0,15 if v%2 else 7,15,15 if v%2 else 7],fill='#08070a');d.line([(v*5)%16,0,(v*5)%16,7],fill='#08070a')
            else:
                if v!=1:d.line([15,0,15,15],fill=dk)
                if v!=2:d.line([0,15,15,15],fill=dk)
                if n in('shaft','riser','obs'):
                    for q in((2,2),(12,2),(2,12)):d.point(q,lt)
            if v==3:
                if n=='alcove' or r.random()<.25:d.line([2,14,6,9,5,6,10,3],fill=P);d.ellipse([9,2,12,5],fill=ac if n=='alcove' else P)
                else:d.line([4,2,7,7,6,9,11,13],fill=dk)
            if m&1:
                d.rectangle([0,0,15,1],fill=lt);d.line([0,3,15,3],fill=dk)
                if n in('shaft','riser','gate'):
                    for x in range(v,16,5):d.line([x,2,x+1,2],fill=ac)
            if m&2:d.rectangle([0,14,15,15],fill='#0c0b10')
            if m&4:d.line([0,0,0,15],fill=lt)
            if m&8:d.line([15,0,15,15],fill='#0c0b10')
            im.paste(t,(m*16,v*16))
    d=ImageDraw.Draw(im)
    for v in range(4):
        x=v*16;d.rectangle([x,64,x+15,67],fill=base);d.line([x,64,x+15,64],fill=lt)
        for k in range(2+v%2,16,5):d.line([x+k,68,x+k,69],fill=dk)
    im.save(f'assets/tiles/{n}.png')

def prop(n,w,h,fn):
    im,d=new(w,h);fn(d);im.save(f'assets/props/{n}.png')
def R(d,x,y,w,h,c,hi=None):
    d.rectangle([x,y,x+w-1,y+h-1],fill=c,outline=O)
    if hi:d.line([x+1,y+1,x+w-2,y+1],fill=hi)
def tank(d):
    R(d,0,0,28,8,S,I);R(d,0,48,28,8,S,I);R(d,3,8,22,40,'#1c3a34')
    d.ellipse([9,18,18,27],fill='#4e6e52');d.line([13,26,12,38,15,43],fill='#4e6e52',width=3)
    d.line([6,10,6,45],fill='#9cc8c0');d.line([16,8,20,17,17,22,23,31],fill=I)
    for y in(12,30,39):d.point((20,y),E)
def glass(d):
    R(d,0,0,64,44,G,S);R(d,3,3,58,38,'#102428')
    for x in(22,42):R(d,x,3,2,38,G)
    for x in(7,27,47):d.line([x,34,x+10,8],fill='#4f7a80')
    d.line([44,6,50,17,47,22,58,30],fill=I);d.line([50,17,58,14],fill=I)
def vent(d):
    R(d,0,0,28,28,G,S);d.ellipse([2,2,25,25],fill=O)
    for q in((2,2),(25,2),(2,25),(25,25)):d.point(q,I)
def pipes(d):
    for x,w,c,h in((1,9,'#5a4c40','#a08868'),(13,6,'#46525a','#8aa0a8')):
        R(d,x,-1,w,98,c);d.line([x+2,0,x+2,95],fill=h)
        for y in(14,62):R(d,x-1,y,w+2,6,G,S)
    d.ellipse([10,36,22,48],outline='#a05040',width=2);d.line([16,37,16,47],fill='#a05040')
def console(d):
    R(d,2,0,36,18,G,S);R(d,5,3,14,11,'#0c1a14');R(d,22,3,13,11,'#0c1a14');R(d,0,18,40,4,S,I);R(d,4,22,32,6,'#393d42')
    for x in range(8,32,4):d.point((x,20),E)
def machine(d):
    R(d,0,8,56,40,'#3c3a40',S);R(d,6,0,12,9,G);R(d,34,2,16,7,G)
    d.ellipse([6,16,30,40],fill=O,outline=S)
    for y in range(16,34,4):d.line([36,y,50,y],fill=O)
    for x in range(2,54,8):d.line([x,46,x+4,42],fill='#c0a040',width=2)
def growth(d):
    for x,y,r in((9,16,8),(20,13,9),(27,19,5),(15,9,4)):d.ellipse([x-r,y-r,x+r,y+r],fill='#4e3a5c');d.ellipse([x-r+2,y-r+1,x,y-1],fill=P)
    for x,y in((9,14),(21,10),(25,18)):d.rectangle([x,y,x+1,y+1],fill=E)
    for x in(4,13,23):d.line([x,18,x-3,23],fill='#4e3a5c')
def crack(d):
    d.polygon([(2,5),(14,2),(29,9),(25,24),(12,29),(5,18)],fill='#0c0b10',outline=G)
    for x,y in((8,6),(15,4),(22,9)):d.line([x,y,x-2,y+12,x+3,y+25],fill='#a05040' if x==15 else S)
def locker(d):
    R(d,0,0,32,48,'#5a4636','#9a7a58')
    R(d,3,4,12,40,'#2a1e18');d.polygon([(6,8),(12,8),(13,28),(5,28)],fill='#5a7078');R(d,17,4,12,40,'#6a5442','#a88a66')
    R(d,19,10,7,8,'#c8bca0');d.point((22,13),O);R(d,5,36,8,7,'#a05040');d.point((19,26),I)
def door(d):
    R(d,0,0,16,64,'#656a70','#a8acb0')
    for y in range(6,60,14):R(d,2,y,12,10,'#4a4e54','#848a90')
    R(d,6,28,4,8,'#c23b3b')
def cable(d):
    d.line([4,0,5,20,9,31,8,40],fill='#050607',width=2);d.line([4,0,16,18,21,16,23,0],fill='#050607',width=2);R(d,6,38,6,8,'#050607')
for n,w,h in(('tank',28,56),('glass',64,44),('vent',28,28),('pipes',24,96),('console',40,28),('machine',56,48),('growth',32,24),('crack',32,32),('locker',32,48),('door',16,64),('cable',24,48)):prop(n,w,h,globals()[n])
def fan(d):
    for f in range(4):
        x=f*24
        for k in range(4):
            a=f*math.pi/8+k*math.pi/2;d.polygon([(x+12,12),(x+12+10*math.cos(a),12+10*math.sin(a)),(x+12+10*math.cos(a+.6),12+10*math.sin(a+.6))],fill=S)
        d.ellipse([x+9,9,x+14,14],fill=G)
prop('fan',96,24,fan)
def fog(d):
    r=random.Random(3)
    for _ in range(420):
        x,y=r.randrange(96),int(r.triangular(0,31,20));d.line([x,y,x+2,y],fill=(190,200,190,38))
prop('fog',96,32,fog)

# enemies, facing right. frames: walk, walk, windup, strike, recover, hurt
def foe(n,h,fn):
    im,_=new(192,h)
    for f in range(6):
        c,d=new(32,h);fn(d,f);im.paste(outline(c),(f*32,0))
    im.save(f'assets/enemy/{n}.png')
def stalker(d,f):   # tall restraint-hooded orderly with over-long arms
    s=(3,-3,1,5,2,-2)[f];lean=(0,0,-3,4,2,-4)[f];x=16+lean
    for foot,c in((16-s,G),(16+s,S)):d.line([16,27,(16+foot)//2+2,33,foot,38],fill=c,width=2)
    d.polygon([(x-4,13),(x+4,13),(18,28),(13,28)],fill='#6f6d66')
    d.rectangle([x-3,3,x+3,11],fill=I);d.line([x-3,6,x+3,6],fill=S);d.rectangle([x+1,8,x+2,9],fill='#ff6a5a' if f in(2,3) else P)
    hand=((x+5,30),(x+3,31),(x-9,2),(x+13,22),(x+9,34),(x-6,27))[f]
    d.line([x+2,15,(x+hand[0])//2+3,(15+hand[1])//2,*hand],fill=I,width=2);d.line([*hand,hand[0]+2,hand[1]+3],fill=S)
def crawler(d,f):   # low many-legged culture with a swollen sac
    y=(12,12,15,8,14,11)[f]
    for i,x in enumerate((7,12,19,24)):
        k=(i+f)%2*3;d.line([x,y+2,x+(-5 if x<16 else 5),y-2+k,x+(-7 if x<16 else 7)+k,y+9 if f==3 else 22],fill=S)
    d.ellipse([5,y-5,19,y+6],fill=P);d.ellipse([7,y-4,12,y],fill='#b090c0')
    d.ellipse([17,y-2,27,y+6],fill=I);d.point((24,y+1),E);d.point((22,y+3),E)
    if f in(2,3):d.line([27,y+2,30,y-1],fill=I);d.line([27,y+5,30,y+8],fill=I)
foe('stalker',40,stalker);foe('crawler',24,crawler)
