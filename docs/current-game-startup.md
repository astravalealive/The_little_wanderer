# Current game startup
The public root and `index.html` now lead straight to the canonical `haigen.html` without forwarding old query parameters. The former Ember raven demo is preserved byte-for-byte at `ember-raven-demo.html`, on the same origin and storage key. Main-game URLs, save keys, and artwork are unchanged.

Cooking, dropped meat, and spoilage effects load three textures only when their corresponding draw path is used. The assets are retained, including the existing fallback artwork. A retired V391 woodland-floor function and its exclusive cache had no call sites and were removed from the main engine; the current woodland renderer is untouched.

The fresh-opening Chromium test covers root and explicit index links, retaining the current game and old demo saves, zero requests for those three textures at cold boot, and on-demand requests with valid decoded images. Native Safari and full startup timing are separate measurements.
