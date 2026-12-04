# First camp buildings (086)

A new garden was absent from both the normal touch target list and the
nearby Collect candidates. Tapping the visual garden plot exposed the
developer tier control rather than the material-priced build menu.

- Include the garden in normal building interactions without changing
  where scenery is cleared or how the garden is rendered.
- Preserve the fast tier controls for explicit developer previews
  (`?campEditor=1`), never in the normal game. Preview tier changes still
  use the local game save; use a disposable browser profile for previews.
- No free crops: the first build now tells players to plant seeds instead
  of implying they already have vegetables growing.
- The existing food store is a shared pantry, not a separate building
  purchase. It displays supplies without a second deposit. No food-store
  assets, recipes, existing farm slots, or save keys changed.

The regression in `tests/live/first-camp-builds.cjs` starts with empty
browser storage on the canonical entry. A loopback-only Playwright hook
positions Haigen at each real site and uses an exact construction
budget to exercise both insufficient and sufficient materials, because
the current development build provisions a starter test inventory. Collect,
plot touch, build buttons, and reload all use the game's actual UI.
Gathering that budget and native iPad Safari are not covered by this check.
