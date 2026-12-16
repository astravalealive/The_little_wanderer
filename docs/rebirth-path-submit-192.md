# Patch 192: identify the original path submissions

Research only at exact P192 e982c43a7b6224f62bfeaf4b660501697bc2f78e; all six public asset bytes matched. No production code, art, wildlife, resolution, controls or save changes.

The previous Skia trace found earlier path work flushed during later sprite draws. This follow-up counts original Canvas `fill`/`stroke` submissions by scene phase, separately from native trace costs. Instrumentation wraps the main renderer context methods in the local browser only. The original call is invoked with the same arguments and receiver regardless of instrumentation; calls on bake/capture canvases are not counted. Counts are not frame timings and one submission need not correspond to one backend path.

All six software Chromium 143 DPR 2 independent touch runs passed five real dry legs, actual stairs to Forgotten Landing's wreck, reload inside, and a dry exit. Weather was confirmed for each sampled moving frame. Real phone and iPad Safari remain untested.

## Whole path-command count per moving frame

| Probe | Layout | Weather | Dry units | Calls/frame | Other lake work | Habitat only | Lily pads only |
|---|---|---|---:|---:|---:|---:|---:|
| broad | 1024×768 | clear | 1114 | 3005 | 2511 (83.5%) | – | – |
| broad | 1024×768 | rain | 1144 | 3033 | 2416 (79.6%) | – | – |
| broad | 844×390 | clear | 1110 | 4550 | 3995 (87.8%) | – | – |
| broad | 844×390 | rain | 1110 | 4663 | 3972 (85.2%) | – | – |
| detail | 1024×768 | rain | 1114 | 3075 | 0 (0.0%) | 2137 (69.5%) | 309 (10.0%) |
| detail | 844×390 | clear | 1128 | 4513 | 0 (0.0%) | 3335 (73.9%) | 606 (13.4%) |

The original lake habitat (reeds, cattails, an island and decorative colonies) dominates these measurements at around 70–74% of the commands in the fine probe, before the animal draw sites where software Chromium later finishes batches. Lily pads are the next lake source; frog nursery calls are measured separately and are not a candidate. The counts alone cannot prove any change improves gameplay pacing.

Next look for a **narrow and pixel-exact** change inside the already bounded habitat renderer. Do not merge overlapping antialiased strokes blindly, lower resolution, move or remove reeds, alter wind/rain motion, or touch lily, frog, fish, collision or save systems. Preserve the live renderer unless paired walking timings and pixel output justify a variant.

## Reproduce

Serve the exact P192 checkout on loopback, then run the broad and detail Playwright scripts from `tests/live`, giving them independent temporary output directories with REBIRTH_QA_OUT. Set REBIRTH_QA_URL and supply the matching local JSZIP_FILE, Playwright and Chromium 143 as needed. Summarize each run directory with the report script. No user save is used; only aggregate results are committed.
