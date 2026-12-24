**One clock for every joint**

**Everyone rows to the slowest stroke**

Three friends walk to the station and want to arrive together. They could each walk at their own pace and wait around at the end. Or they walk side by side, at a pace all three can manage.

For an arm the first option has a catch. If every joint runs its own trapezoid, the short moves finish early and the long ones carry on alone. The gripper's route then depends on who finishes first, and changing one speed limit changes the route. Walk side by side and the route stays fixed: a straight line in joint space, whatever the limits are.

**Every joint puts a ceiling on s**

All joints share one s(t) from 0 to 1, with D_j the distance joint j has to go:

```text
q_j(t) = q0_j + s(t) D_j          speed of joint j = |D_j| ds/dt
```

Joint j's own limit then becomes a limit on s:

```text
|D_j| ds/dt   <= vmax_j        gives      ds/dt   <= vmax_j / |D_j|
|D_j| d²s/dt² <= amax_j        gives      d²s/dt² <= amax_j / |D_j|
```

s has to stay under every ceiling, so it gets the lowest: v_s is the minimum of vmax_j / |D_j| over the joints, and a_s the minimum of amax_j / |D_j|. Then run ticket 5's trapezoid with distance 1, top speed v_s and acceleration a_s.

**The slow base against the fast elbow**

The move from the ticket: distances 0.9, 0.6 and 1.6 rad. The elbow goes furthest, the base has the lowest limits.

```python
D = [0.9, 0.6, 1.6]
vmax = [0.8, 2.0, 2.5]
amax = [3.0, 8.0, 10.0]

v_ceilings = [v / d for v, d in zip(vmax, D)]
a_ceilings = [a / d for a, d in zip(amax, D)]
v_s, a_s = min(v_ceilings), min(a_ceilings)
print([round(c, 2) for c in v_ceilings], round(v_s, 3))
print([round(c, 2) for c in a_ceilings], round(a_s, 3))
print("speeds", [round(v_s * d, 2) for d in D], "T", round(1 / v_s + v_s / a_s, 3))
# Output:
# [0.89, 3.33, 1.56] 0.889
# [3.33, 13.33, 6.25] 3.333
# speeds [0.8, 0.53, 1.42] T 1.392
```

At v_s the base runs at exactly 0.8 rad/s and the others stay below their limits. Let the elbow decide instead, with 1.56, and the base is asked for 1.41.

**The joint that isn't going anywhere**

Many moves leave a joint where it is. Its distance is 0, its speed is 0 whatever s does, so it puts no ceiling on s at all. In code the ceiling is a division by zero. Leave such joints out before taking the minimum, and compare with a small tolerance and not with exactly 0, because a computed distance is often something like 1e-17.

If no joint moves, there is no move. Say so (duration 0) before dividing anything.

**Speed from one joint, acceleration from another**

The two minimums are independent. The base may set the speed while the shoulder, which lifts everything, sets the acceleration. So don't look for "the slowest joint" once and use its numbers twice.

The result is the fastest move along this path when s has one speed limit and one acceleration limit. It's also a fair choice of T for the polynomial timings: ticket 4's "neediest joint" is the same idea seen from the clock's side.

**A move where one joint stays home**

When an AI writes joint synchronisation, give it a move where one joint doesn't move, one where the joint with the shortest distance has the lowest limit, and one where speed and acceleration are decided by different joints. Then check two things in the result: no joint is over its own limit, and exactly one limit is touched. A version that is merely safe will pass the first check and fail the second.
