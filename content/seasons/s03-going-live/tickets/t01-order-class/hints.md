Look at how `box_count` (already done) reaches the job's list: `self.boxes`. Every method receives the job it was called on as `self`, so `self.boxes`, `self.customer` and `self.job_id` are this job's data.
---
`total_weight` can hand `self.boxes` to `tray_weight`. For `label`, a method can call another method of the same object: `self.total_weight()`, then put ` g` after the number.
---
In `total_weight`, return what `tray_weight` gives for this job's own list of weights. In `label`, return an f-string in the docstring's format: the job id, the customer, and this job's total weight (call the method on `self`), followed by g.
