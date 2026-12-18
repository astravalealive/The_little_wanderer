# Load only the home interiors needed next
The four approved home interior PNGs used to download together when the game opened. The current home and the next reachable upgrade now load first. The progression path requests the next interior when an upgrade is earned, and entering or reloading a room can request the exact room on demand without a second request for an existing image.

- A fresh game retains level 2 as the next room and avoids downloading **8,221,384 bytes** for levels 3–5 at startup.
- The fixture with an earned level 2 requests only 2 and 3. Building the real level 3 home requests 4, not 5. Its physical entry, indoor reload and return were checked.
- The level 5 fixture opens and reloads with the exact level 5 interior, avoiding **7,888,984 bytes** for obsolete interiors. No art, furniture placement, collision, room state, or save format changes.

Run `node tests/live/rebirth-home-interior-load.cjs` against a local checkout using Chromium. Tests use disposable saves and real touch targets; no load-time or native Safari claim.
