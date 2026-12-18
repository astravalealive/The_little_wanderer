# Make the Repaired Hall preview match at the steps

Before this change, selecting Repaired Hall changed the cutaway outside, but the physical stairs still opened the old longboat whenever the player had not earned all three repairs.

With Repaired Hall selected, both siblings now enter the same furnished studio they can see from outside. It is explicitly a look-around preview: it neither grants a repair nor modifies supplies, paintings or furniture, and never saves an interior occupant. You can walk back out normally; reloading returns to the ordinary outside position and clears the preview, as before. With the preview off, an unrepaired hull still leads to the old wreck and the earned repair workbench. A fully repaired Hall remains usable as Inca’s studio.

The browser test selects the real Developer testing menu, taps the actual roof and steps, walks indoors, checks normal and preview entries, then reloads without losing any earned progress.
