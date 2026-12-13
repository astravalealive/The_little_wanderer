# Warm Canvas paint on the Patch 176 camp-to-wreck route

Two landscape Chromium 158 runs (844×390, DPR 1) on the exact Patch 176 game
commit `c72a5ce7c6c33defea3b49b0ac375408afa8f12a`, with the expected
engine hash checked before injecting **browser-test-only** timers.
Both runs walked five real joystick legs from First Clearing to
Forgotten Landing (1,097 and 1,078 world units), held still at either end,
and encountered no runtime errors. The capture recorder was off.

Each range below is the two per-run means (milliseconds per world draw).
The timer around an individual callback includes browser time charged to
that call; the individual timers can miss unwrapped calls. These are not
GPU timings or Apple Safari device measurements.

| Section | Camp idle | Walking | Wreck idle |
|---|---:|---:|---:|
| Whole world draw | 72.4–85.4 | 64.4–66.5 | 27.5–38.2 |
| Depth-sorted callbacks, after ordering | 51.7–61.6 | 42.7–44.2 | 16.2–22.3 |
| Depth sort itself | 0.05–0.07 | 0.04–0.06 | 0.04–0.09 |
| Woodland critter callbacks | 0.52–32.42 | 8.37–11.80 | 10.08–14.60 |
| Blue’s drawing callback | 9.82–11.13 | 0.08–0.09 | 0 |
| Lake habitat | 9.01–10.50 | 6.61–6.80 | 0.27–0.53 |

Browser callback interval p50 was about 83 ms in camp and along the
walk, and 33–50 ms at the wreck. This cloud measurement is not 60 FPS
evidence. Do not combine callback intervals with instrumented timings
or treat one call’s attributed time as proof that it causes the work.

**Decision:** Don’t replace the renderer or optimise ordering based on
these traces: the sort is under 0.1 ms in both trials. Work inside the
existing ordered draw pass, not the resident simulation or save schema.
Repeated woodland critter attribution on the walking and wreck sections
is a better place for a same-view A/B. The extreme variation in which
camp callback was charged suggests attribution can move with deferred
Canvas work. Do not reopen the previously inconclusive single-cat cull
solely from this timing. For a future candidate, compare pixels including
the camera edges, preserve the simulation and original art, and require a
repeatable whole-route gain. Native Safari remains open.

## Reproduce

Serve the repository locally with the existing Chromium/Playwright Core
and JSZip test dependencies. Use a disposable browser (the harness
does not load the owner’s save):

```sh
OUT_DIR=/tmp/haigen-depth-176 BREAKDOWN=1 DEPTH_DETAIL=1 DIAG=1 \
  node tests/live/rebirth-render-profile.cjs
```

With no `DEPTH_DETAIL` flag the existing breakdown hooks still run
unchanged. The new option is harness-only: it does not change runtime
game files, assets, release version, or production configuration.
