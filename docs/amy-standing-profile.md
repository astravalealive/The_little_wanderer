# Amy’s standing side profile

Use the original proportions of every painted frame. The previous idle-only
width multiplier compared different poses’ torso spans, which stretched Amy’s
head, hair and body sideways when she came to a stop. No art was repainted or
recropped. Height, boot anchor, facing, walking frames, seated art, interaction
reach and character behaviour are unchanged.

`tests/live/amy-standing-profile.cjs` measures the actual renderer in both
standing side directions and compares the walk and front/back poses to
the original when `AMY_BEFORE` points to an unmodified previous engine.
`AMY_PROFILE_OUT` saves the in-game comparison. Phone and tablet viewports
in Chromium are covered; physical Safari is separate.
