# Patch 189: woodland movement and frame attribution

Exact baseline: `6b388ef90cfab82e1a41052415e7ec88907b5864`. The public
HTML, loaded engine and version manifest matched the checkout. This is a
research-only branch, not a release or a new playable build.

## Method

Use 844×390 and 1024×768 touch Chromium, DPR 2. Start from a fresh
profile or a disposable Day 155 save with a built Tier 2 camp and hearth.
After the real game starts, a test-only hook selects the same dry camp start,
reads the walking restrictions, and plans a dry route. The browser drives the
game's actual joystick via touch and follows that route. No simulated updates
are skipped, and no draw callbacks are removed. The camera follows normally.
Each leg must reach its waypoint, sampled progress must stay dry and
continuous, and the final position must be near the destination. The test
saves screenshots at both ends and checks for browser/render errors. It
does not open the wreck or test the owner's save; Patch 189's previous
release tests cover stairs, reload and exit on landscape Chromium.

The untraced time series records animation callback intervals at camp,
during the real walk and in a short idle window at the destination. Only the
established-saved fixtures run the additional Chrome trace. The trace also
enables the game's existing update/render timing counters without overlay
DOM writes. No trace or instrumentation figures are Apple device results.
Software Canvas and software compositing were reported by Chrome
143.0.7499.4. Browser load, controller event dispatch and tooling may add
variability. Different scenes, cache states or fixtures are not paired A/B
comparisons; callback timings are not a direct FPS or presentation guarantee.

## Reproduce

Run a localhost server from the pinned game tree. In another terminal,
point the Playwright test at that same tree with `FIXTURES`, create
`OUT_DIR` for screenshots, and set the path to a Chromium headless shell
with `CHROMIUM_EXE`. The runner accepts `PLAYWRIGHT_MODULE` (default
`playwright-core`), a local JSZip 3.10.1 browser build via `JSZIP_FILE`,
and `REBIRTH_URL` (default `http://127.0.0.1:8962/haigen.html`).

```sh
python3 -m http.server 8962 --bind 127.0.0.1
node tests/live/rebirth-motion-trace.cjs
TRACE=1 PROBE_ONLY=established node tests/live/rebirth-motion-trace.cjs
ROUTE=lake PROBE_ONLY=established node tests/live/rebirth-motion-trace.cjs
python3 tests/live/rebirth-motion-trace-summary.py "$OUT_DIR"/*-trace.json
```

Run those profiles sequentially to avoid contention. Keep raw traces local;
they can be large. Durations in the trace can be nested or overlap across
threads. Do not sum all categories as a per-frame cost.

## Without Chrome tracing

All four five-leg walks reached the Forgotten Landing dry. The profile is
deliberately reported per run because the timing varied sharply. For example,
the established fixture's median moving interval was 66.7 ms in one
landscape run and 283.4 ms in its tablet run. This is a useful emulator
baseline and strong evidence against extrapolating the fixed wreck-view
speed-up to the entire walk.

| Touch viewport and saved fixture | Walk, world units | Camp median / p95 | Moving median / p95 | Wreck median / p95 |
| --- | ---: | ---: | ---: | ---: |
| 844×390, fresh | 1,111 | 66.7 / 116.7 ms | 133.3 / 216.7 ms | 83.3 / 133.4 ms |
| 844×390, Day 155 | 1,144 | 166.7 / 216.7 ms | 66.7 / 100.0 ms | 50.0 / 83.3 ms |
| 1024×768, fresh | 1,119 | 150.0 / 216.7 ms | 133.3 / 233.4 ms | 116.6 / 200.0 ms |
| 1024×768, Day 155 | 1,127 | 133.3 / 266.7 ms | 283.4 / 466.7 ms | 233.4 / 466.6 ms |

[Untraced samples](rebirth-motion-baseline-189.jsonl).

## With Chrome tracing, Day 155

The game's timers consistently spent more time in the render phase than in
the simulation update. A timed render phase can contain both JavaScript and
synchronous Canvas/image work; these are not pure GPU or pure JS times.

| Touch viewport | Walk, world units | Render mean | Update mean | Callback median / p95 |
| --- | ---: | ---: | ---: | ---: |
| 844 px wide | 1,122 | 60.5 ms | 9.1 ms | 66.7 / 116.7 ms |
| 1024 px wide | 1,141 | 209.8 ms | 20.7 ms | 250.0 / 383.3 ms |

[Trace-run samples](rebirth-motion-trace-189.jsonl). [Trace event summary](rebirth-motion-event-summary-189.txt).

One landscape animation callback lasted 193.5 ms and contained a 79.5 ms
lazy image decode. There were seven decode events on the landscape renderer
main thread and nine on the tablet renderer main thread; the slowest tablet
decode was 97.9 ms. This is a distinct, intermittent hitch, not the main
explanation for sustained render expense. Several of the longest callbacks
did not contain a decode. Main-thread layer commit on the tablet trace had
an 18.9 ms median, and the display compositor's own draw-and-swap median
was 7.0 ms. Main-thread scripted animation callbacks as a group took 225.4 ms
at the median on that trace. These stages can overlap and nested event
durations cannot be used as additive costs.

Prioritize locating expensive canvas work inside the game's render phase.
Separately identify which images caused the first-use decodes before
changing loading. The trace cannot safely identify an individual sprite or
prove a native-device bottleneck. No art, game rules, save data or resolution
were changed.

## Camp-facing Great Lake bank

A separate real-joystick walk used the same Day 155 fixture and a dry
shoreline target mapped from the game's waterline. It did not alter the
water, frogs or lake art. The first test target was too close to the water: Haigen waded after joystick release. The rerun moved the test target inland and verified a dry stop without changing the game’s movement rules. 532 world units on the 844 px-wide layout, 548 world units on the 1024 px-wide layout. [Shoreline samples](rebirth-motion-shore-189.jsonl).

## Next targeted check

Correlate the first-image draws with resolved local asset paths and the
render counter, using the synthetic fixture and the same unmodified walk.
Confirm whether the larger decode spikes recur across cold launches and
disappear on a second walk in the same session. If a small set of assets is
responsible, compare only those assets with bounded, post-boot decode before
the tested approach. Compare startup, complete touch-route frame tails and
cache/memory behaviour. Keep the original pixels and fallback path. Do not
prewarm the whole map or lower resolution on the strength of one trace.
Even if first-use spikes go away, the remaining warm render cost is a
separate issue. Native iPad Safari and personal-save testing remain open.
