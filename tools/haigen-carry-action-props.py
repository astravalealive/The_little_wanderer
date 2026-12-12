from pathlib import Path
from PIL import Image,ImageDraw
root=Path(__file__).resolve().parents[1]
D=root
cases=[('axe','axe_chop',2,0),('pickaxe','pickaxe_mine',2,0),('shovel','shovel_dig_v2',0,0),('torch','torch_walk_idle',0,0),('rod','fishing_cast',2,0),('net','net_swing',2,0),('spear','spear_attack',0,0),('slingshot','slingshot_fire',2,3)]
def cell(name,r,c):
 im=Image.open(D/('haigen_level_01_'+name+'.png')).convert('RGBA');a=im.height/4;offset=(im.width-4*a)/2
 b=(round(offset+c*a),round(r*a),round(offset+(c+1)*a),round((r+1)*a))
 return im.crop(b).resize((320,320),Image.Resampling.LANCZOS)
# Each silhouette mask is measured on the real approved action cell.
# No body, sleeve, face, detached spark or action-motion streak is copied.
silhouettes={
 'axe':([(98,100),(100,100),(111,97),(114,95),(131,94),(135,97),(133,109),(134,119),(139,130),(136,135),(122,138),(109,136),(101,130),(107,118),(112,112),(100,113),(98,111)],(88,107),(115,105),1.10),
 'pickaxe':([(99,101),(112,107),(118,108),(113,95),(110,92),(113,91),(120,98),(126,107),(129,115),(128,126),(121,138),(111,146),(108,146),(109,141),(115,130),(117,123),(110,119),(99,113)],(94,106),(121,115),1.13),
 'shovel':([(77,115),(85,115),(86,126),(94,127),(100,128),(101,139),(98,147),(92,153),(84,158),(77,158),(68,153),(65,146),(64,139),(64,128),(70,128),(77,126)],(81,108),(81,139),1.05),
 'torch':([(16,9),(49,8),(51,28),(50,34),(54,49),(52,58),(56,68),(54,75),(52,78),(42,81),(35,78),(33,70),(29,65),(26,61),(20,56),(16,45)],(50,87),(37,53),1.18),
 'rod':([(99,72),(98,63),(102,50),(109,38),(119,25),(129,17),(139,12),(142,14),(140,21),(137,24),(138,54),(145,64),(143,73),(138,80),(140,87),(132,91),(126,89),(125,80),(127,72),(124,65),(129,60),(133,57),(135,28),(125,34),(117,48),(110,61),(106,68),(111,72),(115,77),(115,85),(109,92),(104,91),(103,84),(101,78)],(97,77),(129,21),1.12),
 'net':([(100,91),(111,96),(120,99),(133,100),(144,107),(147,118),(141,125),(137,137),(129,147),(120,149),(111,145),(107,133),(103,130),(101,115),(105,109),(100,105),(96,100)],(96,93),(125,113),1.1),
 'spear':([(24,2),(38,0),(47,33),(41,43),(42,57),(46,76),(48,90),(42,91),(37,87),(36,69),(35,58),(32,69),(27,78),(25,71),(29,59),(23,51),(29,43),(24,38)],(43,99),(35,15),.97),
 'slingshot':([(108,62),(126,55),(140,57),(147,64),(141,76),(135,85),(133,98),(129,102),(120,102),(118,94),(119,83),(111,72)],(123,94),(128,65),1.18),
}
def build(atlas_path,measure_path):
 import math,json
 from PIL import ImageChops
 tile=320; atlas=Image.new('RGBA',(tile*4,tile*2));meta={}
 for i,(tool,name,r,c) in enumerate(cases):
  p=cell(name,r,c); poly,grip,aim,k=silhouettes[tool]
  mask=Image.new('L',p.size);ImageDraw.Draw(mask).polygon([(x*2,y*2) for x,y in poly],fill=255)
  p.putalpha(ImageChops.multiply(p.getchannel('A'),mask))
  atlas.alpha_composite(p,(i%4*tile,i//4*tile))
  dx=aim[0]-grip[0];dy=aim[1]-grip[1]
  meta[tool]=[i,grip[0],grip[1],round(math.atan2(dx,-dy),5),k]
 atlas.save(atlas_path,lossless=True,method=6)
 Path(measure_path).write_text(json.dumps(meta,indent=2)+'\n')
if __name__=='__main__':
 import sys
 build(*sys.argv[1:3])
