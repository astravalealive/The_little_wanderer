# Identifying the loaded game patch

The small corner label now shows the loaded publication revision (for example, P158), not just the compatibility version shared by several releases. The tooltip and accessible description give the full identification; older entries without valid revision metadata keep the compatibility label. The patch is read from the current HTML, never its URL or the update manifest. When a newer release becomes available, the existing update banner can still appear independently.

The badge is not a button, has no live region, and keeps its existing edge placement and pointer transparency. The compatibility version in the HTML fallback, developer HUD, browser title, release manifest, and update/save machinery remains separate. No changes to game simulation, saves, renderer or optional character mode.

Serve the real entry from localhost and run `node tests/live/loaded-patch-badge.cjs`. It covers phone portrait, phone landscape and tablet touch layouts, misleading URL revisions, a newer remote update, and missing revision metadata.
