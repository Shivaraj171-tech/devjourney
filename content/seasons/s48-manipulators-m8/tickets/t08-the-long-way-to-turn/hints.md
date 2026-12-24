Print the four candidates for a cube at 170 degrees: 170, 260, 350, 440. The wrist is at 90. Which good yaw is missing from the list?
---
Angles repeat after a full turn, and the comparison doesn't know that: 440 degrees is the same direction as 80. Compare turns, brought into the range from -180 to 180. `wrap` does that.
---
For each of the four quarter turns, wrap the difference between candidate and `wrist_yaw`. Pick the one with the smallest size, and add it to `wrist_yaw`.
