# Offscreen wildlife update budget (job 078)

Patch 28 already steps distant woodland deer and songbirds at a reduced cadence. It keeps full-rate updates near the player and camera, with separate companion and danger rules. No further throttling is included in this change.

On the canonical game in an isolated tablet-sized Chromium session, the target deer and songbird each received eight of 60 fixed 16 ms simulation steps offscreen. Both got an immediate catch-up step capped at 50 ms when the camera returned, then all 19 following 16 ms updates. Both passed the normal viewport draw path. The camera is staged for repeatability, not driven by touch, and this checks update cadence rather than subjective animation smoothness.

A local A/B benchmark alternated seven 180-step runs at each setting with the same scene, initial actor snapshots and clock. The temporary control forced full-rate updates: 36 songbirds, four woodland deer and 123 regional actors took a median 0.283 ms per step versus 0.239 ms with the existing budget. This approximately 0.044 ms difference is for instrumented CPU simulation only, not rendering, device frame time, or an FPS gain. Preserve the current budget; this is not evidence that further throttling is a productive optimisation. Frogs, ducks, lake population, attacks and save logic were not modified. Actual iPad Safari is unmeasured.

Run `node tests/live/offscreen-wildlife.cjs` against a disposable local canonical game with the HUD workflow's browser configuration. Cadence and draw entry are asserted; the timing values are diagnostic, not a hardware-dependent gate.
