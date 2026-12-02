Start with `trip_weight`: copy the three lines that work out `total` from `screen_report` (a correct copy) into it, and `return` the weight instead of formatting it. Run the tests: the `trip_weight` checks should go green.
---
Now replace the maths in each message with one call to `trip_weight`, storing its result in `total`. Pass the `foam_percent` along, or the foam gets lost again. `label_kg` can floor-divide `trip_weight`'s result by 1000 directly.
---
`trip_weight` needs three steps: the job's total box weight, the foam for that weight and percent, and the boxes plus the foam plus the carton. In `screen_report` and `driver_text`, swap the old maths lines for the one `trip_weight` call; in `label_kg`, return its result floor-divided by 1000.
