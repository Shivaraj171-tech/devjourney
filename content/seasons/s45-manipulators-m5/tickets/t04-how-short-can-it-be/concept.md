**The shortest duration the motors allow**

**Average speed isn't top speed**

A train covers 100 km in an hour. It averaged 100 km/h, but it also had to pull out of one station and stop at the next, so somewhere in between it was going faster than 100. If the line has a limit of 100, that timetable is illegal.

A joint has the same problem twice over. The motor limits its top **speed** and its top **acceleration**, and a smooth move spends most of its time below both peaks. To find the shortest legal duration you have to know the peaks.

**Two peaks per timing shape**

Differentiate the timing. With τ = t/T, every d/dt brings a factor 1/T:

```text
cubic     s = 3τ² - 2τ³           ds/dt   = (6τ - 6τ²) / T               peak 1.5 / T      at τ = 1/2
                                  d²s/dt² = (6 - 12τ) / T²               peak 6 / T²       at τ = 0 and 1
quintic   s = 10τ³ - 15τ⁴ + 6τ⁵   ds/dt   = (30τ² - 60τ³ + 30τ⁴) / T     peak 1.875 / T    at τ = 1/2
                                  d²s/dt² = (60τ - 180τ² + 120τ³) / T²   peak 5.774 / T²   at τ ≈ 0.21 and 0.79
```

The last peak is 10/√3, found by setting the third derivative to zero. Multiply by the distance D to get the joint's own peaks: c_v D / T and c_a D / T².

**Two bounds, take the larger**

Set each peak equal to its limit and solve for T:

```text
c_v D / T  <= vmax    gives    T >= c_v D / vmax
c_a D / T² <= amax    gives    T >= sqrt(c_a D / amax)
```

Both must hold, so the shortest duration is the **larger** of the two. Check the units on the second one: rad divided by rad/s² is s², and the square root turns it into seconds.

Long moves are limited by speed, because T grows like D. Short moves are limited by acceleration, because T grows like the square root of D, and for small D that is the bigger number.

**A long swing and a small correction**

The base has vmax = 2 rad/s and amax = 8 rad/s². Quintic timing, a 2.4 rad swing and a 0.1 rad correction:

```python
import math

c_v, c_a = 15 / 8, 10 / math.sqrt(3)
vmax, amax = 2.0, 8.0
for D in (2.4, 0.1):
    by_speed, by_accel = c_v * D / vmax, math.sqrt(c_a * D / amax)
    T = max(by_speed, by_accel)
    print(D, round(by_speed, 3), round(by_accel, 3), "peaks", round(c_v * D / T, 2), round(c_a * D / T ** 2, 2))
# Output:
# 2.4 2.25 1.316 peaks 2.0 2.74
# 0.1 0.094 0.269 peaks 0.7 8.0
```

The swing touches 2 rad/s and stays under the acceleration limit. The correction touches 8 rad/s² and never gets near top speed.

**The whole arm waits for one joint**

Every joint shares the same T, because they follow the same s(t). So compute the shortest duration for each joint with its own distance and its own limits, and take the longest. The joint that needs it isn't always the one that turns furthest. On many arms the base and shoulder are slower than the wrist, because they carry everything after them.

**Measure the peaks instead of trusting the formula**

When an AI hands you a duration formula, don't argue with the algebra. Take its T, sample the real timing at a couple of thousand points and measure the top speed and top acceleration. The larger share of the limits should come out at 100%. More means the motors trip. Less means the arm is slower than it has to be. Do it for a long move and for a tiny one, since a different limit is in charge of each.
