# Patch 192: baseline Chromium pipeline trace

Research only. Base and live engine are exact Patch 192; no runtime changes, shadows, scenery, lake art, frog art or behavior changes. The extra markers ran only in the disposable local browser response.

Software Chromium 143, DPR 2. Two actual five-leg touch walks (844×390 and 1024×768, 1,127 and 1,116 dry units). Both passed the real wreck stairs, save/reload inside and dry exit. Chrome trace started before the walking legs and stopped after. Every third moving frame instrumented queue callbacks; only the callbacks taking at least 3 ms were marked. Pairing the trace's browser-time marks on the renderer main thread produced 50 phone and 46 tablet long-call intervals, median ~19.7 ms and ~21.1 ms respectively.

On tablet, three recorded image-decode spans overlap long marked callback intervals, with up to ~31 ms overlap; no recorded decode spans overlap the phone intervals at the analyzed threshold. None of the marked intervals overlap a traced raster-worker task under these trace categories, although worker raster is present elsewhere in both recordings. This neither proves rendering was idle nor shows which backend commands own most of the time. More scope is outside the trace; callbacks occur for multiple assets and actor roles. Do not infer a slow atlas from the caller, pre-decode arbitrary art, or disable rendering.

The next narrow test is a detailed Skia-enabled capture at tablet density with the same game renderer and the same route. Look for paint-flush or raster work within marked callbacks rather than recommending changes from callback names. All art, weather, saves, mobile controls and wildlife remain live unchanged.

## Reproduce

Use the exact local P192 checkout, Chromium 143, Playwright and a matching local JSZip. Serve `haigen.html` on loopback; supply REBIRTH_QA_URL, REBIRTH_QA_OUT, CHROMIUM_EXE (unless a Chrome channel is installed), and JSZIP_FILE as appropriate. The Playwright script writes both raw browser traces and its raw touch samples in the disposable directory. The report script reads the browser trace record, pairs begin/end marks, and measures overlapping events at least 100 µs long. Nested trace durations are not additive. Raw Chromium traces and temporary saves are not committed.
