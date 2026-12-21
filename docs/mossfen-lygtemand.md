# Mossfen's wandering lantern

## Folklore and fiction

- The Royal Danish Library's collection [Jydske Folkesagn](https://www.kb.dk/e-mat/dod/130013937401-bw.pdf#page=102) records stories of the *lygtemand*. The Danish historical dictionary [Ordbog over det danske Sprog](https://ordnet.dk/ods/ordbog/Lygtemand) describes lights over marshes and meadows sometimes understood as a supernatural being with a lantern that could entice travellers off-course.
- Sweden's [Institute for Language and Folklore archive](https://sok.folke.isof.se/records/ifgh02045_198264) records *lyktgubbar* around a bog on dark evenings, among other local variants. These are related motifs, not one fixed story or a claim about Viking-age sources.
- Mossfen, its amber lantern, Kev's post, the weather and character choices are game inventions. The named market Wanderer is not relocated or involved.

## Encounter

The light is confined to local shallows beyond Kev's burning marsh post in true night. Some nights it rests briefly and then crosses a shallow pool; it fades if left alone. Reduced-motion mode fades a stationary lamp. There is no new quest, combat, compulsory movement or damage. Pools are local visual dressing rendered from the landmark's original layout, not altered player physics or genuine water collision. Each route selected for the encounter excludes those visible pools and uses existing dry-ground/door/path/danger checks. No safe bank and return path means no scene. It starts at most once per eligible night, including after normal save and reload. An optional integer records only a night with an actual encounter; legacy saves need no migration. The pool art uses one lazily baked texture for all the shallows.

Ground mist is separate from the lantern and only appears on this marsh at night after actual rain has cleared, while ground wetness remains high. On a small share of those nights, an already nearby, moderately tired autonomous Haigen can pause at the dry bank, only while Inca is directly controlled and nearby. Critical needs, existing commitments, bad footing and danger all take priority. If Inca walks ahead back to the torch, he has to follow physically on a safe route. If left alone he returns by the checked route if available, or gives way to normal AI when the scene times out.

## Local verification

Serve the repo on localhost, then run:

```sh
GAME_PROFILE_URL=http://127.0.0.1:8846/haigen.html \
CHROMIUM_EXE=/path/to/chromium \
NODE_PATH=/path/to/playwright-core-and-jszip node tests/live/mossfen-lygtemand.cjs
```

The fixture uses real P293 terrain, placements, weather, actor stepping, motion preferences, real save and reload, and canvas output with controlled starting positions/time. It does not claim a natural overnight encounter in a real user save or native iPhone/iPad Safari sign-off.
