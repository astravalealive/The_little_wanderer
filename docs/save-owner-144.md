# One writer for the local game save

Two already-loaded browser tabs can both see identical save bytes. Comparing
with a tab's starting snapshot is still useful, but by itself it cannot stop
both tabs from writing at nearly the same instant.

The canonical game asks the browser for one same-origin exclusive lease before
loading or migrating the save. That tab retains its synchronous, compared save
transactions. A second tab cannot write, reset, replace a damaged-save backup,
or commit showroom stock. It can export a backup locally. Close the writer and
use **Reload latest save** in the waiting tab to continue. Do not grant ownership
to a page that was resumed from history with old in-memory state. Offline saves
still stay on the device; there is no new account, network service, or file
format. The isolated forge review is unaffected.

Browsers without the necessary API retain the previous guard and get one-tab
advice. Tabs open from older builds do not share the new lease: close old copies
when updating. This does not coordinate distinct browsers or devices.

The browser check opens both full game renderer tabs in one disposable origin,
checks concurrent writes and a blocked reset, reloads the owner, and hands over
through the real reload button. It also exercises the persisted history callbacks
directly. The separate older-tab and corrupt-save tests still run. Chromium phone
and tablet layouts are not native Safari or owner-save verification.
