# Great Lake depths encounter

Only completion and reward ownership are added to the existing save.
Fish, frogs and normal raft controls are unchanged. The guardian and
brine-worn wreck plates are generated at small native pixel sizes and
reused; no extra asset requests are needed.

The encounter sits at the centre of the dark western basin. The surface
ripples and a submerged shadow give it away only to a raft nearby.
Investigating is optional. The narrowing water marks the target before
a breach; paddle outside that ring three times in succession. There is no
inventory penalty for a missed dodge or retreat, and an interrupted reload
returns the raft to its own departure bank. An exposed wreck remains after
reload. Recover its bronze sounding line once and use it from the backpack
while afloat to distinguish shelves, slopes and deep water.

Run `node tests/lake-depths.cjs` for phase and persistence checks. The real
lake smoke test is `node tests/live/lake-depths.cjs` with the localhost
configuration in [the save rehearsal](./sibling-save-rehearsal-081-090.md).
Set `DEPTH_CAPTURE` for warning/guardian visuals. The default replay uses the normal Collect button and real raft movement
with a shortened test clock. Run with `DEPTH_TOUCH=1` to use the touch
joystick from the original dock, find the cue at normal speed, dodge
three telegraphed strikes and collect the reward. Only the starting
position at the already-built raft is staged. Native iPad Safari and
a first-time human exploration session were not tested.
