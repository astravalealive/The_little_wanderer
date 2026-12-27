# Rebuild exact compatible grove art from the existing approved source PNGs.
# Requires free Pillow, NumPy and SciPy; this script is not a runtime dependency.
from pathlib import Path
from PIL import Image
import numpy as np
from scipy.ndimage import binary_propagation, generate_binary_structure
from concurrent.futures import ThreadPoolExecutor
import json, hashlib
root=Path(__file__).resolve().parents[1]
dest=root/'assets';dest.mkdir(parents=True,exist_ok=True)
trees=[Image.open(root/f'ancient_tree_0{i}.png').convert('RGBA') for i in range(1,6)]
stone=Image.open(root/'assets/849BC9B3-539E-482E-B763-C845385422D2.png').convert('RGBA')
a=np.array(stone);white=(a[:,:,:3]>228).all(axis=2);border=np.zeros(white.shape,bool);border[[0,-1],:]=True;border[:,[0,-1]]=True
matte=binary_propagation(border&white,mask=white,structure=generate_binary_structure(2,1));a[matte,3]=0
stone=Image.fromarray(a)
art=trees+[stone]
names=[f'ancient-grove-tree-{i:02d}-380.webp' for i in range(1,6)]+['knowledge-stone-clear-380.webp']
def render(pair):
 im,n=pair;p=dest/n
 im.save(p,lossless=True,method=6,exact=True)
 q=np.array(Image.open(p).convert('RGBA')); src=np.array(im)
 assert (q[:,:,3]==src[:,:,3]).all()
 assert (q[src[:,:,3]>0]==src[src[:,:,3]>0]).all(),n
 return n,p.stat().st_size,im.size,hashlib.sha256(p.read_bytes()).hexdigest()
with ThreadPoolExecutor(max_workers=3) as ex:
 for row in ex.map(render,zip(art,names)): print('full exact',*row,flush=True)
cell=512;atlas=Image.new('RGBA',(cell*3,cell*2));rects=[]
for ix,im in enumerate(art):
 thumb=im.copy();thumb.thumbnail((cell-12,cell-12),Image.Resampling.LANCZOS)
 x=(ix%3)*cell+6;y=(ix//3)*cell+6
 atlas.paste(thumb,(x,y));rects.append([x,y,*thumb.size,*im.size])
p=dest/'grove-preview-380.webp';atlas.save(p,quality=93,alpha_quality=100,method=6,exact=True)
print('preview',p.stat().st_size,rects,hashlib.sha256(p.read_bytes()).hexdigest(),flush=True)
print('Preview rectangle contract:',json.dumps(rects))
print('matte pixels',int(matte.sum()),'visible',int((a[:,:,3]>0).sum()))
