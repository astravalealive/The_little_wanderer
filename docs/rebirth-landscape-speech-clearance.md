# Woodland thoughts on landscape phones

On the camp-to-wreck walkthrough, Inca's exploration thought landed behind the Interact button. The side-placement rule cleared the speaking character but did not account for the controls at that actual screen position.

On narrow landscape views in the Rebirth woodland, the thought now looks for nearby empty space around both characters and the existing controls. A sentence is not drawn over the action buttons when no readable position is available; the thought remains in the journal. No change to text timing, journal contents, game saves, camera controls, joystick position or touch hit targets. Other profiles and portrait placement retain their previous rules.

`tests/live/rebirth-speech-clearance.cjs` recreates the landing close to the right edge and verifies that the old position intersects Interact while the same short thought remains visible without covering controls. It also verifies a longer Haigen thought. The tests cover 844×390 and 667×375 touch Chromium.
