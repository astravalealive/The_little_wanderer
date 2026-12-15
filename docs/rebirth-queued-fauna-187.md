# Rebirth: queued fauna paint probe on Patch 187

Research only. Reference commit: `fb31b9e3fe64bdcc831dc122dd67ea43920f5af1`.
The canonical HTML and pinned engine were compared against production. No playable
files, saves, render resolution, offscreen culling or fauna art were changed.

The local Playwright probe intercepts the exact checked-out engine only on
localhost. It alternates four windows per mode in the same fresh camp per
layout (390×844 and 1024×768, DPR 2, Chromium headless). Suppression is scoped
to ten existing depth-queued animal paint calls. Queue construction, sorting,
animal updates, tracks and the rest of the draw remain active. It includes
woodland critters, frogs, pond birds/chicks, other birds, regional animals,
beasts, wild rabbits, rodents and Blue. It is not an ablation of all wildlife:
for example, separate lake fish, companions and deer are not switched off.

Each window warms for 500 ms and observes 2.8 seconds of native callback
intervals, JavaScript-observed queue and draw time, and selected call totals.
This is idle at camp, not a repeat of the moving camp-to-wreck route.
Windows are sequential, not concurrent, but this is a moving simulation and
populations in view can change. Screenshots and a single one-pixel synchronous
readback per layout happen only after the windows; the latter adds a rendering
barrier, is not a GPU timer, and cannot be compared across modes here. Timed
canvas calls can charge earlier submitted work. Do not infer GPU ownership
from a sampled `restore` stack or these wrapper times.

Run from a local server on the exact checkout:

```sh
python3 -m http.server 8962
# in another terminal
node tests/live/rebirth-queued-fauna-probe.cjs
```

If needed, supply `PLAYWRIGHT_MODULE`, `CHROMIUM_EXE`, a local `JSZIP_FILE`
for the pinned CDN script, and an existing `OUT_DIR` for post-test screenshots.

## Results

Four windows per mode; each table entry is the median of the four window
statistics (milliseconds). All samples are in [the raw JSONL](rebirth-queued-fauna-187.jsonl).

| Viewport | Mode | Whole draw | Sorted queue paint | Callback p50 | Callback p95 |
|---|---|---:|---:|---:|---:|
| 390×844 | All selected paint | 27.32 | 16.01 | 33.4 | 50.1 |
| 390×844 | Selected paint suppressed | 25.92 | 14.86 | 33.3 | 50.0 |
| 1024×768 | All selected paint | 70.47 | 48.90 | 83.3 | 116.7 |
| 1024×768 | Selected paint suppressed | 67.78 | 45.85 | 83.3 | 108.4 |

About 104–106 selected calls per frame included internal early exits; that
is not the number of visible animals. Attribution to those calls fluctuated
from 3.1 to 47.9 ms across the tablet windows. The post-window single readback
took 0.2 ms on phone layout and 8.1 ms on tablet layout. A preliminary run
omitting the woodland-critter call also showed unchanged median callback
intervals in both layouts. The final run completed without page or draw
errors; the post-test screenshots showed the ordinary populated camp.

Interpretation: selected animal painting is not sufficient to explain the
slow median cadence in this idle fixture. Tablet upper-tail intervals may
be affected, but the sample is short and cannot isolate backend work.
Keep all animals enabled. Next test the heavier remaining ordered paint
(sceneries and large props) with fixed representative camp and woodland
views and a real movement route. Only consider changes that preserve visuals
and improve frame cadence reproducibly. Native Safari is untested.
