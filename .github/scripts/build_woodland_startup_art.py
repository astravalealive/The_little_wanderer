"""Bake the already-approved bush and Skölli art for the game.
Usage: python .github/scripts/build_woodland_startup_art.py woodland_bushes.png assets/skolli-adult-approved.webp OUTPUT_DIR
The engine's woodlandBushCels comes from the generated bush-cels.json.
"""
from PIL import Image
import base64,json,math,sys
from pathlib import Path
bush,fox,out=sys.argv[1:]
Path(out).mkdir(parents=True,exist_ok=True)
im=Image.open(bush).convert('RGBA')
xs=[[0,416,787,1166,1536],[0,377,766,1160,1536],[0,377,775,1155,1536]]
ys=[0,337,673,1024]
outim=Image.new('RGBA', (768,512))
data=[]
def rnd(x):return int(x+0.5)
for i in range(12):
 row,col=divmod(i,4); x,x1=xs[row][col:col+2]; y,y1=ys[row:row+2]
 f=im.crop((x,y,x1,y1)); w,h=f.size; d=f.load(); valid=[]
 for yy in range(h):
  for xx in range(w):
   r,g,b,a=d[xx,yy]
   if a<=8:d[xx,yy]=(0,0,0,0)
   if a>28:valid.append((xx,yy))
 l=min(x for x,y in valid);r=max(x for x,y in valid);t=min(y for x,y in valid);b=max(y for x,y in valid)
 ah=b-t+1;aw=r-l+1;step=max(5,rnd(aw/35));radius=max(3,rnd(aw*.033));anchors=[[],[],[],[]]
 for yy in range(math.ceil(t+ah*.20),math.ceil(t+ah*.57),step):
  for xx in range(math.ceil(l+aw*.15),math.ceil(l+aw*.85),step):
   rr,gg,bb,aa=d[xx,yy]
   if aa<215 or min(rr,gg,bb)>120 or gg<bb+10:continue
   if any(d[xx+dx,yy+dy][3]<180 for dx,dy in ((radius,0),(-radius,0),(0,radius),(0,-radius),(radius,radius),(-radius,radius),(radius,-radius),(-radius,-radius))):continue
   anchors[min(3,int((xx-l)*4/aw))].append([xx,yy])
 X,Y,X1,Y1=map(lambda v:rnd(v/2),(x,y,x1,y1))
 outim.paste(f.resize((X1-X,Y1-Y),Image.Resampling.LANCZOS),(X,Y))
 data.append([X,Y,X1-X,Y1-Y,w,h,l,r,b,anchors])
outim.save(out+'/woodland-bushes-p257.webp',lossless=True,method=6)
Image.open(fox).save(out+'/skolli-adult-stream-p257.webp',quality=92,method=6,alpha_quality=100)
for c in data:
 c[-1]=[base64.b64encode(bytes(z for x,y in points for z in (x&255,y&255,((y>>8)<<1)|(x>>8)))).decode() for points in c[-1]]
Path(out,'bush-cels.json').write_text(json.dumps(data,separators=(',',':'))+'\n')

