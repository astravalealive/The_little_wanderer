# Rebirth: Kev’s side walk and Inca’s dusk route

Kev's first new production strip is a right-facing four-frame walk, mirrored as before for left. The creator-selected portrait guided identity; the shipped side atlas guided the game silhouette and the original cap and sole anchors. One shared scale normalizes the four frames into 192×192 transparent cells. Only moving side poses in the Rebirth woodland use the new tile strip. Idle, up/down, seating, resting, the gameplay routines and classic mode retain their original assets.

The four frames have solid-sprite top at y=26–27 and sole line y=182, with no near-white opaque edge in the build check. Real resident movement drew all four correctly mirrored frames in each direction over 243–250 world units on phone portrait, phone landscape and tablet Chromium.

The same wooded benchmark also passed for Inca at dusk. At 390×844, 844×390 and 1024×768 she walked about 1,122 world units using actual touch movement, entered the wreck, kept its room on reload, exited dry, and left Haigen outside throughout. These fixtures use disposable saves, not an owner save.

Use `tests/live/rebirth-kev-side-walk.cjs` and `tests/live/rebirth-inca-dusk.cjs` with the usual localhost Chromium/Playwright setup. Set `REBIRTH_QA_URL` and optionally `REBIRTH_QA_OUT` for captures. No production rollout or native Safari result is implied.
