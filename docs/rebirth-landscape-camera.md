# Rebirth woodland: clear view above the landscape controls

The centered joystick stays exactly where it is. In the compact landscape layout, the normal follow camera now lifts the tracked sibling’s feet above the joystick on screen. The adjustment is confined to the Rebirth woodland slice, uses the existing eased follow and dead zone, and does not take over during detached camera pan or right-stick look. It does not change movement, zoom settings, touch areas, camera view inside rooms, or classic/portrait/tablet framing. The two speech bubbles retain their existing content and duration, but when the compact landscape framing applies they prefer a side position with room for the whole bubble instead of crossing the speaker.

## Test evidence

Run `tests/live/rebirth-landscape-camera.cjs` against a disposable localhost checkout with the project’s Chromium/Playwright dependencies. `REBIRTH_QA_URL` selects the entry, `REBIRTH_QA_OUT` captures game images, and `REBIRTH_FRAMING_ONLY=1` runs the two compact-landscape comparisons without a full route.

The fixture compares each sibling’s on-screen feet and actual joystick bounds on 844×390 and 667×375 Chromium, checks that both visible thoughts clear their own speaker, and compares unchanged phone-portrait and tablet framing. The full route rechecks both build menus, furniture anchors, real touch travel from camp, wreck stairs, saved interior reload and dry exit. This is neither a native Safari result nor a production deployment.
