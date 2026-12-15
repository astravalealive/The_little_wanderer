# Rebirth: which nearby fixtures matter now?

Patch 190 (`61cb1f6c90108ea0c5944034ffc8009185c69d70`) remained live
throughout. This is a research branch only.

The [probe](../tests/live/rebirth-fixture-origin-190.cjs) verifies the
canonical engine pin and its actual local response before tagging Canvas
callbacks. It freezes simulation at a validated dry wreck approach, leaves
depth sorting and all out-of-group effects on, and separately suppresses
only the two cart/easel props (not the visitor or artist), the seven
possible cleanup markers, or the other non-facade fixture callbacks. This
is an ablation, not an offscreen test or an implementation. A fixed camera
is not a walking benchmark. No owner's save is used. Both a default start
and a synthetic Day 155 save are loaded in separate browser contexts.

The two views use 844×390 and 1024×768 touch layouts at DPR 2 on software
Chromium Headless Shell 143.0.7499.4. After a warm-up, each run collects three
unmodified windows and two of each ablation (2.5 s phone; 4.8 s tablet),
reversing the mode order. The median of window callback p50 / p95 is
reported below in milliseconds. [Raw rows](rebirth-fixture-origin-190.jsonl)
include callback counts and JS wrapper timings. Wrapper times do not
attribute GPU/raster work. This is not native Safari or a claim about FPS.

Run the probe from the checkout with a localhost server on port 8962;
set `PLAYWRIGHT_MODULE`, `CHROMIUM_EXE`, or `JSZIP_FILE` as necessary.
Output can contain suppressed art during the paired windows; no game file
is edited by the probe, and its final screenshots restore all draws.

| Touch layout | Fixture | All draws | Cleanup off | Cart/easel off | Other fixtures off |
|---|---|---:|---:|---:|---:|
| 844 × 390 | fresh | 50 / 83.3 | 50.0 / 75.1 | 50.0 / 75.0 | 58.3 / 100.0 |
| 844 × 390 | established | 50 / 83.3 | 41.7 / 75.1 | 50.0 / 75.0 | 50.0 / 83.4 |
| 1024 × 768 | fresh | 83.3 / 133.4 | 83.3 / 125.0 | 91.6 / 158.3 | 91.7 / 141.7 |
| 1024 × 768 | established | 99.9 / 200 | 91.7 / 141.7 | 75.0 / 150.0 | 83.3 / 116.7 |

## Decision

No cleanup markers submitted a draw in any of the four scenarios, including
the default boot. Treat that mode as a null control, not as an opportunity
to remove the markers. Its spread shows why a single apparently faster
window is not sufficient. The cart/easel were submitted twice per frame.
Omitting them did not improve phone medians or fresh tablet timing. Both
art and remaining fixture suppression look faster in the established
tablet view, but that result does not generalise across the four conditions,
or isolate what happens during movement. The synthetic Day 155 save isn't a
busy market benchmark, and neither mode is a pixel-preserving optimisation.
Keep all art and full resolution. Do not ship a cull or atlas conversion
based on this data.

The composition check points to a clearer next visual slice: the cool bank
lands well, but the adjacent flat blue water and uniformly bright pad
outlines still read separately from the ground. Compare a small, coherent
material transition using the existing shore and depth art. Keep the frog
sprites, vegetation positions, clear open water, collision, real routes and
save semantics intact. Compare actual touch movement at both layouts
rather than freeze frames before treating another optimisation as a win.
