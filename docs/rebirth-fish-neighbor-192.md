# Patch 192: fish neighbor rejection research

This is a response-only local trial on `e982c43a7b6224f62bfeaf4b660501697bc2f78e`, not a playable release. The production files, water and frog art, ecology, save schema, and deployment are unchanged.

The water probe attributed much of the tablet's synchronous time to the later aquatic stretch. This probe splits the school loop, nursery/glints, other lake actors, and osprey/marker/bubbles. No drawing is removed. The variant tests one conservative precheck in the school loop: if either axis difference reaches 86 for same-species non-pikelets, or 19 for all other pairs, the neighbor cannot interact at current ranges (85 / 18). Interacting pairs still use the exact old hypot, force/order and turns. No random draws, movement integration, fish limits, predator code or rendering instructions are changed.

Neighbor boundary, spread, dense school and coincident cases gave exactly equal components for 7,784 focal fish. An exact source replay on the authored Lake geometry with 110 fish for 50 ticks matched final positions, headings and velocities, all 2,017 draw inputs, 16,541 safety checks, and 464 random draws. Hypot invocations fell from 636,710 to 50,730 with the counting wrapper enabled. Dry-failure retry behavior and all counts also matched. A separate CPU-only timing replay omits the counting wrapper. Neither replay estimates whole-frame performance.

## CPU-only replay

```text
JS-only replay ms per tick, excluding Math.hypot counter: {
  baseline: { p50: '1.757', p90: '2.810', repeats: 24 },
  reject: { p50: '1.395', p90: '2.102', repeats: 24 }
}
```

## Continuous touch comparisons

Serial software Chromium 143.0.7499.4, 1024×768 at DPR 2, paired initial seeds and reversed test order on the second repeat. All four five-leg touch walks reached the actual wreck stairs, entered, reloaded inside and exited to dry ground. Timing is descriptive and not native Safari performance.

| Pair / variant | Dry units | Moving samples | Render p50 ms | Callback gap p50 ms | School loop p50 ms | School loop, final leg p50 ms |
|---|---:|---:|---:|---:|---:|---:|
| 1 / baseline | 1126 | 120 | 74.20 | 99.90 | 23.05 | 23.60 |
| 1 / reject | 1123 | 125 | 73.20 | 99.90 | 20.30 | 39.60 |
| 2 / baseline | 1119 | 119 | 83.10 | 116.70 | 29.80 | 44.45 |
| 2 / reject | 1119 | 119 | 109.60 | 133.40 | 36.70 | 63.30 |

The CPU-only replay saves about 0.36 ms per tick at the median here, but neither touch pair showed a useful whole-frame improvement: one median callback gap was unchanged, and the second candidate run was slower. Candidate school-loop spans were also slower on both final legs. **Hold the variant; do not stage it.** This comparison is not evidence that rejection itself caused all the variance.

The school-loop span includes fish painting and may absorb deferred raster from earlier draw calls. Do not infer JavaScript CPU cost from that span. No changes to art, wildlife, gameplay or frame pacing are being shipped from this research. A release needs a repeatable whole-frame win, then actual ecology, save, raft/wake, reduced-motion and visual checks. Keep full output resolution in those tests.

## Reproduce

Use the exact P192 checkout and local JSZip copy. Set `REBIRTH_FISH_TRIAL=1` for the paired run and `REBIRTH_QA_URL` to locally served `haigen.html`; `REBIRTH_QA_OUT` points to a disposable work folder. Run `node tests/live/rebirth-fish-neighbor-192.cjs`, then `python3 tests/live/rebirth-fish-neighbor-192-report.py path/to/logs`. For both deterministic checks run the force and swim equivalence scripts in `tests/live` with the exact engine filename as their argument; add `FISH_CPU_REPLAY=1` for swim replay timings.
