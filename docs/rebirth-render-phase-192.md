# Where full-density woodland drawing spends time
Research only, exact Patch 192 e982c43a7b6224f62bfeaf4b660501697bc2f78e.
No game settings, assets or gameplay changed.

The [phase probe](../tests/live/rebirth-render-phase-192.cjs) checks the
actual canonical engine pin and measures its existing draw sequence, without
turning off any part of it. The [raw phase summaries](rebirth-render-phase-192.jsonl)
include aggregate and leg-by-leg results. Instrumentation separates queue
construction, sort and drawing of the already-sorted items; it doesn't replace
or reorder any item. These are wall times within synchronous browser calls.
Deferred raster/compositor work can be charged elsewhere and some calls may
flush previously submitted work. No per-sprite or GPU attribution is claimed.

Two phone-landscape and two tablet-sized software Chromium 143.0.7499.4
runs at the shipping DPR 2 backing size, in opposite layout order on repeat.
All four were real five-leg touch walks of 1,112–1,132 world units, followed
by a real wreck-stairs tap, saved interior reload and dry return. Each run
was a fresh disposable save with calm weather, not the owner's save. The
moving medians below exclude input-free rows and route-leg transitions.

| Layout | Total render p50, ms | Queue build + canopy p50 | Sort p50 | Paint queue p50 | Water + fauna p50 |
|---|---:|---:|---:|---:|---:|
| 844 × 390, two repeats | 32.7 / 30.2 | 1.2 / 1.15 | <0.1 / <0.1 | 21.8 / 20.35 | 3.3 / 3.1 |
| 1024 × 768, two repeats | 42.65 / 42.65 | 1.3 / 1.3 | <0.1 / <0.1 | 22.5 / 22.05 | 16.15 / 18.6 |

The broad sorted paint pass accounts for 68–69% of measured render-span
totals on the landscape phone and 50–51% on the tablet. The sort itself
accounts for 0.0–0.1%. Although broad queue paint was already known to be
expensive in a parked scene, it repeats here during actual movement with no
art omitted. The second distinct finding is a large tablet-only charge to
the water and fauna span: 32% of measured render totals and 20.5–21.6 ms
median on the final wreck-approach leg, versus 2.7 ms on that leg on both
landscape phone passes. That span includes the water fill, bank pigment,
depth, reflections, river, lake fauna updates/drawing and nearby water art;
it isn't evidence against any one animal, the recent pigments, or the water
alone. The earlier paused-fixture probe didn't test this span while moving.

Don't optimise the sort or delete cart/easel art. A narrower next test is
to use the same high-density touch path to separate the lake masks and
large-area fill from river work and fauna draw/update. Prefer a pixel-exact
shortcut to a broad skip and validate real rafting, frogs, weather and
existing saves for any production candidate. Keep full resolution and the
existing movement step guard. Native Safari remains open.
