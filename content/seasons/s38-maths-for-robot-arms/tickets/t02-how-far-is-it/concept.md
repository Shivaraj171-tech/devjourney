**The straight way is shorter than the corner way**

Walk 3 m across and 4 m up and you have walked 7 m. The straight line between the same two points is only 5 m. Pythagoras gives it. Square both parts, add them, take the square root.

```text
length = √(across² + up²)      √(3² + 4²) = √25 = 5
```

**The same rule in 3D**

Add one more square: √(x² + y² + z²).

**From one point to another**

First take the difference on each axis, then use the rule. From (1, 1) to (4, 5) the differences are 3 and 4, so the distance is 5.

```python
import math
print(math.sqrt((4 - 1) ** 2 + (5 - 1) ** 2))   # 5.0
```

**Adding without squaring**

Across plus up is right when one of them is 0. So a box straight ahead proves nothing. Test a point off both axes, and pick one you know, such as 3, 4, 5.
