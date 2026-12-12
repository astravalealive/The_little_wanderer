# Haigen rigged walk trial

This is the normal game with an opt-in animation renderer, not a separate world
or save. Add `haigenRig=1` to the URL. Use Haigen, level-one woodland clothing
and Hands on dry ground. Remove the parameter to return to the original walk.
Tools, swimming, gatherings, interiors and other outfits keep the existing art.
The default game does not request or use the atlas.

The source model reconstructs a 3D mesh from Haigen's four approved painted
views. Its bones drive knees, ankles, arms and torso; the original directional
paints remain the surface color and alpha. Bake from the same orthographic
camera scale and ground reference into a 9 × 4 sprite atlas: idle plus eight
walk samples in down, left, right and up rows. This preserves the family art
without introducing live 3D lighting or a new renderer. Movement still follows
the existing controls, collisions and simulation; only the drawing changes.

The hosted browser check drives the actual central touch stick in four
directions on phone and tablet Chromium and verifies the existing torch pose
takes over. This is not a native Safari test and does not cover a new action set.
