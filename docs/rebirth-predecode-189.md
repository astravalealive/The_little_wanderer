# Patch 189: bounded two-sheet predecode trial

The live game stayed at `6b388ef90cfab82e1a41052415e7ec88907b5864`.
Its public game entry, version and engine matched. This is a diagnostic
branch; the production engine, assets, saves and rendering rules were not
edited.

The 13:00 trace found two recurrent files: the adult rabbit sheet
(roughly 22–25 ms per measured decode) and the merchant sheet
(roughly 12–20 ms). This tests whether calling the browser's existing
asynchronous image decoder once for each of those same images helps actual
play. It does not create separate images, change source URLs, alter atlas
crops, or insert a new delay in the game. The work begins only after the
world and its UI are ready. It skips an image if it is not completely
fetched, unsupported, hidden or past the bounded start window. At most two
jobs run serially. A rejected decode stays a diagnostic fallback and does
not stop rendering. The control does none of this work.

Both conditions use the exact same five-leg touchscreen walk to the wreck
on synthetic Day 155, in fresh isolated browser contexts. The emulator is
Chromium 143.0.7499.4 with software Canvas and software compositing, DPR 2,
at 844×390 and 1024×768. Within each layout the order alternates across
the two pairs: C-W/W-C on the phone and W-C/C-W on the tablet. The browser
process, environment and in-route tracing are the same for both conditions.
The test does not await a decode before issuing joystick input. First
observed progress includes automation overhead; ready time includes the
normal emulator launch/load variation. Neither is a native-device result.

The after-walk scratch test reuses the actual images to map Skia IDs to
known files, then hashes every pixel of each isolated original atlas.
It runs outside the scored window and does not touch the live canvas.
Two full-sized RGBA32 surfaces for these files would occupy about 9 MiB
before cache, stride or duplication overhead; actual decoded-cache
residency on an iPad was not measured. A resolved promise doesn't prove
that Chromium retained the image or avoided a decode during the walk.

## Reproduce

Serve the pinned Patch 189 checkout on localhost, then set the regular
`FIXTURES`, `REBIRTH_URL`, `CHROMIUM_EXE`, `PLAYWRIGHT_MODULE`,
`JSZIP_FILE` and `OUT_DIR` test options.

```sh
TRACE=1 node tests/live/rebirth-predecode.cjs > "$OUT_DIR/windows.jsonl"
python3 tests/live/rebirth-predecode-summary.py "$OUT_DIR/windows.jsonl"
```

Keep raw trace recordings local. Do not infer native Safari, sustained 60 FPS,
or performance on the owner's own save from the synthetic runs.

## Result: do not ship early decode

All eight dry touch routes passed. The full RGBA SHA-256 of each original
atlas agreed across all eight runs, confirming identical pixels in the
two isolated original sheets. No sprites, water, frogs or route actions
were removed. The trial did not remove the later route decodes; the trace
recorded both the requested decode and another decode during normal
game drawing. The [HTML Standard's image decode contract](https://html.spec.whatwg.org/multipage/embedded-content.html#dom-img-decode)
does not promise that decoded data will stay ready for a walk several
seconds later. The trace shows the duplicate work, not why it was redone.

| Layout/pass | Ready, s | First progress, ms | Walking p95, ms | Requested two-sheet decode, ms | Later two-sheet decode, ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| 844-1-control | 7.17 | 423 | 66.7 | 0.0 | 39.7 |
| 844-2-warm | 7.87 | 427 | 66.7 | 27.8 | 29.1 |
| 844-3-warm | 7.90 | 448 | 83.2 | 48.1 | 27.0 |
| 844-4-control | 7.87 | 472 | 66.7 | 0.0 | 24.3 |
| 1024-1-warm | 7.33 | 478 | 100.0 | 51.4 | 36.0 |
| 1024-2-control | 7.50 | 467 | 100.0 | 0.0 | 20.0 |
| 1024-3-control | 7.07 | 378 | 100.0 | 0.0 | 37.2 |
| 1024-4-warm | 6.98 | 392 | 83.4 | 46.3 | 37.5 |

[Paired walk data](rebirth-predecode-walks-189.jsonl).

## Separate file-size check

As a separate offline experiment, encode the same two sheets as lossless
WebP without resizing or changing the atlas layout. Compare all pixels
decoded by Pillow and all rendered Canvas RGBA pixels in Chromium. No
WebP trial was inserted into the game route or published as game art.
 At least one Canvas comparison differed, so these files are not a pixel-equivalent replacement.

| Sheet | Original | Lossless trial | Reduction | Canvas pixels changed |
| --- | ---: | ---: | ---: | ---: |
| dylan_adult_rabbit_8x8_transparent.png | 2,016,452 bytes | 1,531,634 bytes | 24.0% | 6,363 / 1,572,864 |
| merchant-complete.png | 597,208 bytes | 417,094 bytes | 30.2% | 199,119 / 786,432 |

[Raw pixel and file-size results](rebirth-predecode-lossless-189.jsonl). Smaller downloads are not proof of faster decoding. Next test these unchanged-pixel versions only if the result is exact, then recheck cold startup, atlas/Safari fallback and frame stalls on the real route before considering a release.

All 8 requested decodes (2 in each warm run) resolved, but the same two
images decoded again later in every warm walk. Walking p95 was unchanged in
two pairs, worse in one and better in one. Ready and first-input response
did not show a consistent benefit. The warm work was rejected, rather
than trading a proved extra cost for mixed route results.

On the format trial the differences were only at partly transparent
pixels. On solid moss and stone backdrops, the largest difference was one
8-bit channel step for either image; dimensions and alpha matched. This
is still not bit-identical in browser compositing, and it says nothing
about reduced decode stalls. Keep the original atlases. For the next
graphics pass, prioritize steady draw costs and visual coherence on
First Clearing → Forgotten Landing. If testing a smaller asset again,
prefer a PNG-preserving, color-managed method and repeat the full Canvas
identity test before a route benchmark.

Reproduce the standalone format check with the game checkout at
`$FIXTURES`; the browser check intercepts only a local test origin:

```sh
python3 tests/live/rebirth-predecode-lossless.py "$FIXTURES" "$OUT_DIR/lossless"
node tests/live/rebirth-predecode-canvas-check.cjs "$FIXTURES" "$OUT_DIR/lossless"
```
