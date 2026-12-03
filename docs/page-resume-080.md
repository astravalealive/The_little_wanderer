# Safe background and resume

Job 080. When the game is hidden or cached by the browser, the frame loop skips simulation and the first visible frame has zero elapsed simulation time. Leaving the page clears transient keys, joystick and camera gestures. A controller held through a switch is ignored until it returns to neutral. The change does not alter the save format or intentionally elapsed real-world resource timers.

`tests/live/page-resume.cjs` uses a tablet-size touch Chromium viewport, a real browser touch event, emulated gamepad input, and controlled visibility/page-transition events. It checks that a 30-second hidden interval does not advance the game clock, stale input cannot Collect or Swing, and fresh input works after return. It does not simulate a real iPad's OS suspension or prove a true Safari back-forward-cache visit. Those remain pending.
