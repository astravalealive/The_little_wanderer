# Rebirth camp stools and woodland route

The two existing camp stools now use original painted timber artwork in the optional Rebirth renderer. Kev’s has dark wood and a plain stretcher; Big Nanny’s has warmer wood and a small carved diamond detail. The seat height and ground contact are unchanged. The approved separate chair still replaces Nanny’s stool when built. Character frames, furnishings’ draw order, interaction radii, collision and save flags are unchanged. Classic mode retains its original stool render. The two small canvases are cached, not built each frame.

## Playtest

Use a disposable localhost checkout of the branch and run `tests/live/rebirth-camp-walk.cjs` with the usual Playwright dependencies. Set `REBIRTH_QA_URL` to the entry URL and optionally set `REBIRTH_QA_OUT` to capture frames.

The fixture stages the original grandparents’ anchors and sitting poses, then calls the real renderer. It checks identical furniture/actor order and positions in classic and Rebirth, separate original chair artwork after construction, and stable stool blits. It then places Haigen in front of the main shelter once. Physical touch input drives the entire dry route through the woods to the wreck; the fixture never writes his position again before the actual doorway. It touches the stairs, verifies Haigen enters, reloads while inside, and touches the exit back to dry ground. The phone/tablet screenshots also show the current paths, canopy shading and lake palette together. Native Safari and the owner's actual save remain untested.
