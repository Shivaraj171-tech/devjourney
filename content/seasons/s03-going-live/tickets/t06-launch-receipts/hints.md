Start with `payload_weight`: copy the three lines that work out `total` from `screen_report` (a correct copy) into it, and `return` the weight instead of formatting it. Run the tests: the `payload_weight` checks should go green.
---
Now replace the maths in each message with one call to `payload_weight`, storing its result in `total`. Pass the `foam_percent` along, or the foam gets lost again. `payload_kg` can floor-divide `payload_weight`'s result by 1000 directly.
---
`payload_weight` needs three steps: the job's total box weight, the foam for that weight and percent, and the boxes plus the foam plus the gripper. In `screen_report` and `controller_line`, swap the old maths lines for the one `payload_weight` call; in `payload_kg`, return its result floor-divided by 1000.
