#!/usr/bin/env python3
"""Summarise per-frame wall clock, simulated step and camera/actor travel."""
import json, math, pathlib, statistics, sys
def q(seq,p):
 a=sorted(seq)
 return round(a[round((len(a)-1)*p)],2) if a else None
def measure(samples, moving):
 use=[]; delta=[]
 for prev, row in zip(samples,samples[1:]):
  if prev[0]!=row[0] or row[2]<1: continue
  if moving and not (row[11]>.20 and prev[11]>.20): continue
  if not moving and row[0]!='parked': continue
  use.append(row)
  gap=row[2]; v=(row[7]-prev[7],row[8]-prev[8]); c=(row[9]-prev[9],row[10]-prev[10])
  delta.append((math.hypot(*v),math.hypot(*c),math.hypot(v[0]-c[0],v[1]-c[1]),gap))
 wall=sum(r[2] for r in use); sim=sum(r[3] for r in use)
 dis=sum(d[0] for d in delta)
 return {'n':len(use),'gapP50':q([r[2] for r in use],.5),'gapP95':q([r[2] for r in use],.95),
         'updateP50':q([r[4] for r in use],.5),'renderP50':q([r[5] for r in use],.5),
         'callbackP50':q([r[6] for r in use],.5),'cappedPercent':round(sum(r[2]>50.5 for r in use)/len(use)*100,1) if use else None,
         'simWall':round(sim/wall,3) if wall else None,'wallSpeed':round(1000*dis/wall,1) if wall else None,
         'simSpeed':round(1000*dis/sim,1) if sim else None,'actorStepP95':q([d[0] for d in delta],.95),
         'cameraStepP95':q([d[1] for d in delta],.95),'relativeStepP95':q([d[2] for d in delta],.95)}
def main(root):
 for path in sorted(root.glob('*-pass*.json')):
  row=json.loads(path.read_text())
  t=row.pop('samples')
  cam={'layout':str(row['width'])+'×'+str(row['height']),'pass':row['pass'],'travel':round(row['travel']),'parked':measure(t,False),'moving':measure(t,True)}
  print(json.dumps(cam,ensure_ascii=False))
if __name__=='__main__': main(pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '.'))
