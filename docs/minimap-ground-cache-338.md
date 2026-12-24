# P338 — exact stationary minimap terrain cache

The real P337 Midgard minimap samples the static terrain 28×28 (784 calls) every 1.3 seconds, even when the selected sibling has not moved. A read-only Chromium baseline of the actual game reported 784 calls per refresh and 1.3–15.5ms individual synchronous refresh times. The legacy HUD audit found repeated mutations but very little total synchronous time; its code was left alone.

The current UI keeps **only the last opaque terrain image**, at the exact same centre coordinates, radius, canvas width/height and sampler identity. Every movement, zoom, changed map focus, resize or sampler invalidates it. A failed/invalid terrain sample does not get cached. Every refresh still draws the sibling/camp/boss markers from current data; the 1.3 second cadence and map colours, draw order, input and navigation are unchanged. First/new centres run the old terrain draw. No engine, game asset, audio, physics, save schema or actual saved data changed. Current 112×112 backing store is about 49 KiB of pixels plus canvas metadata.

## Local browser evidence

Two independent real Chromium 131 mobile-touch runs of the actual canonical page, with 31 exact comparison cases per layout (844×390 DPR2, 390×844 DPR3, 1024×768 DPR2). The test calls the candidate and embedded canonical P337 reference with the same actual terrain function and exact inputs. Compares every RGBA component: 1,208,928 pixels per run, zero difference, including stationary changes to boss discovery/movement/defeat markers, fractional movement, sibling focus, coast, resize, zoom, simulated transient terrain exception and retry, sampler replacement. No fake boss/gameplay outcome is claimed; marker/terrain failure cases are controlled test fixtures. The actual plus/minus buttons were physically tapped on all three layouts and updated the backing key to the actual new radius. Both full runs passed without page errors.

| Measured synchronous minimap refresh | P337 | P338 |
|---|---:|---:|
| Cached exact centre average across both runs/layouts | 1.57–2.57ms | 0.06–0.12ms |
| Recomputed centre mean across both runs/layouts | 2.43–3.65ms | 2.05–3.27ms |
| Terrain samples, 93 cases per run | 72,912 | 25,872 |

This is a narrow minimap work reduction while stationary, not a change to the refresh cadence, whole-frame FPS, native Apple Safari timings or moving route performance. JS timing does not measure GPU presentation. The canonical hash contract and workflow YAML passed. Added a repeatable pixel/terrain sample/real zoom test in existing HUD browser workflow; no new workflow, paid services or retained extra test artifacts.

A separate actual landscape touch steering run on the stamped P338 page moved Haigen 170.12 world units from (1237.47,1658.21) to (1236.43,1488.10), briefly holding the real joystick and releasing. The following normal minimap refresh exactly matched the settled coordinates at radius 550; the screenshot shows the actual player and updated map, no page errors. This confirms the normal live movement invalidation, not 60 FPS.
