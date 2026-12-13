# Forgotten Landing: defer art for the completed repair

The restored Hall of Visions facade is 3,029,369 bytes. A fresh camp and an unstarted wreck repair do not use it. The normal game still eagerly loads the original wreck; the first actual repair starts loading the finished facade in advance. A saved repair or completed Hall starts it when the relevant world or ship scene draws. If the facade is still loading, the wreck art remains as a temporary visible fallback without re-enabling the wreck contents or interactions.

This is a request-budget change, not a reduction of texture quality or runtime frame-time claim. Both original PNGs, repair costs, door logic, touch controls, save format, map positions, physical walkways and scripted actions are unchanged. No new asset or dependency is added.

The existing camp touch-door test counts actual facade requests. It checks fresh camp, visiting the original wreck, inadequate stock, preloading on the first paid repair, its next two actual repair actions, mid-repair reload, finishing and reopening the completed Hall. The harness uses disposable Chromium profiles; native Safari and the owner's save are not covered.
