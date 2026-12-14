# Rebirth: Great Lake outline reuse (Patch 186 research only)

Keep the production renderer unchanged. Reusing an identical Path2D for the lake base fill and depth-wash clip did not produce a consistent whole-scene cadence gain. It also was not a device test.

- Exact base `21070fcf39a31d193b4d161dca5569eae1979d7b`; Chromium 131.0.6778.0. Same backing dimensions, transforms, effects and artwork. Synthetic Canvas comparison used the original and retained paths at three transforms in four views, in each of 844×390 DPR1 and 1024×768 DPR2. All 41,698,656 fill/clip comparison pixels matched. This is not a full-game screenshot equivalence claim.
- In the live-scene A/B within the local checkout, each parked view used baseline → retained → retained → baseline, with a brief warm-up and short sampled windows. Tablet north-shore p50 improved from 417/450 to 383/383 ms but p95 did not consistently improve. Tablet open-water p50 was 400/383 vs 417/384 ms and camp p50 stayed near 167 ms. The phone run overlapped another Chromium process; its mixed timings illustrate noise, not a standalone performance comparison. Callback intervals on this host are neither iPad estimates nor direct GPU time.
- Separately, the instrumented Patch 186 landscape route walked all five legs to the wreck approach on a real simulated touch joystick, about 1,072 world units. The run overlapped other browser work, so absolute timings are not a clean comparison. Canvas restore was sampled in several creature-paint stacks; this is a lead for an isolated submission/paint trace, not attribution of GPU cost to an individual sprite. Existing butterfly culling stays intact.

## Reproduce

From this research branch with its unchanged Patch 186 game, serve the repository on loopback (e.g. `python3 -m http.server 8962 --bind 127.0.0.1`). Install Playwright Core and JSZip in the disposable checkout; use Chromium with `CHROMIUM_EXE` if needed. Run this in isolation:

```sh
OUT_DIR=/tmp/lake-outline-evidence node tests/live/rebirth-lake-outline-186.cjs
```

[Raw callback intervals and pixel counts](rebirth-lake-outline-186.json). No published game assets, saves or gameplay were modified. Native iPhone/iPad Safari performance remains unverified.
