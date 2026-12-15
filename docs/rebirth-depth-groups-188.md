# Rebirth: which draws slow camp and the wreck approach?

Research on Patch 188 (`9233bd0622e2857ac378c849cecf2d63b0cd5c0a`).
Public entry and engine matched that commit byte-for-byte. No change was
made to main, the public game, resolution, art, wildlife, or saves.

## Method

The [moving-world probe](../tests/live/rebirth-depth-groups.cjs) loads the
real build from a disposable localhost HTTP server. It verifies the original
engine bytes before adding instrumentation in the browser. It retains depth
sorting and queue construction. Temporary exclusions separately cover queued
landmarks and fixtures, water-related draws, people, fauna, the mixed
grandparent batch and the few unclassified callbacks. The `unclassified`
exclusion leaves the previously sampled foliage, props and building fronts
intact and drops the entire remaining sorted queue. This is diagnostic
only; some draw paths have incidental render-state effects. Water passes
that are not in the sorted queue are outside this test. The removal of
groups with zero callbacks cannot affect the work in those groups.

The [frozen-camp control](../tests/live/rebirth-depth-frozen.cjs) repeats the
main comparisons without advancing normal world simulation, so actors do not
walk to different views during the samples. This freezes game simulation in
the disposable browser only; draw-side caches and any incidental visuals
can still update.

The [frozen-wreck control](../tests/live/rebirth-depth-wreck.cjs) sets the
local test view to the same validated dry door approach once and measures
the ship facade separately from the rest of the fixtures. This camera setup
is a diagnostic, not a second touch walk.

All three use Chromium Headless Shell 143.0.7499.4, 844×390 / 1024×768 touch
layouts at DPR 2, 480 ms settling and ≥2.5 s callback windows. The first
tablet wreck sample hit the minimum-frame guard (nine rendered frames); the
tablet-only repeat uses 4.8 s windows. Camp mode
order is reversed for the second half. The moving-world run leaves all
art enabled during real five-leg touchscreen movement to the wreck
approach; it does not test the interior. Group timers around Canvas calls
can include deferred work and are not measurements of GPU draw time.
Native Apple Safari and personal saves are not part of this run. Chromium
reported SwiftShader and software Canvas/compositing in the CDP backend check;
absolute callback intervals are for this environment, not device FPS.

Serve an exact checkout over localhost and run either script from
`tests/live`. The default port is 8962. Override with `REBIRTH_URL` and use
`PLAYWRIGHT_MODULE`, `CHROMIUM_EXE`, `JSZIP_FILE` if needed. Use `OUT_DIR`
for screenshots after restoring all draws. Raw data:
[moving world](rebirth-depth-groups-188.jsonl) and
[frozen camp](rebirth-depth-frozen-188.jsonl), and
[frozen wreck](rebirth-depth-wreck-188.jsonl).

## Results

Values are medians of the reported window statistics. Lower intervals are
better. The fixed moving-world wreck exclusions have only one window each;
the frozen controls contain two for each exclusion and three at baseline.

| Layout and view | Diagnostic mode | Windows | Callback p50 (ms) | Callback p95 (ms) | Draw (ms) | Queue (ms) |
|---|---|---:|---:|---:|---:|---:|
| 844×390 camp | All draws on | 3 | 133.3 | 233.3 | 108.9 | 79.2 |
| 844×390 camp | People off | 2 | 133.3 | 200.0 | 109.4 | 78.1 |
| 844×390 camp | Wildlife off | 2 | 158.3 | 225.0 | 113.5 | 79.7 |
| 844×390 camp | Fixtures off | 2 | 116.7 | 241.6 | 96.3 | 60.7 |
| 844×390 camp | Remaining queue off | 2 | 116.6 | 225.0 | 39.9 | 3.0 |
| 844×390 wreck approach | All draws on | 2 | 108.2 | 141.7 | 82.4 | 61.1 |
| 844×390 wreck approach | People off | 1 | 83.4 | 100.1 | 72.1 | 53.3 |
| 844×390 wreck approach | Wildlife off | 1 | 83.4 | 133.4 | 75.4 | 55.8 |
| 844×390 wreck approach | Fixtures off | 1 | 66.7 | 100.0 | 57.8 | 39.2 |
| 844×390 wreck approach | Remaining queue off | 1 | 83.3 | 100.0 | 22.4 | 1.1 |
| 1024×768 camp | All draws on | 3 | 133.4 | 183.3 | 112.9 | 77.9 |
| 1024×768 camp | People off | 2 | 125.0 | 191.7 | 107.1 | 72.0 |
| 1024×768 camp | Wildlife off | 2 | 125.0 | 183.3 | 102.1 | 68.5 |
| 1024×768 camp | Fixtures off | 2 | 183.3 | 241.7 | 120.5 | 58.1 |
| 1024×768 camp | Remaining queue off | 2 | 99.9 | 116.7 | 37.3 | 1.0 |
| 1024×768 wreck approach | All draws on | 2 | 183.3 | 258.3 | 150.0 | 105.0 |
| 1024×768 wreck approach | People off | 1 | 150.0 | 183.3 | 123.3 | 87.1 |
| 1024×768 wreck approach | Wildlife off | 1 | 216.7 | 300.0 | 185.1 | 131.2 |
| 1024×768 wreck approach | Fixtures off | 1 | 133.3 | 166.6 | 102.6 | 59.7 |
| 1024×768 wreck approach | Remaining queue off | 1 | 183.3 | 400.0 | 75.5 | 1.2 |
| 844×390 frozen camp | All draws on | 3 | 116.6 | 133.4 | 105.6 | 77.1 |
| 844×390 frozen camp | People and wildlife off | 2 | 91.8 | 116.7 | 92.1 | 66.9 |
| 844×390 frozen camp | Fixtures off | 2 | 100.0 | 183.3 | 98.8 | 63.6 |
| 844×390 frozen camp | Remaining queue off | 2 | 66.7 | 91.7 | 24.0 | 1.4 |
| 1024×768 frozen camp | All draws on | 3 | 133.2 | 166.7 | 117.1 | 73.6 |
| 1024×768 frozen camp | People and wildlife off | 2 | 125.0 | 141.7 | 42.5 | 1.6 |
| 1024×768 frozen camp | Fixtures off | 2 | 91.7 | 116.7 | 81.7 | 36.8 |
| 1024×768 frozen camp | Remaining queue off | 2 | 91.6 | 108.3 | 44.2 | 1.2 |
| 844×390 frozen wreck | All draws on | 3 | 99.9 | 149.9 | 83.7 | 59.6 |
| 844×390 frozen wreck | Fixtures off | 2 | 83.3 | 108.4 | 32.3 | 4.8 |
| 844×390 frozen wreck | Ship facade off | 2 | 100.0 | 125.1 | 88.3 | 61.8 |
| 844×390 frozen wreck | All fixtures off | 2 | 66.7 | 100.0 | 28.8 | 4.7 |
| 1024×768 frozen wreck | All draws on | 3 | 150.1 | 200.0 | 136.9 | 92.0 |
| 1024×768 frozen wreck | Fixtures off | 2 | 108.4 | 133.4 | 45.9 | 3.5 |
| 1024×768 frozen wreck | Ship facade off | 2 | 150.0 | 183.3 | 130.1 | 88.3 |
| 1024×768 frozen wreck | All fixtures off | 2 | 108.3 | 133.3 | 46.5 | 3.1 |

Both five-leg touch routes passed with all layers on (1,066 and 1,069 world units). No interior or Apple-device verification.

## Decision

- Camp slowdown confirmed at queue level, not as a particular character or
  animal fault. In the frozen camp, leaving the previously sampled scenery
  and suppressing the remaining queue moved median callbacks from
  116.6→66.7 ms (landscape) and 133.2→91.6 ms (tablet). Disabling the people
  and wildlife together on tablet dropped measured queue time to 1.6 ms
  without a proportionate callback improvement (133.2→125.0 ms). Do not
  equate callback wrapper sums with perceived frame pacing.
- Group-attributed time moved between characters, fauna and fixtures when
  another group was disabled. On the moving-world tablet wreck approach,
  for example, wildlife carried 92.7 ms in the first baseline, but 4.9 ms
  with fixtures alone disabled; a different group can inherit expensive
  work. The differences are consistent with deferred frame work or shared
  drawing cost; they do not identify a specific expensive sprite.
- No queued water-related callbacks ran in the sampled camp windows; the
  `water` condition was a practical null control there. Its spread gives
  another reason not to infer a gain from any one window.
- The wreck approach produced a controlled lead: disabling non-facade
  fixtures improved median callbacks from 99.9→83.3 ms (landscape) and
  150.1→108.4 ms (tablet). Removing the ship facade alone was essentially
  flat (100.0 and 150.0 ms). This points to the other fixture callbacks or
  their shared draw cost, not the ship sprite. Whole-fixture omission is
  still an ablation, not a player-facing fix.
- Keep the full art and the current release. Do not omit live art or change
  quality based on any diagnostic mode. The next optimisation should keep
  pixels intact and verify the actual walking view. Record a browser trace
  that separates game JavaScript, raster and compositor work before reading
  more into individual Canvas-call durations. Use an Apple device for
  native timing when available.
- Next narrow the non-facade fixture calls by their queue origin before
  changing assets. Probe the unconditional new-game camp-cleanup markers,
  art-cart/easel props and landmark front draws independently. Compare a
  fresh camp with a disposable established-save fixture where cleanup is
  already done, so an improvement for Day 1 is not mistaken for an
  improvement to established saves. Keep the camp prompts, depth order,
  paintings and readable signs intact.
