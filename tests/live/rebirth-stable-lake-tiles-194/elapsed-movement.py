#!/usr/bin/env python3
import json,math,sys
from pathlib import Path
from collections import Counter
for p in sorted(Path(sys.argv[1]).glob('*-pass*.json')):
 d=json.loads(p.read_text());rows=d['samples']
 seg=[(a,b) for a,b in zip(rows,rows[1:]) if a[0]==b[0] and a[0]!='parked' and min(a[11],b[11])>.2]
 gaps=[b[1]-a[1] for a,b in seg if b[1]>a[1]]
 travel=sum(math.hypot(b[7]-a[7],b[8]-a[8]) for a,b in seg if b[1]>a[1])
 print(d['width'],d['pass'],d['variant'],len(gaps),'speed',round(1000*travel/sum(gaps),2),'cap50',round(100*sum(gap>=49.9 for gap in gaps)/len(gaps),1),'deltaCapped',round(100*sum(b[3]>=49.999 for a,b in seg)/len(gaps),1))
