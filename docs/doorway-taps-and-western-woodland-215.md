# P215: Doorway tap recovery and western woodland flooring

If a tap loses pointer capture or ends outside the game canvas, drop
the unfinished gesture. The next primary touch can start fresh even
when an old touch never sent its end event. Multiple fingers still
cancel a tap; exit, camera movement, actual approach, sibling ownership
and building positions do not change.

The western forest uses the existing woodland base texture, leaves and
ordinary ground palette. The shoreline still feathers into land, and
existing terrain, deep water, collision, paths, trees and regional
identity do not change. This is not a new land connection.

The touch test exercises sound entry/exit alongside lost capture and
an out-of-canvas pointer end for both siblings. Regional A/B tests
compare terrain, routes, water and RGB data. Native iOS Safari and
the player’s personal save are not part of these tests.
