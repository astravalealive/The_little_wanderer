# Vector batches for static reeds, Patch 176

Test only. The earlier bitmap tile cache improved steady camp drawing
but did not preserve fine reeds. This candidate keeps vectors on Canvas:
cache paths for contiguous groups of 24 colonies, and join same-colour
strokes or fills only when their conservative coverage boxes stay
separate from intervening paint. Fill rectangles keep their original
method. Batches preserve the order of overlapping vegetation. The
wind-bent fringe, island, wildlife and gameplay are not modified.

## Image fidelity

Across 18 control/candidate static-layer render comparisons in landscape
phone, portrait phone and tablet Chromium, 28,749,168 pixels were
sampled. A total of 49,019 differed at least one channel level, 48
differed by more than 8 of 255, and three by more than 20. None differed
by more than 40. At the first ordinary landscape camp view the worst
difference was 3, versus 137 for the baked 2× bitmap. These are isolated
plant-layer pictures drawn at the same fractional offsets/zooms over an
opaque water colour, not iOS captures. [Full image metrics](rebirth-static-reed-vector-176.json).

Grouping reduced 200,988 logical submissions inside the selected bands
to 177,751 Canvas calls (11.6%). This is relative to the same candidate
bands before combining paths, not a whole-renderer call reduction:
bands can include offscreen work not submitted by the original. It is
not a performance claim.

## Frame timing and decision

Two independent Chromium sessions compared the painters in alternating
camp windows on the same page (four windows each at 2.25 seconds).
Both completed a full real touch route with the original painter
restored, without runtime errors.

| Paired run | Callback p50 original → vector (ms) | Mean render original → vector (ms) | Normal touch distance |
|---|---:|---:|---:|
| 1 | 66.7 → 66.7 | 62.7 → 60.2 | 1,078 units |
| 2 | 66.7 → 66.7 | 57.7 → 56.8 | 1,078 units |

[Per-window timing and warm-cache counters](rebirth-static-reed-vector-timing-176.json).

**Do not ship.** The vector method is far closer to the original
artwork than the tile cache, but neither run improved typical frame
spacing. The small recorded reductions in JS-side render time do not
justify switching painters. Cold band builds can also add work on
arrival at the lake. These results do not measure native Safari.

Keep the moving reed fringe and the live renderer. The next useful
test is a realistic plant density and coverage budget, using a small
art-directed shoreline sample that preserves a layered, natural edge;
compare it through the whole touch walk and require the water, frog,
wade and raft regressions. Do not repeat unproven bitmap resampling or
minor batching changes without new evidence.

## Reproduce

Serve the exact checkout over loopback. Supply Chrome or
`CHROMIUM_EXE`, Playwright Core, and JSZip.

```sh
OUT_DIR=/tmp/reed-vector-pixels REED_RENDERER=vector \
  node tests/live/rebirth-static-reed-cache.cjs
OUT_DIR=/tmp/reed-vector-timing REED_RENDERER=vector REED_TRIAL=paired \
  BREAKDOWN=1 DIAG=1 node tests/live/rebirth-render-profile.cjs
```
