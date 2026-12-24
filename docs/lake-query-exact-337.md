# P337 — exact lake geometry and fish-neighbour work

The P336 woodland route CPU sample spent substantial time in lakeRadius (including offscreen fish and dry movement checks). The 420 immutable shore segments now store each original start coordinate, edge delta, and cross-product numerator once as doubles (16.8 KB). The exact ray intersection operation order, epsilon, all depth thresholds and contour generation are unchanged. The fish loop now rejects peers whose horizontal or vertical separation alone exceeds the existing 85-unit interaction range, before asking for the exact Euclidean distance. No ordering, random calls, stock, predator, animation or simulation cadence changes. No approximated shore, no offscreen simulation skip.

## Exact deterministic checks

The new module gate extracts the canonical functions and compares the old P336 arithmetic and neighbour loop to the actual P337 implementations: 101,269 angles (including each shoreline edge ray and epsilon neighbours), 24,576 physical depth samples, and 89 real fish simulated for 96 steps under deterministic random input and changing threat and visibility conditions. Every radius/depth value, fish state, heading and painted position matched exactly. The original stock balance, wildlife, lake-depths, save safety and module/cache tests pass. The test uses disposable scripted fixtures, no owner's data.

## Actual browser measurement

Alternating P336/P337/P337/P336, Chromium 131.0.6778 at 844×390 touch, DPR1, same validated five-leg clearing-to-wreck route. Each run travelled 1,089–1,101 world units. The timed actual fish function and sampled lakeRadius cost both declined; overall draw/interval results vary, so this is a narrow measured CPU improvement, not a general FPS or Safari assertion.

| Case | P336 A1 / A2 | P337 B1 / B2 |
|---|---:|---:|
| camp fish ms/frame | 1.446 / 1.320 | 1.124 / 1.220 |
| walking fish ms/frame | 1.270 / 1.151 | 1.094 / 1.091 |
| wreck fish ms/frame | 1.238 / 1.187 | 0.881 / 0.727 |
| sampled lakeRadius ms/frame (route total) | 2.116 / 1.911 | 1.431 / 1.489 |
| walking mean entire draw ms/frame | 29.58 / 25.49 | 30.82 / 31.90 |
| walking frame interval p95 ms | 66.7 / 50.0 | 66.7 / 66.8 |

Every actual route arrived dry and without rendering errors. Whole frame timing has no clear improvement in this small noisy sample; don't promise 60 FPS or faster native iPhone/iPad. This optimisation improves only the proven lake computation.
