#!/usr/bin/env python3
"""Summarize time spent inside sorted render callbacks in full-density real walks."""
import json,pathlib,statistics,sys
def med(xs):
    return round(statistics.median(xs),2) if xs else None
def pack(rows):
    tagged=[r for r in rows if r[13] is not None]
    plain=[r for r in rows if r[13] is None]
    g=[r[13] for r in tagged]
    names=sorted({k for f in g for k in f})
    zero=[0]*5
    def timing(a,i):
        return med([r[i] for r in a]) if i<13 else med([r[12][6]-r[12][5] for r in a])
    results={}
    for k in names:
        stats=[f.get(k,zero) for f in g]
        t=sum(s[1] for s in stats)
        if t>0 or sum(x[0] for x in stats)>0:
            n=sum(x[0] for x in stats); count=sum(x[3] for x in stats)
            results[k]={'avgSubmitMs':round(t/len(tagged),2),'p50SubmitMs':med([s[1] for s in stats]),'avgCalls':round(n/len(tagged),2),'peakCallMs':round(max(s[2] for s in stats),2),'callsOver2ms':count,'first4MsShare':round(sum(s[4] for s in stats)/t,3) if t else None}
    return {'sampledFrames':len(tagged),'untimedFrames':len(plain),'renderP50':[timing(tagged,5),timing(plain,5)],'callbackGapP50':[timing(tagged,2),timing(plain,2)],'sortedP50':[timing(tagged,13),timing(plain,13)],'groups':dict(sorted(results.items(), key=lambda pair:-pair[1]['avgSubmitMs']))}
for p in sorted(pathlib.Path(sys.argv[1]).glob('*-pass*.json')):
    d=json.loads(p.read_text()); rows=d.pop('samples')
    moving=[b for a,b in zip(rows,rows[1:]) if b[0]==a[0]!='parked' and min(a[11],b[11])>.2 and len(b[12] or [])==7]
    d['moving']=pack(moving);d['legs']={k:pack([r for r in moving if r[0]==k]) for k in sorted({r[0] for r in moving})}
    assert d['moving']['sampledFrames']>=20 and len(d['legs'])==5
    print(json.dumps(d,ensure_ascii=False,separators=(',',':')))
