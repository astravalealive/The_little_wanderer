# Scenery prefilter and shadow cost on Patch 179

**Keep the live renderer unchanged.** Reusing the second scenery lookup,
remembering static shadow dry-ground geometry, and checking viewport bounds
before optional floor details, birds and critters all trim JavaScript.
They did not provide a repeatable improvement in whole-scene callback
cadence. The released trail and shoreline are unchanged.

Exact input: published Patch 179, `da4fd5be869e1dbf014bea72ccd357ba5935bc28`.
The two disposable Chromium sessions used 844×390 and 1024×768 touch
layouts at DPR 1. At camp (1380,1720), the trail (1026,1312), and the
wreck (888,951), each trial alternated baseline and changed work in the
same warmed page. Trail lookup test also measured both changes separately.
The camera was parked; these are not recorded travel, GPU attribution,
or native iPad Safari performance numbers.

For two viewport sizes, 80 tree-shadow comparisons matched ordered draw
commands including clear/rain, daylight/night, and both jetty states.
The trial recalculates dynamic jetty access, not just the cached lake
test. A separate 112-case comparison matched retained queue membership
and order across the woodland and two off-route controls. No water,
save, camera, or wildlife rendering function was modified on main.

All timings below are milliseconds. JS averages are scoped per measured
draw, and do not include deferred Canvas raster work. Callback columns
show the two median runs against each other, not a device FPS claim.

| Layout scene | Query + shade JS old → trial | View-first filter JS old → trial | View-first callback median old / trial |
|---|---:|---:|---|
| 844 camp | 0.091 → 0.053 | 0.626 → 0.285 | 33.4/33.4 / 50.0/49.9 |
| 844 trail | 0.091 → 0.063 | 0.580 → 0.200 | 49.9/50.0 / 50.0/50.0 |
| 844 wreck | 0.120 → 0.071 | 0.589 → 0.174 | 33.3/33.3 / 33.3/33.3 |
| 1024 camp | 0.068 → 0.059 | 0.559 → 0.232 | 50.0/49.9 / 50.0/50.0 |
| 1024 trail | 0.129 → 0.073 | 0.498 → 0.156 | 50.1/50.0 / 50.0/50.0 |
| 1024 wreck | 0.103 → 0.060 | 1.022 → 0.236 | 50.0/100.0 / 50.1/83.3 |

The queue test at the landscape camp reduced expensive predicate
evaluations for the tested floor-detail/creature/bird groups from roughly
540 to 147 per sample, but the absolute measured filter change there was
only about a third of a millisecond. Don't spend the next pass on more
scene-list, tree-shade eligibility, or equivalent short-circuit tuning.
Use a real walk and isolate a larger draw/compositing cost, or tackle a
visible issue from recorded play. Job 077 stays open for native Safari.

## Reproduce

Serve the exact base checkout (no game changes), retain the two
`tests/live/rebirth-*-179.cjs` probes from this research branch, and run
them separately with Playwright Core, JSZip and Chromium. The default
test URL is `http://127.0.0.1:8982/haigen.html`; override with
`REBIRTH_QA_URL`. Keep runs serial. Both probes check the incoming engine
hash and keep their instrumented bytes and synthetic save in the test
profile only. The raw timings and counts are in
[`rebirth-scenery-cost-179.json`](rebirth-scenery-cost-179.json).
