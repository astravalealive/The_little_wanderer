#!/usr/bin/env python3
import collections,json,pathlib,statistics,sys
base=('pre-land HUD','world terrain','lake fill','bank','depth wash','glaze','rush reflections','moving river','fish lifecycle setup','fish school loop','nursery & glints','other lake actors','osprey marker & bubbles','build queue & canopy','sort','sorted paint','foreground weather & effects')
keys=('fill','stroke','fillRect','strokeRect','clip','drawImage','beginPath','ellipse')
def med(x): return round(statistics.median(x),2) if x else None
def pack(rows):
 c=collections.defaultdict(Counter); medians=collections.defaultdict(list)
 for r in rows:
  a={k:{} for k in base}
  for k,v in r[13].items():
   k=base[int(k)] if k.isdigit() else k
   a[k]=v
  for k,v in a.items():c[k].update(v);medians[k].append(v.get('fill',0)+v.get('stroke',0))
 sums={k:sum(v.get(k,0) for v in c.values()) for k in keys}; totals=sums['fill']+sums['stroke']
 return {"frames":len(rows),"pathSubmitsAvg":round(totals/len(rows),2),"rainP50":med([r[16] for r in rows]),"seenWeather":dict(collections.Counter(r[15] for r in rows)),"allApiAvg":{k:round(v/len(rows),2) for k,v in sums.items()},
  "groups":sorted([{'phase':k,'pathAvg':round((v['fill']+v['stroke'])/len(rows),2),'pathP50':med(medians[k]),'pathShare':round((v['fill']+v['stroke'])*100/totals,1),'drawImageAvg':round(v['drawImage']/len(rows),2),'rectAvg':round(v['fillRect']/len(rows),2)} for k,v in c.items()], key=lambda x:-x['pathAvg'])}
from collections import Counter
for p in sorted(pathlib.Path(sys.argv[1]).glob('*-pass*.json')):
 d=json.loads(p.read_text());rows=d.pop('samples')
 moving=[b for a,b in zip(rows,rows[1:]) if b[0]==a[0]!='parked' and min(a[11],b[11])>.2 and len(b[12] or [])==17 and b[14]]
 assert len(moving)>=70 and all(x[13] for x in moving)
 total=pack(moving)
 if d['variant']=='rain':assert total['rainP50']>.5 and total['seenWeather'].get('rain')==len(moving),total
 d.update(moving=total,legs={k:pack([r for r in moving if r[0]==k]) for k in sorted({r[0] for r in moving})})
 print(json.dumps(d,separators=(',',':')))
