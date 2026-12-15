# Rebirth: landmark rendering at the Forgotten Landing

Patch 188 research, exact engine and main base `9233bd0622e2857ac378c849cecf2d63b0cd5c0a`.
The public engine matched the checkout before testing. Nothing was edited in
the live game, and no personal save was read or written.

## Setup

The camera sits at the validated dry wreck approach (960,821), in both
844×390 and 1024×768 Chromium touch viewports at DPR 2. The first pass splits
the non-facade fixture group into the landmark callbacks, Sacred Grove trees,
art/cart/workshop, burrows, furniture, startup cleanup and other fixtures.
The second profile loads a disposable Day 155 saved fixture, with a built
camp and the existing cottage and hearth. Both saved and fresh canonical
boots had no cleanup markers; no claim is made about an unfinished legacy
cleanup quest. Each mode reverses order on the second pass. The game’s normal
simulation is frozen to hold each view, and all art is restored for the
screenshots. These are not walking FPS or tests on native Safari.

Run `tests/live/rebirth-fixture-split.cjs` with localhost on port 8962.
Set `ESTABLISHED=1` for the Day 155 fixture. Optionally provide
`PLAYWRIGHT_MODULE`, `CHROMIUM_EXE`, `JSZIP_FILE`, `OUT_DIR` and `REBIRTH_URL`.
Raw rows: [fresh](rebirth-fixture-split-188.jsonl),
[existing save](rebirth-fixture-established-188.jsonl). Reported intervals are
medians of window medians; lower is better. Single wrapper timings are not
GPU costs and can shift from one callback to another.

| Render group temporarily omitted | Fresh landscape | Fresh tablet | Day 155 landscape | Day 155 tablet |
|---|---:|---:|---:|---:|
| None | 50.0 ms | 83.3 ms | 50.0 ms | 83.3 ms |
| Landmark group | 33.3 ms | 75.0 ms | 33.4 ms | 66.6 ms |
| All tested non-facade fixtures | 33.3 ms | 66.6 ms | 33.3 ms | 58.4 ms |

The active landmark group was three callbacks in each base window. No
consistent median advantage appeared when omitting only market/workshop,
grove, furniture, or burrows. The grove queued 25 callbacks in the landscape
view and none in the tablet view; the landscape omission was still flat.
The narrow lead is therefore the small landmark group, not the count of
offscreen tree draws or Day 1 markers. The ship itself is unchanged.

## Offscreen stone control and proposed change

The independent [landmark split](rebirth-landmark-bounds-188.jsonl) kept the
Day 155 fixture and disabled the stone, raven perch and troll stump
individually. Only the stone changed median callback intervals:

| Mode | Landscape | Tablet |
|---|---:|---:|
| All draws on | 50.0 ms | 83.3 ms |
| Stone draw unconditionally omitted (diagnostic only) | 33.4 ms | 66.7 ms |
| Perch or stump omitted | 50.0 ms | 83.3 ms |
| Stone skipped only when its halo was offscreen | 33.4 ms | 66.6 ms |

The release candidate does only the last of those, in the outdoor depth
queue. The conservative bounds include a 256-device-pixel fringe around the
art and glow and defer to the original draw if the transform is unsuitable.
Within view, the original art, shadow, proximity pulse, and depth order are
the same. No collision, learning, family visits or saves change.

Isolated RGBA comparison across the two viewports, three zooms, and seven
camera positions matched all 93,709,728 pixels. The actual loaded stone
was visible in 13 observations per layout, and the bound eliminated 4 and
6 purely offscreen draws, respectively. This was an isolated stone layer
comparison, not a whole-frame pixel equality claim. The static candidate
syntax and game build identity checks passed.

For baseline reproduction, launch `rebirth-landmark-bounds.cjs` from the
candidate's test directory against an exact P188 checkout via `FIXTURES`;
use `ESTABLISHED=1` and run the localhost server on that base. As above,
callback figures are from software Chromium emulation, not native Apple
test results or a promise of the same frame interval in other scenes.
