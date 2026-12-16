#!/usr/bin/env python3
"""Analyze only same-thread Skia/Canvas work paired to queue intervals."""
import collections,json,math,re,statistics,sys
from bisect import bisect_left,bisect_right
events=json.load(open(sys.argv[1]))['traceEvents']
starts={e['name'][6:]:e for e in events if e.get('name','').startswith('rwq-b:')}
ends={e['name'][6:]:e for e in events if e.get('name','').startswith('rwq-e:')}
pairs=[(name,p['ts'],ends[name]['ts'],p['pid'],p['tid']) for name,p in starts.items() if name in ends and ends[name]['ts']>p['ts']]
assert len(pairs)>=12
syms=re.compile(r'skia|canvas|flush|decode|raster|resourceprovider|paintop|replay|drawrecord|drawimage',re.I)
group=collections.defaultdict(list)
for e in events:
 n=e.get('name','')
 if e.get('ph')=='X' and e.get('dur',0)>0 and (syms.search(n) or 'skia' in e.get('cat','').lower()):
  group[(e.get('pid'),e.get('tid'))].append(e)
for a in group.values():a.sort(key=lambda e:e['ts'])
starts_per={k:[e['ts'] for e in v] for k,v in group.items()}
totals=collections.defaultdict(list); callCounts=collections.defaultdict(list); matched=collections.Counter(); majority=collections.Counter(); examples=[]; any_match=0
for label,a,b,p,t in pairs:
 g=group[(p,t)]; keys=starts_per.get((p,t),[]); same=collections.Counter(); number=collections.Counter()
 for e in g[bisect_left(keys,a-200000):bisect_right(keys,b)]:
  d=min(b,e['ts']+e['dur'])-max(a,e['ts'])
  if d>0: same[e['name']]+=d;number[e['name']]+=1
 if same: any_match+=1
 details=[]
 for key,value in same.most_common():
  totals[key].append(value);matched[key]+=1;callCounts[key].append(number[key])
  if value>=(b-a)*.5: majority[key]+=1
  details.append([key,round(value/1000,3)])
 examples.append({'call':label,'ms':round((b-a)/1000,3),'same':details[:6]})
result={'traceEvents':len(events),'marked':len(pairs),'markedMsP50':round(statistics.median((b-a)/1000 for _,a,b,_,_ in pairs),3),'anyMatch':any_match,
        'sameThread':[{ 'event':k,'matchCount':matched[k],'overHalf':majority[k],'eventCountP50':statistics.median(callCounts[k]),'eventCountMax':max(callCounts[k]),'msP50WhenPresent':round(statistics.median(v)/1000,3),'msTotal':round(sum(v)/1000,3) } for k,v in sorted(totals.items(),key=lambda p:-sum(p[1]))],
        'categoryTop':collections.Counter(e.get('cat','') for e in events).most_common(20),
        'labels':collections.Counter(n.split(':',2)[2] for n,*_ in pairs).most_common(),
        'slowestExamples':sorted(examples,key=lambda e:-e['ms'])[:8]}
print(json.dumps(result,separators=(',',':')))
