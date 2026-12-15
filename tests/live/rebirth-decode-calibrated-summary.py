"""Cross-reference sampled Canvas draw paths with same-process Skia image IDs."""
import argparse
import bisect
import collections
import json
from pathlib import Path

p = argparse.ArgumentParser(description=__doc__)
p.add_argument('measurements')
root = Path(p.parse_args().measurements)
for line in root.read_text().splitlines():
    row = json.loads(line)
    label = f"{row['tag']}-{row['pass']}"
    events = json.loads((root.parent / (label+'-trace.json')).read_text())['traceEvents']
    marks = {e['name']:e for e in events if e['name'].startswith('haigenAsset/')}
    tracks = collections.defaultdict(list)
    for event in events:
        if event['name']=='Draw LazyPixelRef':
            tracks[(event['pid'],event['tid'])].append((event['ts'],event['args']['LazyPixelRef']))
    for track in tracks.values():
        track.sort()
    matches = collections.defaultdict(collections.Counter)
    by_asset = collections.defaultdict(collections.Counter)
    decode = collections.defaultdict(list)
    known = collections.defaultdict(collections.Counter)
    cut = min((e['ts'] for n,e in marks.items() if n.startswith('haigenAsset/calibrate/')), default=float('inf'))
    for event in events:
        if event['name']=='Decode LazyPixelRef' and event['ph']=='X' and event['ts']<cut:
            decode[(event['pid'],event['args']['LazyPixelRef'])].append(round(event['dur']/1000,2))
    for rowdraw in row['assets']['rows'] + row.get('calibration', []):
        a,b=(marks.get(rowdraw['key']+'/'+k) for k in ('start','end'))
        if not a or not b or (a['pid'],a['tid'])!=(b['pid'],b['tid']) or a['ts']>=b['ts']:
            continue
        track=tracks[(a['pid'],a['tid'])]
        start=bisect.bisect_right(track,(a['ts'],float('inf')))
        end=bisect.bisect_left(track,(b['ts'],-1))
        found={ref for _,ref in track[start:end]}
        if len(found)!=1:
            continue
        ref=(a['pid'],next(iter(found)))
        if rowdraw['key'].startswith('haigenAsset/calibrate/'):
            known[ref][rowdraw['asset']]+=1
        else:
            matches[ref][rowdraw['asset']]+=1
            by_asset[rowdraw['asset']][ref]+=1
    ids=[]
    for (pid,ref), durations in sorted(decode.items(),key=lambda entry:max(entry[1]),reverse=True):
        candidates=matches[(pid,ref)]
        # Prefer the one-image calibration; never advise prewarming on timing alone.
        plain_asset=None
        calibration=known[(pid,ref)]
        if len(calibration)==1 and all(a in calibration for a in candidates):
            plain_asset=next(iter(calibration))
        elif len(calibration)>0:
            plain_asset=None
        ids.append(dict(ref=ref,decodeMs=durations,likelyAsset=plain_asset,liveDrawEvidence=dict(candidates),isolatedDrawEvidence=dict(calibration)))
    print(json.dumps(dict(tag=label,travel=row['travel'],moving=row['moving'],end=row['end'],samples=len(row['assets']['rows']),marked=len(marks),uniqueDrawIDs=len(matches),distinctAssetPaths=len(by_asset),calibrationSamples=len(row.get('calibration', [])),isolatedIDs=len(known),decodes=ids)))
