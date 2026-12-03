# Ember Mountain food and trade design

The mountain produces metalwork, not food. There is no forage action or automatic harvest for the four dwarves. A meal consumes one ration from their communal pantry. An empty pantry remains empty until provisions are delivered. Do not report a delivery before it arrives.

## First playable trade loop

1. The existing forge turns a reserved iron input into a real bar. Add one simple dwarven craft order once bars are available, such as an iron lantern hook or forged hinge set. Require its input and keep the finished piece in inventory until sale.
2. A trader, nearby settlement workshop, or player can buy that piece. Remove the piece and transfer gold in one transaction. If the buyer cannot pay, the stock stays on the rack.
3. The dwarves reserve gold and buy available food, starting with one optional player transaction and one Saltwick supply route. A completed delivery debits the gold, then credits a bounded number of rations. A missed or unaffordable delivery leaves a visible shortage, not a simulated success.
4. The pantry, purse, unsold stock and outstanding deliveries survive reload. While crew rest or eat, respect occupancy and wait between production batches. Protect work already underway rather than restarting it.

Prefer a small starting reserve and one honest trade loop to a simulated market with invented transactions. Test no negative stock, no duplicate purchase on repeated input or reload, controlled cold-start recovery, and availability when traders cannot travel. Nearby settlements and travelling merchants should expand the same loop later; optional resource buying and route AI should reuse the same ledgers.

## Implemented: player exchange

At the Ore tally, choose **Trade at the forge** to open the ledger. Opening it tells the smiths to set aside one finished bar for an Ember hinge set whenever their three workers are ready, current forge work is idle and the sale rack has space. Work pauses in menus, continues during active gameplay and saves an in-progress job. A set costs four gold from Haigen's existing purse and appears in Materials. The dwarves use the gold actually paid into their own purse to buy Haigen's prepared meals for two gold each, up to the pantry's normal limit. Camera visitors cannot transact. The UI does not invent trader stock or create any money. Saltwick and merchant delivery remain a later, separate step.
