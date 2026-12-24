**Moment of inertia, about the axis you turn**

**Arms out, arms in**

Sit on an office chair, stretch your arms out and get someone to spin you. Pull your arms in and you speed up. You didn't get lighter. Your mass moved closer to the axis, and that made you easier to turn.

**Moment of inertia** is the turning version of mass. Mass says how hard something is to speed up along a line. Inertia says how hard it is to speed up in a turn, and it depends on where the mass is, measured from the axis.

**Distance counts twice**

Take a small lump of mass m at distance d from the axis. When the arm turns at speed w the lump moves at d w, so its kinetic energy is

```text
1/2 m (d w)²  =  1/2 (m d²) w²
```

Compare that with 1/2 I w²: the lump's inertia is **I = m d²**. Twice as far out is four times as hard to turn.

The unit is kg m². And the torque needed for an angular acceleration is I times that acceleration, just as force is mass times acceleration.

**Moving the axis away from the centre**

A link is not a lump. It also has inertia about its own centre of mass, because its own ends move when it turns. For a uniform rod of length L that is m L² / 12. Data sheets list this number, always about the centre of mass.

The **parallel-axis theorem** moves it to any parallel axis a distance d away:

```text
I_axis = I_com + m d²
```

Read it as two jobs: spinning the link about its own centre, and carrying that centre round the axis. Check it on a rod turned at its end: m L²/12 + m (L/2)² = m L²/3, the value in every physics book.

**How far is the forearm's centre?**

For the shoulder, d is the straight-line distance to the forearm's centre of mass in the current pose. The law of cosines gives it. With q2 = 0 meaning stretched out:

```text
d² = l1² + lc2² + 2 l1 lc2 cos(q2)
```

Stretched out this is (l1 + lc2)². Folded right back it is (l1 - lc2)². The whole arm about the shoulder, with the elbow held at q2:

```text
I_shoulder = (I1 + m1 lc1²) + (I2 + m2 d²)
```

The shoulder angle q1 doesn't appear. Turning the whole arm doesn't change its shape.

**Stretched, bent, folded**

The two rods of our arm, with the inertia about the shoulder at four elbow angles:

```python
import math

m1, m2, l1, l2 = 2.0, 1.5, 0.5, 0.4
for deg in (0, 90, 150, 180):
    d2 = l1 ** 2 + (l2 / 2) ** 2 + 2 * l1 * (l2 / 2) * math.cos(math.radians(deg))
    upper = m1 * l1 ** 2 / 12 + m1 * (l1 / 2) ** 2
    fore = m2 * l2 ** 2 / 12 + m2 * d2
    print(deg, "d", round(math.sqrt(d2), 3), "upper", round(upper, 3), "fore", round(fore, 3), "sum", round(upper + fore, 3))
# Output:
# 0 d 0.7 upper 0.167 fore 0.755 sum 0.922
# 90 d 0.539 upper 0.167 fore 0.455 sum 0.622
# 150 d 0.342 upper 0.167 fore 0.195 sum 0.362
# 180 d 0.3 upper 0.167 fore 0.155 sum 0.322
```

The upper arm's share never changes. The forearm's share drops from 0.755 to 0.155, a factor of almost five.

**Bend the elbow and ask again**

Code that computes inertia for one pose and then reuses it is common, and AI-written code does it too, usually with the arm stretched out. Call it with two elbow angles. The answers must differ. Then check a right angle by hand: along and up make a plain Pythagoras triangle, and there a cosine used in the wrong place shows at once.
