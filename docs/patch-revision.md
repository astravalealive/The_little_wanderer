# Same-build patches and the update notice

The previous notice only compared the engine build number. Several releases all used V588, so an open browser tab could miss important changes without an update notice, even though the published game already included them. The engine and save format are still V588.

The existing script restamp command, `node tests/script-cache-contract.cjs --write`, now writes a patch revision to both the canonical game entry and its version manifest. It advances only when the restamped entry changes, including changed script fingerprints. The smoke checks reject inconsistent or stale release stamps. If a non-script asset is changed, restamp its reference in the entry or bundle before running the release stamp.

The game displays an update notice for a newer patch of the same build. It does not reload automatically. On tapping Update now it saves first, refuses to reload while at sea or if save writes are blocked/fail, and opens a freshly requested URL on the same origin while preserving the existing query options and save. Older pre-fix tabs need to open a fresh link once; the old checker cannot detect this first same-build patch. The isolated Ember preview is not changed.

Reproduce locally with `node tests/live/game-patch-update.cjs` and the same loopback serving and Chromium environment as other live tests. The test exercises the actual touch update button with an intercepted newer manifest, confirms a blocked save does not refresh, and verifies the same adventure reloads after a valid save. Native iPad Safari remains untested.
