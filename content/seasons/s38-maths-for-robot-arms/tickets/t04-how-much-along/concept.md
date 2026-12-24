**How much of one arrow lies along another**

Multiply the across parts, multiply the up parts, and add. That one number is the **dot product**.

```text
a · b = ax bx + ay by      (3, 1) · (2, 0) = 6
```

**What its sign tells you**

It is positive when the arrows point roughly the same way, zero when they are at right angles, and negative when they point apart.

**It holds an angle and two lengths**

```text
a · b = |a| |b| cos θ
```

So longer arrows give a bigger number for the same angle. To get the angle, divide both lengths away first, then undo the cosine with `acos`.

```python
import math
a, b = (0.5, 0.0), (0.4, 0.4)
dot = a[0] * b[0] + a[1] * b[1]
c = dot / (math.hypot(*a) * math.hypot(*b))
print(round(math.degrees(math.acos(c)), 1))   # 45.0
```

**A cosine never passes 1**

`acos` refuses anything above 1 or below -1. A math domain error there often means the lengths are still in. Test with arrows that aren't 1 long.
