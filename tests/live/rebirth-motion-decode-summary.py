"""Match lazy decode events to timed canvas draw calls on the same thread."""
import argparse
import collections
import json
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('measurements')
args = parser.parse_args()
root = Path(args.measurements).parent
for line in Path(args.measurements).read_text().splitlines():
    row = json.loads(line)
    label = f"{row['tag']}-{row['pass']}"
    trace = json.loads((root / (label + '-trace.json')).read_text())['traceEvents']
    marks = {e['name']: e for e in trace if e['name'].startswith('haigenAsset/')}
    spans = []
    for hit in row['assets']['rows']:
        start = marks.get(hit['key']+'/start')
        end = marks.get(hit['key']+'/end')
        if start and end and start['pid']==end['pid'] and start['tid']==end['tid'] and end['ts']>=start['ts']:
            spans.append((start['pid'], start['tid'], start['ts'], end['ts'], hit))
    decodes = [e for e in trace if e['name']=='Decode LazyPixelRef' and e['ph']=='X']
    matched = []
    unmatched = []
    for event in sorted(decodes,key=lambda e:e['dur'],reverse=True):
        ts = event['ts']
        end = ts + event['dur']
        hits = [hit for pid,tid,a,b,hit in spans if pid==event['pid'] and tid==event['tid'] and a-100<=ts and end<=b+100]
        evidence = {'decodeMs': round(event['dur']/1000,2)}
        if len(hits)==1:
            h=hits[0]; evidence.update(asset=h['asset'],first=h['first'],drawMs=round(h['ms'],2),w=h['w'],h=h['h'])
            matched.append(evidence)
        else:
            unmatched.append(evidence)
    highest = sorted(row['assets']['rows'],key=lambda r:r['ms'],reverse=True)[:5]
    print(json.dumps(dict(tag=label,travel=row['travel'],moving=row['moving'],end=row['end'],traceMarks=len(marks),validDrawSpans=len(spans),decodeTotalMs=round(sum(e['dur'] for e in decodes)/1000,2),matched=matched,unmatched=unmatched,slowestDraws=highest)))
