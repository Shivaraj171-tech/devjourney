**One joint, two steps**

A URDF joint says where it sits on its parent (origin) and which line it turns about (axis). So the way from parent to child is

```text
T_parent_child = origin(xyz, rpy) · turn(axis, q)
```

First go to the joint, then turn there. The axis is written in the joint's own frame, after the origin's rotation.

**The other order**

`turn · origin` turns first and then walks. The child swings round the parent's zero point, and not round the joint.

```python
import math
def turn(p, q): return (math.cos(q) * p[0] - math.sin(q) * p[1], math.sin(q) * p[0] + math.cos(q) * p[1])
at, tip, q = (0.4, 0.0), (0.3, 0.0), math.pi / 2
a, b = turn(tip, q), turn((at[0] + tip[0], at[1] + tip[1]), q)
print(round(at[0] + a[0], 2), round(at[1] + a[1], 2))   # 0.4 0.3
print(round(b[0], 2), round(b[1], 2))                   # 0.0 0.7
```

**Roll, pitch, yaw**

`rpy` turns about the parent's fixed axes, first x by the roll, then y by the pitch, then z by the yaw. As a product that is Rz · Ry · Rx. `origin()` in `mat.py` has that right.

**Two sources, one arm**

The file and the DH table put their frames in different places on the way. At the hand they must agree, for any angles. Such a comparison is worth more than any hand-made test.
