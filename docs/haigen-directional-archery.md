# Haigen’s directional archery
Dry-land play uses layered 2D poses in four directions over the approved face, outfit and feet. One tap steps through raising, drawing the bow or aiming the crossbow, then releasing and settling back into the carry pose. Sleeve and hand layers use the original pose as their anchor; the bow string and loaded projectile follow the animated hands. No replacement character model or save fields are used.

The final sprite has an authored tip marker. The new arrow or shorter bolt starts at that point before the flight update moves it. The shaft and feathers trail behind the marker in both renderers. Equipping another tool, switching characters, pausing or leaving the dry action scene cancels a pending shot. A canceled general shot spends no ammunition. Krakkle, Grumgullet and Thrummaw keep their earlier encounter-specific rules; those encounters use a visual flight path without applying a second hit. The launch queue is temporary and never saved.

Browser checks drive the real Use and hotbar controls, compare the first projectile position with the on-screen marker, and cover four directions, both items, cancellation and the existing encounter rules.
