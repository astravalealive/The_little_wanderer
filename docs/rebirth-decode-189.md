# Patch 189: image decode attribution on the woodland walk

Production baseline: `6b388ef90cfab82e1a41052415e7ec88907b5864`.
The public entry, version and loaded engine matched. This is a research
branch without a game-code change. The raw browser trace stays local.

The previous motion trace showed that occasional lazy image decodes were
large enough to notice but did not explain the bulk of the slow rendering.
This follow-up pairs a first outbound walk and a repeat outbound walk
in one page, without a reload, on each software Chromium touch viewport.
Both follow the existing five-leg, real-joystick route on a disposable
Day 155 test fixture. Initial boot and ordinary simulation remain enabled.
The hook places Haigen at the same camp start and samples each outbound
walk independently. The scene, actor state and loaded resources are not
reset between the two passes, so elapsed ambient simulation and host load
can vary. "First outbound" is not synonymous with first browser draw:
assets visible during camp boot may already have been used.

For a local HTML image, a research-only wrapper measures the game’s existing
`drawImage` call, keeping a per-path count and natural dimensions. It does
not omit artwork or call `decode()`. Calls taking at least 8 ms are marked
in Chrome tracing. A Chromium `Decode LazyPixelRef` event is assigned a
path only if it fits wholly inside exactly one timed canvas call on the
same renderer thread, with 0.1 ms boundary tolerance. A slow draw that does
not contain such an event is not called an image decode. Smaller work,
non-image canvas copies, and decode outside a marked call remain unassigned.
Checkpoint screenshots use the full game art. The profile wrapper and
tracing themselves add overhead, so compare the matched events rather than
treating callback intervals as a controlled cross-device benchmark.

## Reproduce

On the exact Patch 189 game tree, serve localhost and run the research
runner against it. It accepts the same `FIXTURES`, `REBIRTH_URL`,
`CHROMIUM_EXE`, `PLAYWRIGHT_MODULE`, `JSZIP_FILE` and `OUT_DIR`
options as the original motion test. Run sequentially, without another
browser benchmark in the same cloud environment.

```sh
TRACE=1 PROBE_ONLY=established node tests/live/rebirth-motion-decode.cjs > "$OUT_DIR/measurements.jsonl"
python3 tests/live/rebirth-motion-decode-summary.py "$OUT_DIR/measurements.jsonl"
```

No physical iPad/iPhone Safari results, owner-save results, or blanket FPS
claim follow from this Chromium software experiment.
## First outbound versus repeat outbound

All four dry walks reached the Forgotten Landing on the established-save
fixture. Chromium reported fewer lazy image decodes on both repeats, and
the tail of the callback interval improved in these two pairs. In the phone
pair, mean render time was almost identical. This separates intermittent
decode work from ongoing drawing cost; it does not establish that decode
alone caused the change in the tail.

| Touch viewport and pass | Walk units | Lazy decodes | Total decode time | Callback median / p95 | Mean render |
| --- | ---: | ---: | ---: | ---: | ---: |
| 844×390, first | 1,122 | 6 | 161.2 ms | 66.7 / 100.1 ms | 52.9 ms |
| 844×390, repeat | 1,136 | 2 | 12.2 ms | 66.7 / 83.4 ms | 53.0 ms |
| 1024×768, first | 1,122 | 8 | 109.8 ms | 99.9 / 166.6 ms | 75.9 ms |
| 1024×768, repeat | 1,123 | 3 | 29.7 ms | 83.4 / 116.7 ms | 69.3 ms |

None of the 19 decode events nested directly inside one of the marked
8 ms-or-slower HTML image calls. One painter’s cart draw took 26.7 ms but
contained no matching decode event. It is not evidence that the cart is the
asset responsible for a specific decode. Skia's trace can emit the draw
event before the decoder runs, so use image identity rather than nearby
timing alone.

[Measurements grouped by walk](rebirth-decode-walks-189.jsonl).
## Map the decoder’s image ID to a real file

An intermediate trace sampled many more `drawImage` calls but could not
reliably attach the decode IDs to filenames using in-route timing alone.
For the third diagnostic, run that same non-destructive single outbound
walk. Before finishing its trace, replay each original HTML image element
individually on a separate 32×32 CPU-readable scratch canvas. Each isolated
draw is bracketed by precise trace marks; reading a scratch pixel flushes
the draw. This phase runs after the movement sample and is excluded from
the decode counts. Neither the original canvas nor the save is touched.
No prewarming was tested or shipped.

Use Skia's `Draw LazyPixelRef` ID observed inside exactly one isolated
draw (same renderer process) to identify the image for the earlier decode.
Reject ambiguous IDs, and cross-check the mapping against isolated
single-ID observations during the original walk. Numerical ID values are
not portable between browser sessions. This test is for identity only; do
not treat the calibration-run intervals as a predecode performance result.

```sh
TRACE=1 PROBE_ONLY=established node tests/live/rebirth-decode-calibrate.cjs > "$OUT_DIR/calibration.jsonl"
python3 tests/live/rebirth-decode-calibrated-summary.py "$OUT_DIR/calibration.jsonl"
```
The calibrated walks also passed dry (1,139 and 1,126 world units). The test
mapped 46 phone and 44 tablet source IDs. It resolved all 14 earlier decode
events in those two walks. Thirteen also had a matching isolated single-ID
draw during the real walk; the 0.29 ms campfire decode was identified only
by the isolated calibration.

| Asset | Phone landscape | Tablet |
| --- | ---: | ---: |
| Ancient tree 01 PNG | 34.9 ms | Not observed |
| Ancient tree 05 PNG | 24.6 ms | Not observed |
| Adult rabbit sprite sheet | 24.8 ms | 22.2 ms |
| Painter’s cart WebP | 18.1 ms | 12.7 ms |
| Merchant sprite sheet | 12.2 ms | 19.6 ms |
| Wildlife motion atlas | Not observed | 52.2 ms |
| Kev’s front walk sheet | 3.9 ms | 3.3 ms |
| Woodland environment atlas | Not observed | 7.5 ms |
| Mallard flight atlas | Not observed | 2.8 ms |
| Campfire wood image | Not observed | 0.3 ms |

The timings are single decode events in each calibrated walk. "Not observed"
does not mean zero cost everywhere. Do not combine calibration timings with
the independent first/repeat pairs as if they were a single trace.

[Marked-call control](rebirth-decode-identity-189.jsonl).
[Calibrated image IDs](rebirth-decode-calibration-189.jsonl).

## Next controlled change

Try the rabbit/merchant pair first because both were observed in both
layouts. Compare baseline and bounded post-ready decode using fresh
profiles, equal boot conditions and the same joystick route; include the
small cart only if it repeatedly matters. Log whether the browser actually
uses the warm decode, more than one cold-run tail, boot-to-playable and
memory cost. If there is no repeatable end-to-end benefit, do not ship.
A lossless file/atlas experiment is separate and must preserve decoded
pixels, clipping, all animation rows, rendering order and wildlife.
Do not change the main game or remove detail to mask the problem. Native
iPad/iPhone Safari, the owner's save and steady-state performance remain
separate checks.
