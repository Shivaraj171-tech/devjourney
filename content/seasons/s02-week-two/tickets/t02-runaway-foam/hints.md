You already know where the two bugs are: the lines you flagged in yesterday's review. Run the tests and match each failing check to one of them.
---
A percent of `15` means 15%, so divide by 100 and round down, the way `pick_speed` rounds down with `//`. For the tray: a function that changes something outside itself (like the list it was given) has a *side effect*. `weight_with_foam` only needs to *work out* a number, so it shouldn't touch `weights` at all.
---
In `foam_weight`, take the percent of the weight: multiply, then floor-divide by 100. In `weight_with_foam`, delete the line that appends to `weights`, and return the tray's weight with the foam added on top.
