# Rebirth: Big Nanny’s side walk

Big Nanny has a four-frame walk for the two horizontal directions in the Rebirth woodland. The creator-selected artwork guided her silver hair, glasses, face and earrings. The shipped in-game shawl, pale sleeves, teal skirt and small patterned border are retained so she does not switch outfits when starting to walk. The four frames use one scale, a common head centre and the original sole line in 192×192 transparent cells. The original world draw size is unchanged.

Only the moving horizontal strip is new. Up/down, idle, sitting, rest and cooking keep the same assets and logic. Big Nanny's carved chair remains an independent original prop; the strip contains no furniture. The new strip loads only for this move in Rebirth and falls back to the old art until ready.

The production atlas has the same solid-sprite top and sole line in all four cells, no opaque white outer fringe and no saturated red matte at the tested opacity. Naturally bright silver hair inside the sprite is not treated as trim. The browser fixture tracks every rendered frame during a real on-foot task in both directions and verifies horizontal mirroring, original render size and classic/other-pose fallbacks.

Use `tests/live/rebirth-nanny-side-walk.cjs` with the project's localhost Chromium/Playwright setup. Set `REBIRTH_QA_URL` and optionally `REBIRTH_QA_OUT`. Native Safari, personal saves and production are not covered.
