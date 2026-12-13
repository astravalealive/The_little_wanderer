# Haigen's older 2D silhouette

The approved 2D Haigen gains nine world units through the lower body. His face
and upper outfit are translated without enlargement, the boot soles stay on
the same baseline, and the original horizontal dimensions do not change.
The effect is render-only, with no collision, movement, footstep timing, or
save change. Inca and the rest of the family keep their original height.

Standing and walking sprites share the same vertical map, including regional
outfits, standing wading and the compact compatibility atlas. Painted carry
tools inherit the displaced wrist; the side-view bow leaves its stave clear
of the tunic. Archery arms and
prop translate without rescaling; visible tips and projectile origin use the
same lift. The resting, seated and dedicated deep-swim frames keep their
original silhouettes. Only Haigen's standing rain/painting anchors and
speech clearance are lifted.

In a local Chromium checkout, run `tests/live/haigen-proportions.cjs` against
`GAME_PROFILE_URL=http://127.0.0.1:9674/haigen.html`, with Playwright installed.
It compares the head and boot pixels in all four idle and walk rows, checks
untouched ground and equipment grip alignment, and uses real touchscreen
joystick movement. Set `PROPORTIONS_OUT` to save before/after camp shots.
The existing directional archery and carry regressions cover the action and
the point of departure.
