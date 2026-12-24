**Inverse dynamics: from a motion to its torques**

**Carrying a box upstairs slowly**

Run up the stairs with a heavy box and your legs burn. Walk, and it gets easier, but only up to a point. However slowly you go, the box still has its weight, and stopping halfway to rest while holding it is no rest at all.

A robot's torque splits the same way. Part of it pays for changing speed. Part of it pays for being held up. Going slower makes the first part shrink and leaves the second where it was.

**The equation of motion**

Three tickets, one line:

```text
tau = M(q) qddot  +  C(q, qdot) qdot  +  g(q)
      speeding up    moving at all       holding up
```

This is **inverse dynamics**: you know the motion and ask for the torques. For a planned trajectory it is a plain evaluation. Take q, qdot and qddot from Module 5's polynomial at each moment, put them in, and out comes what each motor has to deliver. No equation has to be solved.

Compare the largest value per joint with the motor's limit, and you know before the first run whether the move is possible.

**What k times slower does to each term**

Run the same path k times slower. In each pose the speeds are divided by k and the accelerations by k². Look at the terms:

```text
M(q) qddot           one acceleration            divided by k²
C(q, qdot) qdot      two speeds multiplied       divided by k²
g(q)                 only the pose               unchanged
```

So if a pose needs tau now, it will need

```text
tau_slow = g(q) + (tau - g(q)) / k²
```

One evaluation of the fast move is enough to predict every slower version of it.

**How much slower for a 20 N m motor?**

One pose of a fast lift: 42 N m now, and 15 of them are gravity. Try some slowdowns with the right formula and with the one that scales everything:

```python
import math

tau, g, limit = 42.0, 15.0, 20.0
for k in (1.0, 1.45, 2.0, 2.33, 10.0):
    print(k, "really", round(g + (tau - g) / k ** 2, 2), "scaling everything", round(tau / k ** 2, 2))
print("needed", round(math.sqrt((tau - g) / (limit - g)), 3), "claimed", round(math.sqrt(tau / limit), 3))
# Output:
# 1.0 really 42.0 scaling everything 42.0
# 1.45 really 27.84 scaling everything 19.98
# 2.0 really 21.75 scaling everything 10.5
# 2.33 really 19.97 scaling everything 7.74
# 10.0 really 15.27 scaling everything 0.42
# needed 2.324 claimed 1.449
```

At 1.45 the wrong formula reports 19.98 and is happy. The motor is asked for almost 28. However slow the move, the true value never goes below 15.

**When no slowdown is enough**

If g(q) alone is over the limit somewhere on the path, the motor can't hold the arm in that pose. Then no k helps, and code that returns one anyway is lying. An error is the right answer.

What does help: another path that keeps the arm closer to the body, a lighter tool, or a bigger motor. For the level two-link arm the border is 15.2 N m at the shoulder.

There is also a use in the other direction. Where gravity helps, on the way down, a move can sometimes run faster than on the way up.

**Ask for the slowest move you can imagine**

When an AI writes torque scaling, call it with an absurd k, like 1000. The answer must be g(q), the holding torque. If it comes back as zero, gravity was scaled too. Then run the real inverse dynamics on the slowed move and compare with the prediction, pose by pose. The two should agree to rounding, because the rule is exact.
