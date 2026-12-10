# Rebirth woodland frame work
This branch-only pass reduces offscreen painted trail work. It does not change camera easing, camera input, terrain, lighting, collision, or save behavior.

- The existing woodland trail image uses the same nearest-sampled 3× world mapping and all existing trail cut-outs. In the opt-in Central Woodlands, the draw samples only the source rectangle needed by the actual inverse viewport. Elsewhere, or with an unsupported transform, it uses the original draw.
- The Forgotten Landing trail keeps the same stamped rectangles and translucent paint order. Geometry is cached per original landing/lookout pair and invisible stamps are not sent to Canvas.
- The browser harness compares complete rendered pixel buffers, counts submitted source rectangle pixels and Landing stamps, and runs sampled alternating A/B/B/A full-game renders. Source rectangle area is not a claim about actual GPU bytes moved, FPS, or native Safari.

Use a disposable localhost game served on port 8895. Install the existing pinned Playwright/JSZip dev dependencies, then run `node tests/live/rebirth-trail-benchmark.cjs`. Phone/tablet viewport tests cover fractional camera transforms, woodland trail, grove/road cut-outs, Landing, and distant controls. Native iPhone/iPad work is still part of final playtesting, and neither Rebirth deployment nor player-save migration is authorised by this document.


## Isolated paint evidence
At 390×844 and 1024×768, all nine comparisons per layout had zero different pixels (10,040,328 pixels total). The cropped source positions exercised submitted 56,925–284,745 source pixels instead of 6,760,000, and Landing stamps went from 909 to zero when offscreen. Faraway controls still use the classic draw.

A short paired, flushed paint-only replay showed the following mean work per iteration (milliseconds):

| Layout | Camp before | Camp after | Landing before | Landing after |
| --- | ---: | ---: | ---: | ---: |
| 390×844 | 0.54 | 0.32 | 0.84 | 0.70 |
| 1024×768 | 0.88 | 0.60 | 1.14 | 0.95 |

Set `REBIRTH_QA_MICRO=1` for that isolated replay. The full game's short alternating samples did not establish a dependable frame-rate increase. These results are Chromium measurements, not native iOS results.
