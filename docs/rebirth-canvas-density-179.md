# Canvas pixel-load probe on Patch 179

**Leave the live resolution alone.** Reducing the number of Canvas
backing pixels substantially improved the tested headless Chromium
callback cadence, unlike earlier scene-list and per-tree checks. This
identifies a useful raster/compositing lead; it does not isolate GPU
time, establish performance on an iPad, or justify softening the
default art.

Exact Patch 179 input: `da4fd5be869e1dbf014bea72ccd357ba5935bc28`.
One disposable 1024×768 tablet-sized touch page (browser DPR 2) ran
2× → 1.5× → 1× → 1× → 1.5× → 2× at each warm parked camera after
460+ ms of settling. World zoom, camera position, media layout and CSS
dimensions were unchanged. Backing sizes were respectively
2048×1536, 1536×1152, and 1024×768. The 1.5× variant paints 44% fewer
backing pixels than 2×, 1× paints 75% fewer. These results are callback
intervals in ms, not device FPS.

| Parked view | 2× p50 | 1.5× p50 | 1× p50 |
|---|---:|---:|---:|
| Camp | 116.7 / 133.3 | 83.3 / 83.3 | 50.0 / 50.0 |
| Trail | 150.0 / 133.4 | 100.1 / 99.9 | 66.7 / 66.7 |
| Wreck | 116.7 / 116.7 | 83.3 / 83.2 | 50.0 / 50.0 |

Both 1.5× trials beat both 2× trials in all three views, and both 1×
trials beat 1.5×. This still misses the 16.7 ms target on this host.
A short real joystick movement and identical joystick CSS geometry
passed at every density. The parked test does not cover all features or
measure input-to-screen latency. No motion, save, gameplay, or render
defaults were changed in the release.

[Review 1:1 CSS crops](rebirth-canvas-density-179.webp). Some moving
characters and wildlife change pose or position between captures;
these are not pixel-difference controls. The 1.5× image is closer to
2× at this size. The 1× view can lose fine edge definition. Assess actual
device-scale detail and motion on iPad Safari before considering an
optional performance setting. Meanwhile target expensive compositing
that can be reduced while preserving the existing density.

## Reproduce

Serve the exact base checkout over loopback. Retain the test-only
`tests/live/rebirth-canvas-density-179.cjs` probe from this branch. Use
Playwright Core, JSZip, and Chromium with `OUT_DIR` set to a disposable
directory. The default test URL is `http://127.0.0.1:8984/haigen.html`;
override with `REBIRTH_QA_URL`. Run in isolation. The probe verifies the
incoming runtime hash and changes the cap only in the synthetic browser
session. [Raw counts and p95](rebirth-canvas-density-179.json).
