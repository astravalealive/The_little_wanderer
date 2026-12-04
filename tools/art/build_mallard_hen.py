"""Original, deterministic pixel-art mallard hen. Run with Python, Pillow and Inkscape."""
import math
from io import BytesIO
from pathlib import Path
import sys
import subprocess
from PIL import Image

W,H=112,88
TAU=math.tau
def draw(row, frame):
    out=[]
    def p(d,c,stroke='',width=1,op=1):
        out.append(f'<path d="{d}" fill="{c}" stroke="{stroke or "none"}" stroke-width="{width}" stroke-linejoin="round" stroke-linecap="round" opacity="{op}"/>')
    def e(x,y,rx,ry,c,op=1):
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{c}" opacity="{op}"/>')
    def group(t='',extra=''):
        out.append(f'<g transform="{t}" {extra}>')
    def end():out.append('</g>')
    swim=row>=2
    a=frame/8*TAU
    lift=(0 if swim else (-5.5+.7*math.sin(a) if row==1 else -4.5))
    # Dabbling increasingly folds the neck forward until its bill breaks the water.
    tip=([0,0,0,0,0,0,0,0] if row!=4 else [0,.20,.61,1,1,.85,.38,.10])[frame]
    if swim:
        p('M10 72 Q25 66 43 69 M65 71 Q91 70 103 65 M14 76 Q38 79 64 76 M74 77 Q86 77 97 73','none','#6da2a0',1.3,.58)
    if not swim:
        e(55,73,30,3,'#302821',.16)
        for i in (1,0):
            stride=math.sin(a+i*math.pi) if row==1 else (-.3 if i else .12)
            up=4.5*max(0,math.cos(a+i*math.pi)) if row==1 else 0
            x=55+(7 if i==0 else -2)+stride*13
            y=73-up
            c='#8c5838' if i else '#bc7b43'
            p(f'M{54+i*5} 60 L{x-3} {y-3} L{x+1} {y-1} L{x+10} {y} L{x+12} {y+2} L{x+1} {y+3} L{x-7} {y+1} L{x-5} {y-3} L{47+i*6} 61 Z',c,'#422c25',1.15)
            p(f'M{x} {y} L{x+9} {y+1} M{x-4} {y-2} L{x-1} {y}', 'none','#c48b53',1,.7)
    group(f'translate(0 {lift+(3.5 if swim else 0)}) rotate({tip*5} 56 58)')
    # Sculpt a swept tail, broad back, tapered neck and a softly lit breast.
    p('M11 52 L4 43 L16 46 L21 45 L33 47 Q46 39 57 40 Q66 41 72 39 Q74 32 74 26 Q75 18 83 17 Q92 17 94 25 L93 34 Q96 43 91 54 Q88 65 77 68 Q52 76 30 68 Q20 65 11 58 L7 55 Z',
      'url(#body)','#3a2a22',1.4) if tip==0 else p('M11 52 L4 43 L16 46 L21 45 L33 47 Q46 39 57 40 Q65 42 70 44 L86 47 Q94 51 91 56 Q88 65 77 68 Q52 76 30 68 Q20 65 11 58 L7 55 Z','url(#body)','#3a2a22',1.4)
    p('M5 44 L18 47 L32 49 L25 53 L14 52 Z','#6d5438')
    p('M9 47 L21 50 L29 50 M13 52 L25 55','none','#b39462',1,.73)
    p('M25 61 Q38 65 56 66 Q75 68 85 57 Q82 65 75 68 Q49 76 29 68 Q16 64 12 57 Z','#5b4430')
    p('M27 64 Q51 72 72 66 M35 68 Q47 71 60 70','none','#a28359',1,.69)
    # Feather rows trace contour; each feather has a dark core and narrow buff lip.
    for band, entries in enumerate((
        [(22,50),(30,48),(39,45),(48,43),(57,43),(64,44)],
        [(23,54),(31,53),(39,51),(47,51),(55,51),(63,51),(70,49)],
        [(24,58),(32,58),(40,57),(48,57),(56,56),(64,56),(71,54)],
        [(34,63),(43,62),(52,62),(61,61),(70,60),(77,57)],
        [(73,47),(79,45),(85,46),(79,51),(85,51),(82,56)],
    )):
        for j,(x,y) in enumerate(entries):
            pal=('#6b4f34','#76573a','#533e2e','#7e5b3c','#664a38')
            c=pal[(j*2+band)%len(pal)]
            p(f'M{x-4} {y} Q{x} {y-3.1} {x+5} {y-2} Q{x+3} {y+2.7} {x-2} {y+2.9} L{x-5} {y+1.4} Z',c)
            rim = .7 if j%3==0 else 1.05
            p(f'M{x-5} {y+1.1} Q{x-1} {y+3.3+(j%2)*.7} {x+4} {y-.7}','none',('#d2ad71','#c39c61','#a88053')[(j+band)%3],rim,.9)
    # Small cobalt speculum with restrained white borders under overlapping coverts.
    p('M28 57 Q35 55 42 55 L49 57 L42 62 Q31 62 24 60 Z','#eee0b1')
    p('M28 57.8 L42 55.8 L47 57.1 L41 61 L27 59.6 Z','#273650')
    p('M31 58 L42 56.7 L45 57.3 L40 59.5 L29 59.1 Z','#53678d')
    p('M33 58.3 L40 57.7 L43 57.5','none','#8095ad',.65,.82)
    p('M39 50 Q46 48 55 48 L60 50 Q57 55 51 56 L40 55 L28 58 L24 56 L33 52 Z','url(#wing)','#765638',.9)
    for x,y in ((30,55),(37,53),(45,51),(51,51),(55,50)):
        p(f'M{x-3} {y} Q{x} {y+2.5} {x+4} {y-1}','none','#c69e67',.85,.82)
    # Dark throat is connected to chest, not a floating patch.
    if tip:
        p(f'M65 46 Q72 44 {76+tip*11} {41+tip*16} Q{93+tip*6} {43+tip*16} 90 57 Q83 58 79 53 Q74 55 70 52 Z','url(#cheek)')
        p('M70 48 Q77 48 80 53 M75 46 L82 49','none','#a98050',1,.7)
    else:
        p('M73 39 Q75 33 74 28 L91 28 L93 40 Q90 47 85 49 Q78 46 73 39 Z','url(#cheek)')
        p('M73 39 Q77 44 84 43 M75 43 L78 45 M85 45 L90 42','none','#d4ad75',1,.78)
    group(f'translate({tip*7+(.6*math.sin(a) if row in (0,2,3) else 0)} {tip*19+(.5*math.cos(a) if row==0 else 0)}) rotate({tip*57+(3*math.sin(a) if row in (1,3) else 0)} 84 31)')
    # Cream eyebrow and a single brown eye stripe are deliberately ordered.
    p('M72 33 Q71 29 73 24 Q75 19 80 17 Q87 14 92 19 Q96 22 96 28 Q95 32 91 36 Q84 40 78 37 Z','url(#cheek)','#4a362a',1.15)
    p('M72.5 28 Q73 21 78 18.5 Q86 14.5 91 18.3 L94.5 23.7 Q89 21.7 84 21.2 Q78 22 72.5 28 Z','#715239')
    p('M75 23 Q81 17 88 18.5 M76 22.2 L79 20.4 M89 19.4 L91 20.8','none','#ad8659',.96,.95)
    p('M74.1 28.4 Q80 22.4 88.2 23 Q92 22.9 94.5 25.4 L93.7 27.0 Q88 25.3 82 26 Q77 26.9 74.2 30.5 Z','#e0bc84')
    p('M73.5 31.2 Q80 27.8 85.1 26.6 Q91 26.2 95 27.9 L93.3 30.7 Q86 28.8 79.5 32.0 L74.3 33.4 Z','#583e31')
    p('M77.5 34.2 Q83 30.2 89 31.7 L92.2 31.4 M78.3 35.7 Q82 37 86 35.7','none','#ecc68c',1,.8)
    e(86.9,27.7,2.55,2.43,'#3b2c23')
    e(87,27.6,1.93,1.94,'#1e1918')
    e(86.43,26.9,.67,.61,'#f5e1aa')
    p('M93.2 28 Q95.1 26.8 98.2 28.0 L105.5 30.5 Q107 31.3 106.1 32.8 Q102 34.5 96.2 33.4 L93.4 32 Z','#bd784b','#4a3125',.92)
    p('M94.1 28.4 Q98 27.7 103.6 31.0 L99.8 31.7 Q97.2 30 94.3 31.4 Z','#6a5343')
    p('M96.3 32.3 Q101 33.5 106 32.2 M101 31 L103 31.4','none','#dfa574',.75,.9)
    end()
    end()
    if swim:
        if tip>.7:
            p('M88 65 Q98 65 107 64 M91 67 Q99 68 109 66','none','#8eb5ac',1.25,.62)
            e(104,68,2,1.2,'#b6cfbc',.62)
        p('M9 70 Q15 72 24 71 M22 73 Q37 76 52 74 M60 75 Q77 75 86 71 M91 70 L103 68','none','#a7c2b0',1.05,.72)
        p(f'M{11+frame%4} 76 Q23 78 29 77 M{78+frame%3} 77 L91 75','none','#5a9395',1,.56)
    gradients="""<defs><linearGradient id="body" x2="18%" y2="100%"><stop stop-color="#ae8e59"/><stop offset=".48" stop-color="#967145"/><stop offset="1" stop-color="#644a32"/></linearGradient>
    <linearGradient id="cheek" x2="10%" y2="100%"><stop stop-color="#d4b17b"/><stop offset=".6" stop-color="#b08a58"/><stop offset="1" stop-color="#896444"/></linearGradient>
    <linearGradient id="wing" x2="20%" y2="100%"><stop stop-color="#a28050"/><stop offset="1" stop-color="#674a34"/></linearGradient></defs>"""
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{gradients}{"".join(out)}</svg>'

def main():
    atlas=Image.new('RGBA',(W*8,H*5))
    for row in range(5):
        for col in range(8):
            png=subprocess.run(["inkscape", "--pipe", "--export-type=png", "--export-filename=-"],input=draw(row,col).encode(),capture_output=True,check=True).stdout
            cell=Image.open(BytesIO(png)).convert('RGBA')
            if row>=2:
                # The frame anchor is floor(.82*88) = 72; water strokes are shallow.
                assert cell.getbbox()[3] < H
            atlas.paste(cell,(W*col,H*row))
    dest=Path(sys.argv[1]) if len(sys.argv)>1 else Path('assets/mallard-hen-ground.png')
    atlas.save(dest,optimize=True)
    print(dest, atlas.size)
if __name__=='__main__':
    main()
