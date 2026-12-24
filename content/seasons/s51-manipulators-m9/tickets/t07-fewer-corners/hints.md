Keep a position `i`, starting at 0. As long as it isn't the last pose, look for the furthest `j` you may jump to.
---
Let `j` run from the last position down to `i + 1`. Stop at the first one where `move_is_free` says yes, or when `j` is `i + 1`.
---
Then append that pose to the result and set `i` to `j`. The result starts with the first pose.
