# Phone steering layout

On a phone, tap the gear in the Adventure Menu, then **Stick: left** to
switch to **Stick: right**. Both action buttons move beside the joystick, so
you can still interact and use tools without reaching across the screen.
Tap the setting again to restore the existing layout.

The choice lives in this browser independently of the game save. It works
in phone portrait and landscape; tablets keep the original layout.
Keyboard, controller, gamepad detection and joystick input are unchanged.

Run `node tests/live/phone-steering.cjs` against the isolated test server
with the browser variables used by the other live tests. The test checks
thumb reach, real touch movement and release, avoiding overlap on compact
screens and persistence after reload. Real iPhone/iPad Safari remains to
playtest.
