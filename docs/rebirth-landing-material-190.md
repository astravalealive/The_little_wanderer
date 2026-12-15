# Forgotten Landing: better separation between the bank and the trail

A continuous blue-green loam band sits just landward of the reeds and silt.
It counterbalances a narrow dry, warmer opening towards the wreck. This is
an extension of the existing woodland composition, not a replacement for
the shore geometry, water, or tree and character art. The field is baked into
the existing 512-world-unit ground chunks, not a new per-frame pass. The
roots, reeds, shadows, sprite depth, path use, collision, saves and weather
are unchanged. Classic does not use it.

## Checks
Compare against Patch 189 (`6b388ef90cfab82e1a41052415e7ec88907b5864`).
Save that engine to a temporary file and point `REBIRTH_BASELINE` at it.
Serve the candidate locally, set `REBIRTH_QA_URL` to its local `haigen.html`
and run `node tests/live/rebirth-landing-material.cjs`. Chromium compared
the exact bake lattice across a 5×5 chunk grid. 16,747 samples changed,
including 8,901 cooler and 1,115 warmer samples at the tested thresholds.
No alpha, off-region, shared-edge, or Classic differences.

Same-camera morning and simulated rain comparisons use synthetic game state;
no player's save is altered. See `tests/live/rebirth-camp-walk.cjs` for the
actual touch route and wreck entrance/reload regression. No performance or
native Safari claim is made.
