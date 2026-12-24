Take Byte's summary one claim at a time and find the line of code that decides it. Each claim lives in a different place: `is_heavy`, `heavy_counterweight` or `dropped_box_repack`.
---
For "4500 g or more", look at the comparison in `is_heavy`: is it `>` or `>=`? For "boxes only", look at what `heavy_counterweight` takes 20% of: `payload_weight` comes from `grabby/reports.py`, so check what that weight includes.
---
`is_heavy(4500)` is `4500 > 4500`, which is False, so a lift of exactly 4500 g gets nothing. `payload_weight` is boxes + foam + gripper, so the counterweight counts the foam and the gripper. `dropped_box_repack` returns just `box_g`, not the whole job.
