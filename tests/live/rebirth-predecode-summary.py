"""Read the paired predecode experiment; traces stay local."""
import argparse
import bisect
import collections
import json
from pathlib import Path

p=argparse.ArgumentParser(description=__doc__)
p.add_argument('table'); args=p.parse_args()
log=Path(args.table)
target={'/assets/dylan_adult_rabbit_8x8_transparent.png','/assets/merchant/merchant-complete.png'}
all_rows=[]
for line in log.read_text().splitlines():
    row=json.loads(line)
    label=row['tag']+'-'+row['pass']
    events=json.loads((log.parent/(label+'-trace.json')).read_text())['traceEvents']
    labels={e['name']:e for e in events if e['name'].startswith(('haigenAsset/calibrate/','predecodeTrial/'))}
    ends=[labels['predecodeTrial/'+edge]['ts'] for edge in ('walkStart','walkEnd')]
    tracks=collections.defaultdict(list)
    for event in events:
        if event['name']=='Draw LazyPixelRef':
            tracks[(event['pid'],event['tid'])].append((event['ts'],event['args']['LazyPixelRef']))
    for t in tracks.values(): t.sort()
    ids=collections.defaultdict(set)
    for item in row['calibration']:
        a,b=(labels.get(item['key']+'/'+k) for k in ('start','end'))
        if not a or not b or (a['pid'],a['tid'])!=(b['pid'],b['tid']):continue
        t=tracks[(a['pid'],a['tid'])]
        i=bisect.bisect_right(t,(a['ts'],float('inf')))
        j=bisect.bisect_left(t,(b['ts'],-1))
        found={n for _,n in t[i:j]}
        if len(found)==1:ids[(a['pid'],next(iter(found)))].add(item['asset'])
    matches=[]
    unassigned=0
    total=0
    for event in events:
        if event['name']!='Decode LazyPixelRef' or event['ph']!='X' or not ends[0]<=event['ts']<=ends[1]:continue
        one=ids[(event['pid'],event['args']['LazyPixelRef'])]
        total+=event['dur']
        if len(one)!=1:
            unassigned+=1
        elif next(iter(one)) in target:
            asset=next(iter(one))
            kind='rabbit' if 'rabbit' in asset else 'merchant'
            a,b=(labels.get('predecodeTrial/'+kind+'/'+e) for e in ('begin','end'))
            inside=bool(a and b and a['ts']<=event['ts'] and event['ts']+event['dur']<=b['ts'])
            matches.append(dict(asset=asset,atMs=round((event['ts']-ends[0])/1000,2),ms=round(event['dur']/1000,2),phase='requested-decode' if inside else 'outside-request'))
    row={k:row[k] for k in ('tag','mode','index','boot','firstProgress','prep','moving','travel','end','resources','hashes')}
    row.update(decodeMatch=matches,walkDecodeMs=round(total/1000,2),unknownDecodes=unassigned)
    all_rows.append(row)
    print(json.dumps(row))
if len(all_rows)==8:
    assert all(r['end']['dry'] and r['travel']>750 for r in all_rows)
    h=[r['hashes'] for r in all_rows]
    assert all(r['rabbit'] and r['merchant'] for r in h),h
    # Compares all rendered RGBA bytes on the two isolated original atlases.
    assert all(r==h[0] for r in h),h
