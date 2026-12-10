# Rebirth woodland: cold ground paint
The optional Rebirth renderer skips biome blends that cannot touch the current ground chunk. A conservative box includes the original maximum coordinate warp and the full ripple/blend margin. Remaining biomes keep their original indexed ripple and compositing order. Classic mode still evaluates the full palette; terrain shape, movement, wildlife, input and save behavior are not affected.

A previously tested one-chunk idle warm-up is not included. Forced idle slices produced identical chunks and never evicted a visible tile, but the actual moving Chromium game did not receive useful idle time before either crossing. Cutting redundant work avoids relying on that idle budget.

## Chromium evidence
Phone-size 390×844 and tablet-size 1024×768 passed 54 complete chunk comparisons, 884,736 pixels total, with no pixel differences. Cases span all biome edges, inland/shore and distant regions. For these cases, applicable biome lists averaged 38 entries per 216 checks, rather than visiting every palette entry per pixel.

| Layout | Camp ground chunks, median | Dense woodland ground chunks, median | New chunks during one walking crossing |
| --- | ---: | ---: | ---: |
| 390×844 | 171.9 → 146.3 ms | 140.2 → 126.7 ms | 96.6 → 65.6 ms |
| 1024×768 | 156.7 → 101.9 ms | 210.1 → 192.2 ms | 61.0 → 52.2 ms |

Cold values are measured after a deliberate ground cache reset, three alternating passes each; crossing values are one real key-driven crossing per mode across the same dry approach and new tile set per layout. These are ground generation time, not the whole frame or a frame-rate promise. Native Safari remains untested.

To repeat, use a disposable localhost checkout. Serve on 8912 and run `node tests/live/rebirth-ground-cull.cjs` with the existing Playwright and JSZip development dependencies. Rebirth stays isolated; no production preview or merge is implied here.
