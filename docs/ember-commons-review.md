# Dwarven commons playable review

Use `forge-review.html?forge=3&room=commons` to start during supper in the Dwarves’ Mess Hall. Walk round the south of the table to the Saltwick pantry, or follow the east passage down to the bunkroom and head west to the mending bench. The original entry without the room parameter still starts in the Great Forge.

The formerly separate-looking rooms now have a working hearth, oak seats and table, stores for incoming provisions, four distinct wool blankets, woven runners and a quiet lamplit repair corner. Those are preview furnishings; the existing provisions, meals, bed stops and ore ledger have not been replaced. The new cupboards and bench are solid and inspectable without spending food. Supper is a staged shift using the real crew states, not a new timetable.

Tablet- and phone-sized Chromium exercised the isolated scene, inspection, return through the Gatehall, every existing crew route and all 4,446 sampled old walkable centres. The regular game and save remain unchanged; the preview resets on reload. Native Safari art and controls remain to be tested before considering promotion.

The supper revision draws a new seated silhouette only while each of the four residents is in the real meal state. It preserves the existing upper-body art, adds chair-aligned bent legs and lap bowls, and offsets tiny spoon gestures. The canonical renderer falls back to its existing meal art, and movement, sleep, production, collision and pantry consumption are untouched. The isolated phone/tablet test checks that all four actual meal states reach the new renderer with loaded frames.
