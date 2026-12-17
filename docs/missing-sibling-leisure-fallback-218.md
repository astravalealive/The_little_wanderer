# P218: Missing sibling downtime script

If the browser fails to load the separate shared sibling downtime
script, skip only that optional behavior instead of throwing on every
world update. Manual seats, movement, doors, the world clock and saves
do not need that module. A normal reload with the script present restores
downtime. No cache wipe or save reset is needed.

The browser test deliberately aborts the script request, exercises both
sibling fallback branches and the real touch cottage entry/exit, confirms
inventory survives, then reloads with the dependency restored.
