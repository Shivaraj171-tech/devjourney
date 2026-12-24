**A mark that doesn't move**

Look at one fixed mark from different poses. With the right offset every look gives the same place in the base frame. With a wrong one the answers scatter. Finding the offset this way is **hand-eye calibration**.

**Two looks, one equation**

Look i has the hand at h, the wrist turn R and the report p. All looks see the same mark:

```text
h1 + R1 (offset + p1) = h2 + R2 (offset + p2)

(R1 - R2) · offset = (h2 + R2 p2) - (h1 + R1 p1)
```

Everything on the right is known. That is a 2 by 2 system for the offset.

**You have to turn the wrist**

If both looks have the same wrist angle, R1 - R2 is zero and the offset drops out. Moving the hand without turning it tells you nothing. The larger the turn, the better.

```python
import math
for deg in (0, 10, 90, 180):
    c, s = 1 - math.cos(math.radians(deg)), math.sin(math.radians(deg))
    print(deg, round(c * c + s * s, 2))   # the determinant of R1 - R2
# 0 0.0
# 10 0.03
# 90 2.0
# 180 4.0
```

**More looks than you need**

Use the first look with each of the others and average the offsets. Then small errors in the reports partly cancel. In 3D the camera's direction is unknown too, and the wrist has to turn about at least two different axes.
