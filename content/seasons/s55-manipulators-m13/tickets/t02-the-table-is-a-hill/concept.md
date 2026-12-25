**Two ways to say how far**

**Depth** is measured straight out of the lens, along z. **Distance** is measured along the line of sight. In the middle of the picture they are the same. Towards the edge the line of sight is slanted, so the distance is longer.

Both arrive as a picture full of metres, and nothing in the numbers says which one it is.

**How long the beam is**

For 1 m of depth the beam goes (u - cx) / f to the side, (v - cy) / f down and 1 out. Pythagoras gives its length, and dividing by that length gives depth:

```text
depth = distance / √( ((u-cx)/f)² + ((v-cy)/f)² + 1 )
```

```python
import math
corner = math.hypot(32 / 60, 24 / 60, 1.0)
print(round(corner, 3), round(1.202 / corner, 3))
# 1.202 1.0
```

A table 1 m away reads 1.20 m in the corner of this picture.

**Look at a flat wall first**

Point a new sensor at a flat wall or an empty table and look at the cloud from the side. A hill with its top in the middle means that distance was taken for depth. If you correct numbers that were depth already, you get a bowl.

Depth cameras usually give depth, laser scanners usually give distance. The data sheet says which.
