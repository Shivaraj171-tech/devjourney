Each placeholder matches one helper you fixed this week. Which one gives the load in grams? Which one says whether it is too heavy? Start with the first line and run the checks after each change.
---
The distance comes in as millimetres, and the screen shows metres, so convert it. `must_stop` and `overloaded` give `True` or `False`, and you pick the words from that. When `temps` is `None`, the hot-joints line says `not read` and Grabby must not move.
---
Set `load` with `tray_weight(weights)` and its note from `overloaded(weights)`; `nearest` with `mm_to_m(distance_mm)` and its note from `must_stop(distance_mm)`; `hot` with `hot_joints(temps)` unless `temps is None`. `move` is "yes" only when none of the three things stops it.
