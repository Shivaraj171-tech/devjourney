Imagine the move a thousand times slower. The arm is practically standing still along the way. What torque does it need then, and what does `retimed` predict?
---
Split the torque into two parts: g(q), which only depends on the pose, and everything else. The rest contains either an acceleration or a product of two speeds, so it shrinks with k². The first part stays as it is.
---
In `retimed`, call `gravity_torques` for the pose. For each joint take the torque minus gravity, divide that by k squared, and add gravity back. `slow_down` then works without a change.
