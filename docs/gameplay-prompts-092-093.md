# Gameplay prompt readability (092–093)

The raft hints, egg cue and unbuilt camp plot names previously scaled with
terrain zoom. At wide zoom the type shrank; at closer zoom the labels
could end up underneath the HUD. These cues now use fixed
screen-pixel type and select a clear position near the object. The
camera, walk-on rafting, Collect behaviour, eggs, and door triggers are
unchanged. Landmark names still show on approach, and take precedence
when a nearby action cue needs the same space.

Long world notifications now receive a reading window based on their
text (3–11 seconds). The notice sits away from the corner HUD and hand
controls, remains non-interactive and stays hidden in menus. Story
dialogue and character speech timers are unchanged.

The browser regression exercises tablet portrait and landscape at game
zoom, verifies two smaller HUD layouts, reads real canvas text and taps
Collect on the raft, coop plot, garden plot and eggs. It stages positions and the egg count only;
native iPad Safari has not been tested.

The canonical release check now stamps the local stylesheet as well as
scripts so an old cached HUD cannot outlive this patch.
