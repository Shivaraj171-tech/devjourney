**A stick and its two shadows**

Take a stick of length 1 and turn it by an angle θ from the x axis. Shine a lamp from above, and its shadow on the x axis has length **cos θ**. Shine it from the side, and its shadow on the y axis has length **sin θ**.

| θ | cos θ | sin θ |
|---|---|---|
| 0° | 1 | 0 |
| 90° | 0 | 1 |

**A longer stick has longer shadows**

A stick of length L ends at x = L cos θ, y = L sin θ. The upper arm is 0.5 m. At 30° its end is 0.433 m across and 0.25 m up.

```python
import math
a = math.radians(30)
print(round(0.5 * math.cos(a), 3), round(0.5 * math.sin(a), 3))   # 0.433 0.25
```

Python's `cos` and `sin` want radians, so convert first.

**Two angles that catch a mix-up**

At 45° both shadows are the same length, so swapped formulas look right. Try 0° and 90°. At 0° the stick lies on the x axis, so all of its length must be in x.
