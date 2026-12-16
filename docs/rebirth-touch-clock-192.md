# Moving at full density: Patch 192 touch clock
This is a diagnostic, not a game change. The exact Patch 192 engine
(e982c43a7b6224f62bfeaf4b660501697bc2f78e; SHA256 starts c46394ba6702)
was tested in software Chromium Headless Shell 143.0.7499.4. Each run used
a new disposable save, clear weather, the same start, real touch geometry,
five dry route legs to Forgotten Landing, the real wreck stairs, saved
interior reload and dry exit. Six runs used DPR 1 and six used DPR 2.
Both groups were serial overall, in opposite layout order on the repeat.
DPR 1 is a diagnostic control only. Do not lower the game's resolution.
No iPad/iPhone Safari or owner save was measured.

The [local probe](../tests/live/rebirth-touch-clock-192.cjs) verifies that
the engine response matches the deployed pin before adding a recorder to
the existing frame diagnostics. It does not suppress rendering or substitute
movement. Moving rows count only consecutive frames on the same route leg
with the stick held; idle and leg transitions are excluded. The probe times
the render and update JavaScript spans, not individual GPU work. The stepped
clock fraction is the sum of simulation dt divided by the elapsed callback
interval in those same rows. Reported frame intervals are callbacks, not a
display FPS guarantee. See [DPR 1 summaries](rebirth-touch-clock-192-dpr1.jsonl)
and [DPR 2 summaries](rebirth-touch-clock-192-dpr2.jsonl). Each cell below is
run 1 / run 2; all times are milliseconds.

| Layout and density | Moving callback p50 | Moving callback p95 | Render span p50 | Update span p50 | Simulated / elapsed |
|---|---:|---:|---:|---:|---:|
| 390 × 844, DPR 1 | 16.7 / 16.7 | 33.4 / 33.4 | 13.5 / 14.2 | 3.1 / 3.5 | 100% / 100% |
| 390 × 844, DPR 2 | 33.3 / 33.3 | 50.1 / 50.0 | 24.5 / 21.9 | 4.0 / 3.8 | 98% / 99% |
| 844 × 390, DPR 1 | 33.3 / 16.8 | 50.0 / 33.4 | 19.3 / 18.9 | 3.6 / 3.3 | 99% / 97% |
| 844 × 390, DPR 2 | 50.0 / 33.4 | 66.7 / 50.1 | 38.1 / 31.0 | 4.8 / 3.8 | 93% / 98% |
| 1024 × 768, DPR 1 | 16.8 / 33.3 | 33.4 / 50.0 | 19.0 / 19.9 | 3.5 / 4.0 | 100% / 99% |
| 1024 × 768, DPR 2 | 50.0 / 50.0 | 83.3 / 66.7 | 45.1 / 42.4 | 4.8 / 4.5 | 86% / 89% |

All 12 walks covered 1,106–1,128 world units and passed the dry route,
stairs, saved reload and exit. In both high-density tablet runs the existing
50 ms long-frame guard capped around 30–41% of consecutive moving samples.
This accounts for a real 11–15% loss of simulated time during that workload,
in addition to more uneven presentation. Actor-versus-camera displacement
p95 doubled from 3.12 world units at DPR 1 to 6.22–6.24 at DPR 2. That
does not identify the camera smoothing as the root cost: recorded rendering
took much longer than updates and the actor and camera both moved farther
between callbacks. The render span doubled or nearly doubled as density rose
at unchanged viewport sizes. This still does not assign the cost to a
particular layer or GPU path.

Keep the existing resolution and long-frame guard. Raising the guard alone
would permit larger simulation/collision steps without fixing the expensive
frame. Next isolate full-density costs with paired render-phase timing or a
pixel-equivalent composition shortcut. Require pixel equality, the real dry
route and repeated DPR 2 pacing evidence before releasing an optimisation.
