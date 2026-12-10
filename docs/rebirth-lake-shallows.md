# Rebirth woodland: Great Lake shallows

At Forgotten Landing the original flat turquoise fills the whole near shore, beneath two painted interior basins. This pass adds a blue-green lake and olive-silt transition for the woodland corridor, with low-contrast reflected light. Pigments are fixed to the world, not the camera. The original softened water shape is still the clip. The original lake bank, depths, shore trail, lily beds, fish, frogs and boats remain in their existing order. The rest of the world fades to the original lake art.

One 125×140 texture is painted in small groups of rows after the existing bank has had time to settle, then faded in. The renderer reuses the bank's sampled rim rather than ray casting every texel. Once warm, it composites a single cached image; there is no pixel work during normal scrolling. Classic mode never builds or draws it.

## Repeat the checks

Run `tests/live/rebirth-lake-browser.cjs` in a disposable localhost checkout with the project's usual Chromium setup and `REBIRTH_QA_URL` pointed at its `haigen.html`. `REBIRTH_QA_OUT` optionally saves the game screenshots. The fixture draws the original outline into an empty transparent canvas, then checks the branch overlay adds colour to water but no alpha to fully dry pixels. It covers phone and tablet-sized Chromium, daylight and night, the real dry wreck approach and doorway/reload, and 676 unchanged terrain probes on the same save per layout. The measured bake slices are not frame-rate or device guarantees.

Run `tests/live/rebirth-lake-raft.cjs` with `GAME_PROFILE_URL=http://127.0.0.1:8917/haigen.html?rebirth=woodland` for touch walk-on, real four-direction steering, landing and dry-berth reload. The test uses a disposable save. Native Safari, further art approval and live deployment are not part of this pass.
