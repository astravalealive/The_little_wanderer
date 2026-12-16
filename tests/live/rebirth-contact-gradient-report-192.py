#!/usr/bin/env python3
"""Render spans of moving frames; no drawing is disabled in the probe."""
import json, pathlib, statistics, sys
group = ('pre-land HUD','terrain & floors','lake fill','bank','depth wash','glaze','rush reflections','moving river','fish lifecycle setup','fish school loop','nursery & lake glints','other lake actors','osprey, marker & bubbles','build queue & canopy','sort','paint sorted queue','front effects & residual')
def med(t): return round(statistics.median(t),2) if t else None
def percentile(xs,q): return round(sorted(xs)[int((len(xs)-1)*q)],2) if xs else None
def pack(rows):
    vals={key:[] for key in group}; totals=[]; gaps=[]
    for prev,row in zip(rows,rows[1:]):
        tags=row[-1]
        if not tags or len(tags)!=17 or row[0]=='parked' or row[0]!=prev[0] or min(row[11],prev[11])<.2: continue
        parts=[b-a for a,b in zip(tags,tags[1:])]+[max(0,row[5]-(tags[-1]-tags[0]))]
        for key,val in zip(group,parts): vals[key].append(val)
        totals.append(row[5]); gaps.append(row[2])
    return {"frames":len(totals),"renderP50":med(totals),"renderP95":percentile(totals,.95),"gapP50":med(gaps),"gapP95":percentile(gaps,.95),"phasesP50":{key:med(seq) for key,seq in vals.items()},"attributedAverageShare":{key:round(sum(seq)/sum(totals)*100,1) if totals else None for key,seq in vals.items()}}
root=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '.')
for p in sorted(root.glob('*-pass*.json')):
    d=json.loads(p.read_text()); rows=d.pop('samples')
    d.update(allMoving=pack(rows),legs={phase:pack([r for r in rows if r[0]==phase]) for phase in sorted({r[0] for r in rows}-{'parked'})})
    assert d['allMoving']['frames']>=70
    print(json.dumps(d,ensure_ascii=False))
