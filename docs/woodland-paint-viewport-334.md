# P334 — skip Canvas paint that cannot change the picture

P333 reference `e3a7098f9301ab93216353796291d12a187c8ec2`. The new render-only guards preserve the same art, atlas frame, order, world positions, simulation, interaction, and saved data. The trail uses the original padded inverse viewport and crop. The even-odd clip and saved Canvas state are skipped only when the entire padded viewport lies inside its painted square, clear of all authored cut-outs, with ordinary source-over and no filter/shadow. The current path, smoothing state and existing external clip are preserved; affected edges, Classic, negative/skew transforms and effects keep the old route. Dylan's loaded adult/approved fallback artwork and its contact shadow are skipped only when the entire original paint bound (with margin) is outside the transformed viewport. Direction, pose/frame diagnostics, movement, wading, rescue and the ability to reappear remain unchanged.

## Evidence

Chromium 131.0.6778.0, isolated real touch route, 844×390 DPR 1, camp to Forgotten Landing (five legs, 1,094–1,117 world units). Four alternating actual runs A/B/B/A with an identical route and native manual-mode setter in a disposable save; eight-second idle windows avoid the intentional 15-second idle autonomy hand-back. CPU sampling and draw timings are not compositor/GPU measurement, and are not native iPhone/iPad results.

| Run | Camp p95 / mean draw (ms) | Touch route p95 / mean draw (ms) | Wreck p95 / mean draw (ms) | Sampled trail subtree (s) |
|---|---:|---:|---:|---:|
| P333 A | 266.6 / 72.8 | 133.4 / 43.1 | 50.1 / 22.8 | 2.146 |
| P334 B | 83.3 / 34.6 | 83.3 / 32.7 | 83.3 / 28.9 | 0.159 |
| P334 B | 66.7 / 34.0 | 66.7 / 34.6 | 50.0 / 20.2 | 0.178 |
| P333 A | 99.9 / 34.8 | 100.0 / 41.7 | 50.0 / 20.1 | 2.044 |

Walking mean world drawing improved in these runs from 41.7–43.1 to 32.7–34.6 ms and walking p95 from 100–133.4 to 66.7–83.3 ms. Camp startup warmth varies; wreck results are mixed. The direct operation evidence is stronger: 553/603 and 654/702 padded trail views were eligible for the fast branch; Dylan skipped completely offscreen paint 239/603 and 333/702 times. Both paired tests retained the real dry touch route. Do not claim 60 FPS or native Apple measurement from these runs.

Three viewport pixel proofs (390×844, 1024×768, 844×390) compare full Canvas buffers against exact P333 reference functions. Trail: 15 situations and 21,671,280 pixels; zero changed pixels; eligible views remove a clip/save, edge and effect cases retain them. Dylan: 16 cases and 23,116,032 pixels; zero changes; wholly offscreen adult calls 2 blits and 2 saves → 0, fallback 1 → 0, partial sprites and nonstandard effects retained. The frame diagnostics and Canvas style state matched. All comparison fixtures run on actual loaded game art, not synthetic rectangles. Module and script/cache tests include a new lightweight conservative geometry gate.

## Reproduce

Serve the checkout locally on 8966 with existing free Playwright Core, Chrome/Chromium and JSZip test dependencies. The visual tests use the actual game and exact committed reference functions. No owner's game or save is accessed.

```sh
REBIRTH_QA_URL=http://127.0.0.1:8966/haigen.html node tests/live/painted-trail-clip-browser.cjs
REBIRTH_QA_URL=http://127.0.0.1:8966/haigen.html node tests/live/dylan-offscreen-paint-browser.cjs
OUT_DIR=/tmp/paint-route CPU_PROFILE=1 DIAG=1 REBIRTH_URL=http://127.0.0.1:8966/haigen.html node tests/live/rebirth-render-profile.cjs
```

For a comparison with the parent, use the same saved route JSON via `KNOWN_ROUTE`, same browser/viewport, and repeat alternating runs. More detailed `BREAKDOWN=1` remains available. Physical device frame pacing, memory, and loading remain open.

The updated canonical profiler also passed a complete timing run with `BREAKDOWN=1` (the same route and eight-second idle checks). It verifies exact input engine SHA before adding diagnostic-only wrappers, and does not ship a profiler in game code.
