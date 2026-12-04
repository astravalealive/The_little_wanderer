"""Build the aligned mallard flight sheet from the game's body/wing poses.

Usage: python generate.py existing_flight_atlas.png output.png
Stage order is liftoff, up, sweep, down, recover, glide, flare, land.
"""
import math
from collections import deque
import sys
from PIL import Image, ImageDraw

CW, CH = 144, 112
AX, AY = 72, 65
SCALE = .49
# Source cel and individually registered centre-of-mass, in the old 224px cell.
POSES = ((6, 96, 129), (22, 98, 143), (10, 103, 127), (16, 102, 104),
         (19, 103, 111), (21, 100, 122), (25, 105, 139), (27, 102, 119))

def extract(src, i):
    box = (i % 8 * 224, i // 8 * 224, i % 8 * 224 + 224, i // 8 * 224 + 224)
    c = src.crop(box)
    # Keep the bird's largest connected body silhouette; discarded blue lines
    # are old detached water FX. The lake renderer supplies splashes.
    eligible = {(x,y) for y in range(224) for x in range(224) if c.getpixel((x,y))[3] > 40}
    groups = []
    while eligible:
        q = deque([eligible.pop()])
        g = set(q)
        while q:
            x,y = q.popleft()
            for k in ((x-1,y),(x+1,y),(x,y-1),(x,y+1)):
                if k in eligible:
                    eligible.remove(k)
                    g.add(k)
                    q.append(k)
        groups.append(g)
    core = max(groups,key=len)
    birds = set(core)
    for x,y in core:
        birds.update(((x-1,y),(x+1,y),(x,y-1),(x,y+1)))
    result = Image.new('RGBA',c.size)
    for x,y in birds:
        if x < 0 or y < 0 or x >= 224 or y >= 224:
            continue
        r,g,b,a = c.getpixel((x,y))
        # The touchdown pose retains one tiny attached water fleck, under the feet.
        if i==27 and y>=161 and b>r+9 and g>r+8:
            continue
        result.putpixel((x,y),(r,g,b,a))
    return result

def mix(a,b,t):
    return tuple(round(x+(y-x)*t) for x,y in zip(a,b))

def lerp_ramp(stops, t):
    if t <= stops[0][0]:
        return stops[0][1]
    for (x,c),(y,d) in zip(stops,stops[1:]):
        if t<=y:
            return mix(c,d,(t-x)/(y-x))
    return stops[-1][1]

def paint_hen(cel, ax, ay):
    # Painted plumage distinct from drake: russet breast, multi-tone scalloped
    # flanks, pale face/chin, dark eye stripe and crown, slate-orange bill,
    # blue speculum retained between the cream wing bars.
    good = lambda r,g,b,a: a>200 and g>r+14 and g>b+6
    greens = [(x,y) for y in range(224) for x in range(224) if good(*cel.getpixel((x,y)))]
    assert greens
    lx=min(x for x,y in greens); hx=max(x for x,y in greens)
    ly=min(y for x,y in greens); hy=max(y for x,y in greens)
    width=hx-lx; height=hy-ly
    eye = min(((x,y) for y in range(ly+int(height*.14),ly+int(height*.51))
               for x in range(lx+int(width*.46),lx+int(width*.89))),key=lambda p: sum(cel.getpixel(p)[:3]))
    out=Image.new('RGBA',cel.size)
    for y in range(224):
        for x in range(224):
            r,g,b,a=cel.getpixel((x,y))
            if a == 0: continue
            light=.25*r+.58*g+.17*b
            chroma=max(r,g,b)-min(r,g,b)
            if b>r*1.27 and b>g*1.11 and chroma>28:
                rgb=mix((25,36,61),(79,129,186),max(0,min(1,(b-30)/210)))
            elif good(r,g,b,a) or lx-3<=x<=hx and ly<=y<=hy and chroma<21 and light>95:
                u=(x-lx)/max(1,width); v=(y-ly)/max(1,height)
                stripe=abs(y-eye[1]-.30*(eye[0]-x))<3.4 and u>.02 and v<.61
                chinline=abs(y-eye[1]-9-.32*(eye[0]-x))<2.1 and .12<u<.9
                lum=max(0,min(1,(light-20)/145))
                dark=(52,38,30)
                tawny=(213,174,122)
                rgb=mix(dark,tawny,lum)
                if v<.19+.07*math.sin(u*5):
                    rgb=mix(rgb,(79,55,39),.53)
                elif stripe:
                    rgb=mix(rgb,(57,38,30),.74)
                elif chinline:
                    rgb=mix(rgb,(221,180,124),.55)
                elif u>.49 and .30<v<.79:
                    rgb=mix(rgb,(206,165,108),.19)
            elif lx-8<x<lx+width*.56 and hy-4<y<hy+13 and chroma<47 and light>120:
                # Paint over the drake's white neck ring with ordinary hen feathers.
                rgb=mix((101,76,54),(156,118,77),min(1,(light-120)/110))
            elif x>hx-6 and ly<y<hy+7 and r>g+15 and g>b*1.36 and r>110:
                # Orange edge with a dark saddle; not a second yellow drake bill.
                dx=x-hx; yy=(y-(ly+height*.47))
                rgb=mix((96,64,48),(201,132,73),max(0,min(1,(light-20)/200)))
                if yy<.15*dx+3:
                    rgb=mix(rgb,(73,63,54),.68)
            elif (r>g+22 and g>b+20 and y>ay+17 and light>65):
                rgb=mix((104,66,47),(206,136,73),max(0,min(1,light/196)))
            else:
                # Body/wing remap keeps original shade modelling. Soft crescent
                # feather markings follow the flute of the lower flank, not wings.
                rgb=lerp_ramp(((0,(25,24,20)), (56,(59,45,36)), (111,(104,78,53)),
                    (172,(154,123,87)), (219,(196,166,119)), (255,(222,198,148))),light)
                is_flank=(ax-39<x<ax+42 and ay-5<y<ay+32 and 98<light<225 and r>=g>=b)
                if is_flank:
                    u=(x-ax)/9; v=(y-ay)/6.5
                    bend=.52*(math.cos((u+(int(v)&1)*.5)*math.tau)+1)
                    t=(v+bend*.8) % 1
                    if .4<t<.64:
                        rgb=mix(rgb,(88,62,43),.22)
                    elif .14<t<.32:
                        rgb=mix(rgb,(211,174,124),.15)
            out.putpixel((x,y),(*rgb,a))
    return out

def place(dst, cel, col, row, ax, ay):
    native=round(224*(SCALE if row==0 else SCALE*.975))
    sprite=cel.resize((native,native),Image.Resampling.LANCZOS)
    lw=round(ax*sprite.width/224)
    lh=round(ay*sprite.height/224)
    stage=Image.new('RGBA',(CW,CH))
    stage.alpha_composite(sprite,(AX-lw,AY-lh))
    # Shader-free anti-fringe: keep only useful opacity at the cell's perimeter.
    pix=stage.load()
    for y in range(CH):
        for x in range(CW):
            if pix[x,y][3]<12: pix[x,y]=(0,0,0,0)
    assert stage.getbbox()[0]>3 and stage.getbbox()[1]>3 and stage.getbbox()[2]<CW-3 and stage.getbbox()[3]<CH-3,stage.getbbox()
    dst.alpha_composite(stage,(col*CW,row*CH))
    return stage

if __name__=="__main__":
    src=Image.open(sys.argv[1]).convert('RGBA')
    dst=Image.new('RGBA',(CW*8,CH*2))
    for n,(i,ax,ay) in enumerate(POSES):
        c=extract(src,i)
        place(dst,c,n,0,ax,ay)
        place(dst,paint_hen(c,ax,ay),n,1,ax,ay)
    dst.save(sys.argv[2],optimize=True)
    if len(sys.argv)>3:
        bg=Image.new('RGB',dst.size,'#5b9192')
        bg.paste(dst,mask=dst.getchannel('A'))
        d=ImageDraw.Draw(bg)
        for n in range(8):
            d.text((n*CW+4,3),str(n),fill='#e9e1c4')
            d.text((n*CW+4,CH+3),str(n),fill='#e9e1c4')
        bg.save(sys.argv[3])
