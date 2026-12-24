The first check uses a joint that turns at a steady 1 rad/s. Take three readings, 0.0, 0.1 and 0.2, with 0.1 s between them. How much time passes from the first to the last?
---
`q[i + 1] - q[i - 1]` spans two gaps between readings. One gap is `dt`.
---
In `speed_at`, the line that sets `time` should hold the time between the reading before and the reading after, which is twice `dt`.
