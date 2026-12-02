Don't skim. For each function, read the docstring first (what it promises), then check that every line keeps that promise. Try `foam_weight(2000, 15)`: how many grams is 15% of 2000 g?
---
There's one bug in each function. In `foam_weight`, check the units: is `percent` 15 or 0.15? In `weight_with_foam`, the docstring says the list "must not change". Which line changes the `weights` list?
---
Flag line 17 (`return int(boxes_g * percent)` never divides by 100) and line 27 (`weights.append(foam)` puts the foam into the tray list). Then submit.
