#!/usr/bin/env python3
"""Relate long queue-call markers to recorded Chrome trace spans, not asset blame."""
from pathlib import Path
from collections import defaultdict,Counter
from bisect import bisect_left,bisect_right
import json,sys,statistics,re
def summary(path):
 events=json.loads(path.read_text())['traceEvents']; beg={}; end={}; strands=defaultdict(list)
 for e in events:
  name=e.get('name','')
  if name.startswith('rwq-b:'):beg[name[6:]]=e
  elif name.startswith('rwq-e:'):end[name[6:]]=e
  if e.get('ph')=='X' and e.get('dur',0)>=100:strands[(e.get('pid'),e.get('tid'))].append(e)
 names_all=Counter(e['name'] for e in events if 'name' in e); matches=[]
 phase_related=re.compile(r'raster|decode|paint|canvas|texture|upload|resource|flush|draw',re.I)
 index={}
 for k,ev in strands.items():
  ev.sort(key=lambda e:e['ts']); index[k]=(ev,[x['ts'] for x in ev])
 def same_spans(k,start,stop):
  ev,st=index[k]; starti=bisect_left(st,start-100_000); stopi=bisect_right(st,stop)
  return [(e['name'],round(min(e['ts']+e['dur'],stop)-max(e['ts'],start))) for e in ev[starti:stopi] if e['ts']+e['dur']>start and phase_related.search(e['name'])]
 def other_spans(k,start,stop):
  s=[]
  for z,(ev,st) in index.items():
   if z==k:continue
   i=bisect_left(st,start-100_000); j=bisect_right(st,stop)
   s.extend((e['name'],round(min(e['ts']+e['dur'],stop)-max(e['ts'],start))) for e in ev[i:j] if e['ts']+e['dur']>start and 'RasterTask' in e['name'])
  return s
 for id,b in beg.items():
  if id not in end:continue
  a=b['ts'];z=end[id]['ts']; k=(b['pid'],b['tid'])
  if not z>a or k not in index:continue
  matches.append((id,round((z-a)/1000,2),same_spans(k,a,z),other_spans(k,a,z)))
 hist=defaultdict(list);other=Counter(); counts=Counter()
 for id,ms,same,elsewhere in matches:
  cat=id.split(':',2)[2];counts[cat]+=1
  for n,o in same:hist[n].append(o)
  for n,_ in elsewhere:other[n]+=1
 return dict(path=path.name,events=len(events),paired=len(matches),medianMarkedMs=round(statistics.median(m[1] for m in matches),2) if matches else None,labels=counts.most_common(),globalEvents={k:v for k,v in names_all.most_common() if phase_related.search(k)},sameThreadOverlaps={k:[len(v),int(sum(v)),max(v)] for k,v in sorted(hist.items(),key=lambda v:-sum(v[1]))},otherThreadRasterOverlaps=other,examples=[{'label':m[0],'ms':m[1],'same':sorted(m[2],key=lambda x:-x[1])[:8]} for m in sorted(matches,key=lambda m:-m[1])[:8]])
for p in sorted(Path(sys.argv[1]).glob('*-trace.json')):print(json.dumps(summary(p),separators=(',',':')))
