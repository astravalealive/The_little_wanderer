#!/usr/bin/env python3
"""Aggregate long observed callbacks with attribution and queue order only."""
import collections,glob,json,statistics,sys
def med(x): return round(statistics.median(x),2) if x else None
for f in sorted(glob.glob(sys.argv[1]+'/*-pass*.json')):
 d=json.load(open(f)); lines=[b for a,b in zip(d['samples'],d['samples'][1:]) if a[0]==b[0]!='parked' and min(a[11],b[11])>.2 and b[13] is not None]
 calls=collections.defaultdict(list); positions=[]; ar=[]
 for r in lines:
  for label,ms,i,n in r[14]:
   label=label[:152]; calls[label].append(ms); positions.append(i/n); ar.append(ms)
 meta={k:v for k,v in d.items() if k!='samples'}
 print(json.dumps(dict(meta,tagged=len(lines),longCalls=len(ar),positionP50=med(positions),soloP50=med(ar),callGroups=sorted([{'label':k,'calls':len(v),'totalSubmitMs':round(sum(v),2),'p50':med(v),'peakMs':max(v)} for k,v in calls.items()],key=lambda x:-x['totalSubmitMs'])),ensure_ascii=False,separators=(',',':')))
