# Sibling conversation cooldowns (085)

A normal save already records the last conversation and the last discussion
of a particular camp need on the in-world clock. Reopening the game does
not skip the remaining cooldown. The fix ignores malformed or future
timestamps rather than silencing the siblings until the world catches up.
It changes neither the dialogue nor the existing intervals.

Run `node tests/haigen-module-smoke.cjs` for the deterministic tests,
including both cooldown boundaries and a corrupt-clock save. The module
test can also be run alone using `node tests/sibling-dialogue-reload.cjs`.
It fails on the old code when the saved conversation clock is ahead.

For the canonical browser smoke test, run
`node tests/live/sibling-dialogue-reload.cjs` with the localhost and
Chromium setup in the [save rehearsal](./sibling-save-rehearsal-081-090.md).
It positions the siblings together and advances the in-world clock to
exercise the actual encounter and storage code across two reloads.
It does not test unscripted pathfinding or native iPad Safari.
