# Keeping Inca visible behind woodland crowns

On the existing dry bank at Forgotten Landing, the large oak just south of the wreck could cover most of Inca during manual play. The old foliage assist considered Haigen, companions and Niko, not the controlled Inca.

Rebirth woodland now gives controlled, outdoor Inca a limited fade only when walking behind a nearby crown. For the painted tree variants the fade follows their existing draw dimensions; the older woodland art uses its approximate canopy envelope. The tree remains partly opaque and returns to full strength outside the overlap. Classic, foreground ordering, the existing Haigen and companion fade, collision, pathing, assets and save format are unchanged.

For local review, serve the repository on loopback and run `node tests/live/rebirth-inca-canopy.cjs` with `REBIRTH_QA_URL` pointing to the real game entry. The fixture finds a dry crossing at an existing woodland tree, starts Inca at one end, and moves her with actual touch input after selecting her HUD portrait. It checks occlusion, recovery and a dry foreground crossing. Chromium phone and tablet layouts are not native Safari coverage.
