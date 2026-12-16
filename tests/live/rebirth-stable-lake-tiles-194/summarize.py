import json,math,statistics as st,sys
from pathlib import Path
def pct(values,q):
    a=sorted(values)
    return a[math.ceil(len(a)*q)-1]
for p in sorted(Path(sys.argv[1]).glob('*-pass*.json')):
    d=json.loads(p.read_text())
    moving=[v for v in d['samples'] if v[0]!='parked' and v[11]>.2]
    gaps=[v[2] for v in moving]
    render=[v[5] for v in moving]
    ms=[v[6] for v in moving]
    s=(d.get('atlas') or {}).get('stats') or {}
    print(d['width'],d['pass'],d['variant'],round(d['travel']),len(gaps),
        'callback p50/p95',round(st.median(gaps),2),round(pct(gaps,.95),2),
        'render p50/p95',round(st.median(render),2),round(pct(render,.95),2),
        'frame self p50/p95',round(st.median(ms),2),round(pct(ms,.95),2),
        'atlas frames/avg ms',s.get('frames'),round(s.get('cpu',0)/max(1,s.get('frames',0)),2))
