# Woodland entry: cheaper cold chunk masks (079)

Baseline: `78d0b74`. When the camera exposes a new ground tile, the renderer generates both the base colour tile and the woodland artwork mask in that frame. A cached pass does neither. The old artwork mask checked eight directions at three distances even for pixels that would be fully transparent. The new mask rejects those pixels early, probes 32 before 64 and stops once no farther probe can change the result. Radius 112 could never affect the fade: opacity already saturates at 96. The asset files, layer order, collision, save format, frogs and wildlife are unchanged. The isolated Ember preview uses the same renderer change; this does not promote its exterior.

Three cold and three warm runs per revision, touch Chromium at 1024 × 768 CSS pixels, DPR 2. Each pan runs from (2990, 1370) to (3230, 1370) across 14 frames and measures 37–39 total frames. Clear only the three terrain caches for the cold pass; replay immediately without clearing for the warm pass. Every cold pass generated 12 tiles per cache, and every warm pass had zero measured misses. The first frame starts with all visible tiles deliberately cold; frame 6 adds the next column.

| Measured work | Baseline, three runs (ms) | New, three runs (ms) |
| --- | --- | --- |
| Woodland artwork cache misses, total | 378.9 / 428.2 / 426.6 | 250.2 / 230.2 / 217.3 |
| Base terrain cache misses, total | 324.0 / 321.8 / 322.1 | 313.2 / 322.4 / 321.4 |
| Combined cache misses on first frame | 534.6 / 588.4 / 566.2 | 431.1 / 420.0 / 413.2 |
| Combined cache misses on crossing frame | 170.0 / 163.4 / 184.3 | 134.1 / 134.4 / 127.5 |

The median woodland artwork build cost fell by about 46%. Combined miss work on the actual crossing frame fell from 170 to 134 ms in this setup. Whole-frame render measurements varied substantially and are not a reliable FPS claim. These are JavaScript-side timings on a synthetic cache reset, not iPad Safari timings or GPU/memory measurements. The base terrain generator still dominates a large part of the remaining cold stall.

The test compared exact alpha values against the previous algorithm at 42,250 grid points in ten chunks, including 1,777 partially transparent points. It confirmed a cold miss/warm hit split and no uncaught JavaScript or failed HTTP assets in either capture. Next: test budgeted preparation of just the upcoming base tiles without delaying boot, leaking caches or breaking sudden camera jumps. Actual iPad Safari timing and playtesting are still needed.

Run from a loopback-served checkout using `FOREST_PROFILE_CHUNKS=1 node tests/live/forest-entry-profile.cjs`. Set `CHROMIUM_EXE`, `PLAYWRIGHT_MODULE` and `JSZIP_FILE` if not using the default Chrome and installed dependencies. Set `FOREST_PROFILE_OUT` to save results and screenshot. Instrumentation is test-only and does not change live saves.
