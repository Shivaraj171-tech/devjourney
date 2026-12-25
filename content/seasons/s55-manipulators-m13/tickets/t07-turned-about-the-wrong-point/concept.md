**Lay the drawing over the part**

You know the shape of the part as a list of points, the **drawing**. You also know which seen point belongs to which point of the drawing. Wanted is the turn and the shift that lay one over the other as closely as possible.

The part is stiff, so nothing may be stretched. This is a **rigid fit**.

**Turn about the middle**

First move both sets so that their middles lie at zero. Only the turn is left. For each pair (a, b), look at how much b points along a and how much across it:

```text
along  = sum of (ax · bx + ay · by)
across = sum of (ax · by - ay · bx)
angle  = atan2(across, along)
```

Long arrows get more say than short ones. Skip the first move, and all b are long arrows towards the place on the table. Then you measure where the part lies, not how it is turned.

```python
import math
a, b = [(-1, 0), (1, 0)], [(5, -1), (5, 1)]
s = sum(p[0] * q[1] - p[1] * q[0] for p, q in zip(a, b))
c = sum(p[0] * q[0] + p[1] * q[1] for p, q in zip(a, b))
print(math.degrees(math.atan2(s, c)))
# 90.0
```

**The shift comes last**

Turn the middle of the drawing by the angle. The shift is what is missing from there to the middle of the seen points.

In 3D the idea is the same. The best turn then comes from a matrix of such sums, by way of its singular values. It is known as the **Kabsch** method.
