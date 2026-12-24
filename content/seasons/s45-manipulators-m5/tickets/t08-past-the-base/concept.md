**Pacing a path the joints can follow**

**The inside of the turn**

Watch someone walk past you at arm's length while you keep pointing at them. Far away your arm hardly turns. As they pass right in front of you it swings round fast, though they never changed pace. The closer they pass, the faster you turn.

A straight gripper line that passes near the base axis does this to joint 1. The gripper's speed is smooth and modest from start to end. The base barely moves, then whips round, then barely moves again. The limits belong to the joints, so the joints are what you have to look at.

**Measure the joints, at every moment**

After IK you have the joint angles at evenly spaced times, dt apart. Differences between neighbours give the speeds and accelerations:

```text
speed         ≈ (q[k+1] - q[k-1]) / (2 dt)
acceleration  ≈ (q[k+1] - 2 q[k] + q[k-1]) / dt²
```

Divide each by that joint's limit and keep the largest over all joints and all samples. Call them r_v and r_a. A ratio of 1 means just at the limit, 4 means four times over it.

Total angle divided by total time is not the speed. It is the average, and the peak is what trips the drive.

**Slower by k: speeds over k, accelerations over k²**

Keep the path and make the move k times longer. Every speed is divided by k. Every acceleration is divided by k twice, once for each time derivative. To bring both ratios down to 1:

```text
r_v / k  <= 1      gives    k >= r_v
r_a / k² <= 1      gives    k >= sqrt(r_a)

k = max(1, r_v, sqrt(r_a))
```

The 1 is there because a move that already fits is left alone. The path doesn't change, so every pose you checked is still a pose the arm passes through.

**Eight centimetres from the axis**

A gripper crossing in front of the base axis at a constant 0.35 m/s, 8 cm away at the closest. The base angle is atan2(y, x), and its limit is 2 rad/s:

```python
import math

x, v, T, n = 0.08, 0.35, 2.0, 200
dt = T / n
q = [math.atan2(-0.35 + v * k * dt, x) for k in range(n + 1)]
peak = max(abs(q[k + 1] - q[k - 1]) / (2 * dt) for k in range(1, n))
average = (q[-1] - q[0]) / T
print("average", round(average, 2), "peak", round(peak, 2), "v / x", round(v / x, 2))
print("stretch", round(max(1, peak / 2.0), 2))
# Output:
# average 1.35 peak 4.37 v / x 4.38
# stretch 2.19
```

The average is well inside the limit. The peak, right in front of the axis, is v / x: halve the clearance and it doubles.

**Slow down only where it hurts**

Stretching the whole move is simple and safe, and wasteful: one bad moment in the middle slows everything. A time-optimal planner slows down only near the bad spot, by letting ds/dt vary along the path up to the ceiling the joints allow at each point. That's ticket 6's idea applied pose by pose.

Often the best fix is geometry. Move the line a few centimetres further from the axis, or use a joint-space move for this stretch, and the problem is gone. At the singularity itself no finite stretch is enough.

**Recheck the slowed move, joint by joint**

An AI asked to "check the trajectory against the limits" will often check the gripper's speed, or the average joint speed, since both are easy to compute. Take the final move, after the slowdown, and measure the joints again with code that doesn't share a line with the planner. The largest ratio should be 1. Above it the drive trips. Well below it something was stretched too much, for instance by r_a where the square root belonged.
