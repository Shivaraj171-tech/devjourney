**Trust the calmer one more**

Two sensors measure the same thing. One trembles by 2 mm, the other by 10 mm. Give both the same say, and the bad one spoils the good one.

Give the bad one no say, and you throw away what it knows. The best is in between, close to the good one.

**How much say**

Let sa and sb be the spreads. The share that makes the result calmest is

```text
share of b = sa² / (sa² + sb²)      share of a = 1 - share of b
```

A sensor that trembles five times as much gets one twenty-sixth of the say.

```python
import math
sa, sb = 2.0, 10.0
share = sa**2 / (sa**2 + sb**2)
print(round(share, 3), round(math.hypot((1 - share) * sa, share * sb), 2))
# 0.038 1.96
```

The result is never worse than the better sensor.

**When the numbers are wrong**

This only holds if each sensor's error is chance, independent of the other's. If both lamps dazzle both cameras, they err together, and blending doesn't help.

Measure the spreads yourself, with a box that doesn't move. And if two sensors differ by far more than their spreads allow, don't blend. One of them is broken.
