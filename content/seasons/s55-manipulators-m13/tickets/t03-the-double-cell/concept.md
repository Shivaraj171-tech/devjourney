**Fewer points, same shape**

Near the lens points lie close together, and far away they lie wide apart. Taking every tenth point keeps that unevenness.

Put a grid of cubes over the scene instead and keep one point per cube. This is **voxel downsampling**. A voxel is a pixel in space. Afterwards the points are about equally dense everywhere.

**Rounding towards zero**

The number of a cell is the coordinate divided by the size, rounded down. In Python, `int()` doesn't round down. It cuts off the digits, so it rounds **towards zero**:

```python
import math
for x in (-1.5, -0.5, 0.5, 1.5):
    print(int(x), math.floor(x))
# -1 -2
# 0 -1
# 0 0
# 1 1
```

With `int`, -0.5 and 0.5 land in the same cell. The cell at zero is twice as wide.

**Why nobody notices**

Test with positive numbers and both ways agree. The trouble sits where a coordinate changes its sign. In a camera's frame that is the middle of the picture.

NumPy's `astype(int)` cuts off in the same way. `np.floor` rounds down.
