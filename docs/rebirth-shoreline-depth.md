# Rebirth: 2.5D shoreline depth

Sean chose 2.5D as the presentation direction. The Woodland route is the first slice. Preserve the existing overhead controls, family sprites, collision, save schema and simulation. Avoid a game-engine migration without measurements showing a clear benefit.

The first east-bank pass mirrors real rushes already drawn by the Great Lake renderer. The drier north-bank oak stands too far inland to put a credible mirror image in the water from this camera angle. No plant, bank or collision was moved to make the effect work. The shorter reflection follows the same stalk height and bend, breaks up in two tones, dims after dark and freezes its ripple for reduced-motion settings. It is clipped to the established lake outline and sits behind wildlife, reeds and boats. Classic skips the pass entirely.

The 52 reflection stems are chosen once across the full eligible stretch, then culled against the live viewport. Two batched strokes and one cached shoreline clip keep per-frame work bounded. No terrain masks, world objects, raster surfaces, save data or new assets are introduced.

`tests/live/rebirth-rush-reflections.cjs` compares non-empty Canvas pixels on three phone/tablet Chromium layouts, verifies actual root positions and checks no dry-land or island spill, continued reduced-motion readability, darkness attenuation, water motion and Classic isolation. These checks do not measure Apple-device frame pacing.
