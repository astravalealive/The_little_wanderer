# Raven Studio: acceptance checks

Use only the relevant rows. The checks below add review discipline, not a new mandatory runner or duplicated backlog.

| Function | Before acceptance |
| --- | --- |
| SENTINEL | Exercise the actual player interaction on phone and tablet layouts; check correct and rejected actions, obstruction, doorway priority, transitions and real return. For example, existing `tests/live/doorway-lighting.cjs`, `guard-access.cjs` and `combat-game-feel.cjs`. |
| CARTOGRAPHER | Survey every part of the changed footprint and entrance; demonstrate dry/walkable paths, correct sorting/occlusion, no lost stock/props. Test migration of affected saved placement, not only a fresh map. Existing `tests/live/woodland-guard-post.cjs` and `regional-follow-door.cjs` are examples. |
| ARTIFICER | Inspect actual rendered frames at ordinary and close zoom, different directions, daylight and relevant low-light/weather. Preserve scale, alpha, feet anchor, occlusion and hit geometry. Test reduced-motion and effect caps; compare files/bytes. An accepted sprite sheet alone is not a gameplay proof. |
| ARCHITECT | Prove the actual cause, plan, action, arrival and observable outcome, not only a status string. Include finite stock/cost, preemption, genuine scarcity, memory provenance, reload/resume, unchanged unrelated duties. Existing `tests/live/kev-supply-plan-browser.cjs` and `brian-sentry-duty.cjs` exercise real examples. |
| ENGINEER | Record identical seed, layout, zoom, route, duration and comparable conditions, with alternating controls where practical. Report p50/p95 timings, frames, data transferred and memory method; preserve interaction/render parity. Browser emulation is not native Safari. |
| GUARDIAN | Verify candidate is derived from current expected parent, changed paths match scope, script pins and manifest are current when runtime changes, applicable stages and detailed jobs all green, save/reload and prior failures covered. Confirm exact Pages result and independent public byte identity before calling a playable patch live. Never silently suppress a red test. |

## Evidence record (in the existing implementation issue)

- Baseline SHA / candidate SHA / changed paths.
- Primary role and relevant review roles; one-sentence expected player benefit.
- Command or actual entry point, fixture/seed and viewport, observed results and preserved invariants. For art, attach actual game frame where possible. For a performance claim, report comparable measurements. For saves, use disposable fresh and older fixtures.
- State **locally tested**, **staged**, **verified public**, **blocked**, or **not assessed** for each applicable layer. In particular record physical iPhone/iPad Safari, actual personal saves and controller/device tests as not assessed if not measured on those devices/saves.
- Red result: exact run/job, observed failure, reproduction attempts, correction and distinct exact rerun. If not reproduced, say so; do not infer a production bug from a flaky fixture.
- Release only through the existing expected-head process. Record verified playable URL and deployment identity; never label a draft PR or local preview a release.

## First use

P348 is the reviewed baseline (`3fd74273e72fcc5fb6ddbed316112a2eb984932a`). The combat and gathering feedback use an existing bounded pool; the previous red Kev supply fixture was held and strengthened without changing production Kev behavior. Nine exact corrected stage workflows and 29 detailed jobs passed; Pages and 21 public bytes were verified. These are prior evidence, not a claim that adding these documents runs those tests. The next proposed game-feel task is subtle configurable camera feedback, only if rendering and tap geometry remain aligned. If that cannot be established, defer it rather than break input.

This docs-only adoption is reviewable separately from game patches. No new automation, engine, credentials or costs.
