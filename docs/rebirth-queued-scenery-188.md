# Rebirth: depth-sorted scenery probe on Patch 188

Research against `9233bd0622e2857ac378c849cecf2d63b0cd5c0a`.
No graphics were deleted from the live build, no asset resolution changed, and
no gameplay, saves, wildlife or frog art were touched.

## Scope and method

This Playwright test intercepts only the byte-checked engine script in
a disposable localhost browser. It measures at fixed camp and wreck-approach
views. The browser walks the real five-leg route between them with touchscreen
stick input, without suppressing any art during the walk. The Chrome-for-Testing
headless run uses 844×390 and 1024×768 touch layouts at DPR 2, sequentially.
Each mode gets about 480 ms to settle and a 2.5 s callback window. Modes are
reversed to reduce warm-up order effects; short windows still vary. Screenshots
are taken outside the timing windows with all art restored.

The selective ablation is intentionally narrower than “all scenery”. It
covers selected depth-sorted object draws (tree/bush/brush, woodland detail,
props, homestead foreground, editor/hamlet buildings and camp home), not
ground chunks, water, effects, actors or large scene passes outside those
calls. Queue construction, sort order and gameplay continue. Only individual
paint calls are omitted. Wrapper accounting can include deferred canvas work
and is not GPU attribution. Full selected ablation keeps models and art
unchanged in the untouched live engine.

| Viewport / fixed view | Mode | Draw ms | Queue ms | Callback p50 ms | Callback p95 ms |
|---|---|---:|---:|---:|---:|
| 844×390 camp | baseline | 54.0 | 39.3 | 66.7 | 100.0 |
| 844×390 camp | selected plant/detail off | 54.3 | 39.8 | 66.7 | 91.7 |
| 844×390 camp | selected prop/structure off | 52.9 | 38.6 | 66.7 | 83.3 |
| 844×390 camp | all selected off | 52.9 | 38.4 | 66.7 | 83.4 |
| 844×390 wreck approach | baseline | 50.8 | 37.4 | 66.7 | 83.4 |
| 844×390 wreck approach | all selected off | 48.8 | 35.4 | 58.3 | 75.0 |
| 1024×768 camp | baseline | 78.2 | 53.3 | 91.7 | 125.1 |
| 1024×768 camp | selected plant/detail off | 78.3 | 54.2 | 83.4 | 133.3 |
| 1024×768 camp | selected prop/structure off | 72.0 | 50.3 | 83.4 | 100.0 |
| 1024×768 camp | all selected off | 78.5 | 55.1 | 91.7 | 108.5 |
| 1024×768 wreck approach | baseline | 94.3 | 68.8 | 108.5 | 158.3 |
| 1024×768 wreck approach | all selected off | 95.2 | 68.3 | 108.4 | 133.4 |

Two windows per mode at each location, table uses median of their results.
The selected scenery is not sufficient to explain the slow median callback
cadence. Lesser tail gains are visible in some windows, but they are not a
reason to remove art. The landscape phone walked 1,112 world units; tablet
walked 1,127; both reached the wreck approach without jumping or teleporting.
This is not a fresh wreck-interior or native Safari test.

Run from an exact local game checkout with its HTTP server on port 8962,
then run `node tests/live/rebirth-queued-scenery-probe.cjs`. For the broader
camp-only control set `DEPTH_CONTROL=1`. Browser and asset dependencies may
be supplied in `PLAYWRIGHT_MODULE`, `CHROMIUM_EXE` and `JSZIP_FILE`.
[Primary raw rows](rebirth-queued-scenery-188.jsonl).

## Complementary queue controls

A second camp run disabled the entire depth-sorted queue. It reduced the
median callback interval from 66.7 to 50.0 ms at landscape phone size and
99.9 to 50.0 ms at tablet size. Turning off only the three named people
renderers (`drawInca`, `drawAmy`, `drawGrand`) was not reproducibly helpful
and does not represent the whole cast. See the [depth control rows](rebirth-queued-scenery-188-control.jsonl).

A separate paired run kept the selected foliage, props and structures visible
while omitting all other depth-sorted paint, then tried the complementary
set. Leaving the selected subset visible cost around 1 ms of observed queue
time, and typical callbacks were close to the whole-queue-off result.

| Camp view | Full queue p50 | Selected scenery only p50 | Rest of queue only p50 | Whole queue off p50 |
|---|---:|---:|---:|---:|
| 844×390 | 66.7 ms | 50.0 ms | 58.4 ms | 50.0 ms |
| 1024×768 | 100.0 ms | 58.3 ms | 91.7 ms | 50.0 ms |

[Complement raw rows](rebirth-queued-scenery-188-complement.jsonl). Reproduce
with `DEPTH_CONTROL=1 node tests/live/rebirth-scenery-queue-complement.cjs`.
The whole-queue mode is a deliberately blank ablation, not an
implementation candidate; some drawing functions also record visual tracks,
so its figures are an upper bound for this intervention, not an estimate
for a pixel-equivalent optimisation. Ignore the synthetic `depthOff.calls`
field: it is a sample of the last suppressed queue size divided by window
frames, not a throughput measure.

Next, split the remaining queue by authoring path: large landmarks/room
fronts and camp fixtures, then water-edge layers and the untested actor
drawers. Use fixed fresh camp and wreck views again before investing in a
cache. Prefer one pixel-equivalent change, tested on actual walking and
native Safari before a change in visual quality. Patch 188 remains live.
