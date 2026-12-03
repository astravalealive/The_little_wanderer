# Existing-save and recovery rehearsal (081, 090)

These are localhost checks against the canonical `haigen.html`, never a
reader or writer for a player's browser. The fixture is synthetic, with
different inventory and gold totals for each sibling.

## Before publishing

1. From the release checkout, run `node tests/haigen-module-smoke.cjs`.
   Its save check reads the actual engine named by the canonical page,
   including older inline builds, and exercises corrupt bytes, fallback order,
   blocked writes and a backup that already exists.
2. In one terminal, from repository root, run
   `python3 -m http.server 8766 --bind 127.0.0.1`.
   In a second, with developer Chromium/Chrome and Playwright available, run
   `node tests/live/sibling-save-restore.cjs`. If needed, set
   `PLAYWRIGHT_MODULE` to the installed Playwright module path,
   `CHROMIUM_EXE` to the browser executable and `JSZIP_FILE` to a trusted
   local copy of the game's pinned JSZip 3.10.1 dependency.
3. Require three passing scenarios before signing off: existing primary
   save; damaged primary with valid fallback; and damaged primary with an
   earlier backup already in place. Verify that both siblings can be selected,
   that each keeps their own goods and gold, and that a second load works.
   The valid fallback and damaged backup must retain their original bytes.
   If an earlier backup exists, autosave must not overwrite either damaged
   record while playing from the fallback.

Do not clear site data or use `?restore=1` as a diagnostic on a player's game.
That parameter skips the normal primary slot but does not disable autosave.
For a player-reported failure, preserve any copies they already have; rehearse
restoration in a separate throwaway browser profile on localhost first.
This test does not export a player's save or establish compatibility with
every historical save or native iPad Safari.
