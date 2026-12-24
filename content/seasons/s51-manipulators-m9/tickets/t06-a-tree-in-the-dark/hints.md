Begin with the nearest pose. `tree` is a dictionary from each pose to its parent, so its keys are the poses. `min` with a `key` finds the closest one, and `math.dist` measures.
---
Then steer. The share of the way is `BRANCH` divided by the distance, but never more than 1. `between` from ticket 3 gives the pose at that share.
---
Last, ask `move_is_free` about the branch from the nearest pose to the new one. If it is free, store the new pose with the nearest one as its parent and return the new pose. Otherwise return None.
