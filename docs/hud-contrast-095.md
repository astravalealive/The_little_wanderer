# Job 095: HUD and dialogue at noon and midnight

Patch 21's active name plate and bright need fills had pale lettering over
pale colours. A phone screenshot also showed the clock obscuring both
coin counts, and the tablet gear overlapped Use Tool. Hotbar labels became harder to read over light paths, and
the clock and thought bubble inherited too much colour from the scene.

The HUD now puts a narrow dark backing behind the four need labels;
each coloured fill is still visible on either side and updates normally.
The two names and coin counts have dark backings, with enough room above
the clock at the touch breakpoints; tablet and wide-phone gear sit clear
of both action buttons. Small hotbar text, action buttons,
the clock, and thought bubbles sit on darker versions of their existing
wood and bronze surfaces. No changes to the map, lighting or saves.

`tests/live/hud-contrast.cjs` sets time in a disposable local canonical
game and checks actual composited pixels behind small HUD and speech
text. The harness lets the game render the chosen phase, briefly holds
the scene for aligned screenshot pairs, then releases it. It covers
phone portrait and tablet landscape, full and low needs, and Inca's
meter set selected with the real control. The sampled 4.5:1 threshold
follows the [W3C small-text contrast guidance](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).
Screenshots also show both coin counts clear of the clock. The tool-hit check
runs in both layouts and after resizing to a landscape phone.

This is a focused touch Chromium check, not an accessibility audit
or a native iPhone/iPad Safari playtest. Real screens in bright outdoor
light have not been measured.
