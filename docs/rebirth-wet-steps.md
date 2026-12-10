# Rebirth: muddy boot prints and shallow-water footfalls

Haigen and Inca leave alternating left and right boot marks where the damp woodland bank or wet nearby trail can take an imprint. They stay only briefly and fade within about 2.5 seconds. Where a foot lands in the lake's walkable shallows it sends out a low ripple and a few droplets that follow the step, then settle in under 0.6 seconds. Reduced motion leaves quiet touch ripples, not airborne droplets.

Contacts use actual actor movement and are placed in world coordinates. They do not fire from elapsed time alone, when idle, or when an actor is moved a long distance in one frame. The existing shore/depth, jetty and collision rules distinguish feet from water, dry ground and raised decks. This pass replaces only the extra motion ripple from the old Woodland wading overlay; other coasts and Classic keep their former art. There is no new resource, walkable geometry, AI setting or save state. The bounded contact list is temporary and culls by viewport.

The regression fixture stages the disposable save on a continuous, existing bank approach, uses real touch input to walk from dry land into the lake, and checks contact surfaces, alternating prints, visible droplets, reduced-motion behavior, no idle emission, fading and reload. Classic is checked separately. This does not establish frame pacing on physical Apple devices.
