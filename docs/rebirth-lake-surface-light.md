# Weather and light on Great Lake

The Rebirth woodland slice now draws the existing lake glints as broken,
slightly curved bands. Morning is warmer; rain flattens the contrast and cools the
colour. At night, the crests are colder and dimmer. Reduced Motion fixes the
authored bands in place, while allowing the weather and light to change.

This is a render-only change to the existing clipped surface pass. Classic
retains its original glint code; the un-authored lake retains legacy glints.
Water depth and collision, frogs, fishing, outside reeds, fish, characters,
rafts and game saves do not read these values. There are still 35 world-locked
glint seeds, with three grouped strokes for the new effect. No new images or
services are needed. The surveyed trees are not close enough to the water for
natural upside-down reflections, so the trees were not changed.

## Browser regression

Serve the game on 127.0.0.1 from the candidate checkout. Save the baseline engine
with `git show 502c44e0c:haigen-engine-v588.js > /tmp/lake-base-162.js`, then run:

```sh
SURFACE_BASE=/tmp/lake-base-162.js \
REBIRTH_QA_URL=http://127.0.0.1:9662/haigen.html \
node tests/live/rebirth-lake-surface-light.cjs
```

The harness compares existing and new surface pixels in phone portrait, phone
landscape and tablet Chromium. It checks land clipping, visible dawn glints,
rain and night dimming, motion, Reduced Motion, and exact Classic pixels.
Run the existing `rebirth-lake-raft.cjs` for the touch and wake regression.
Desktop Chromium with a touch-sized viewport is not an Apple device check.
