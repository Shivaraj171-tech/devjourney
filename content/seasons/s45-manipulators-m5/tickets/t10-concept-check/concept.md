**Module 5 on one page: trajectories**

**Where, when, and whether it can**

A trajectory answers three questions in order. **Where** does the arm go: a path, either a straight line in joint space or a straight line for the gripper. **When** is it where: a timing s(t) that runs from 0 to 1. **Can** the motors do it: peaks of speed and acceleration, joint by joint, against the limits.

Keep them apart and each one can be fixed without touching the others. Slowing down never moves the path. Moving the path never changes the shape of the timing. Most of this module's bugs came from skipping the third question, or from asking it about the wrong thing: the average and not the peak, the gripper and not the joints, the end points and not the middle.

**The formulas in one place**

```text
move:        q = q0 + s D,   qdot = D ds/dt,   s held at 0 before and 1 after
cubic:       a2 = (3D - (2 v0 + v1) T) / T²,   a3 = (-2D + (v0 + v1) T) / T³
quintic:     six conditions, A c = b, with 2 c2 = a0;   rest to rest 10τ³ - 15τ⁴ + 6τ⁵
duration:    T = max(c_v D / vmax, sqrt(c_a D / amax))
             cubic (1.5, 6)       quintic (1.875, 5.774)
trapezoid:   T = D / vmax + vmax / amax          if D >= vmax² / amax
triangle:    T = 2 sqrt(D / amax)                if not
together:    v_s = min vmax_j / |D_j|,   a_s = min amax_j / |D_j|      (moving joints only)
line:        p = p0 + s (p1 - p0),   R = R0 rot(axis, s θ),   (axis, θ) from R0ᵀ R1
pace:        k = max(1, r_v, sqrt(r_a))
stream:      a_new = a_prev + wrap(a - a_prev)
```

The same square root turns up twice, in the duration and in the pace, for the same reason: acceleration carries two time derivatives, so it goes with 1/T².

**Three timings, one move**

The same 1.4 rad swing under the same limits, 2 rad/s and 8 rad/s², with each of the module's timings:

```python
import math

D, vmax, amax = 1.4, 2.0, 8.0
trapezoid = D / vmax + vmax / amax
cubic = max(1.5 * D / vmax, math.sqrt(6 * D / amax))
quintic = max(1.875 * D / vmax, math.sqrt(10 / math.sqrt(3) * D / amax))
for name, T in (("trapezoid", trapezoid), ("cubic", cubic), ("quintic", quintic)):
    print(name, round(T, 3), "s,", round(100 * (T / trapezoid - 1)), "% slower")
# Output:
# trapezoid 0.95 s, 0 % slower
# cubic 1.05 s, 11 % slower
# quintic 1.312 s, 38 % slower
```

Smoothness costs time. The quintic has no jump in acceleration and needs over a third more time than the trapezoid. Which one is right depends on what the gripper is holding.

**What broke, ticket by ticket**

An arm that drove past the goal, because s was allowed over 1, and speeds without the 1/T. A cubic that ignored the speeds at its ends. A 1 where the second derivative needs a 2. An average compared with a peak, and seconds squared used as seconds. A cruise phase of negative length. The joint with the furthest to go mistaken for the one that needs the most time. Rotation matrices averaged entry by entry. A speed check that missed the burst in the middle. And tidy angles that sent an arm the long way round.

Nearly all of them passed the first test somebody thought of: a long move, from rest to rest, checked at the ends.

**Four checks for any trajectory an AI writes**

Sample it finely, then measure. First, the biggest step between neighbouring set-points, which catches jumps of every kind. Second, the peak speed and acceleration of every joint against its own limits. Third, the middle: is the orientation still a rotation, is the gripper still on the line? Fourth, a call after the end, which must return the goal at rest. None of these needs the AI's formulas, only its output. Then repeat with a very short move, and with one where a joint stays still.
