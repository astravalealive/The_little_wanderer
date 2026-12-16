#!/usr/bin/env python3
import json,pathlib,statistics,sys
def med(a):return round(statistics.median(a),2)
def p95(a):return round(sorted(a)[int((len(a)-1)*.95)],2)
def pack(rows):
 t=[r[5] for r in rows];g=[r[2] for r in rows];lake=[r[12][12]-r[12][11] for r in rows]
 return {'movingFrames':len(rows),'renderMs':[med(t),p95(t)],'gapMs':[med(g),p95(g)],'laterAquaticMs':[med(lake),p95(lake)]}
for p in sorted(pathlib.Path(sys.argv[1]).glob('*-pass*.json')):
 d=json.loads(p.read_text()); rows=d.pop('samples')
 moving=[b for a,b in zip(rows,rows[1:]) if b[0]==a[0]!='parked' and min(a[11],b[11])>.2 and len(b[12] or [])==17]
 assert len(moving)>=70
 print(json.dumps(dict(d,moving=pack(moving),legs={k:pack([r for r in moving if r[0]==k]) for k in sorted({r[0] for r in moving})}),separators=(',',':')))
