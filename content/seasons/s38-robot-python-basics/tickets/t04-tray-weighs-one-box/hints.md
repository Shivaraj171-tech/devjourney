Run the checks. `tray_weight([1200, 800, 1500])` gives 1500, the last box. Walk the loop by hand: what is `total` after the first pass, the second, the third?
---
Each pass sets `total` to the current box and forgets what was there before. A running total has to keep the old value and add the new box on top.
---
Inside the loop in `tray_weight`, make the new total the old total plus the current weight.
