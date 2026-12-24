**The camera sees from where it sits**

A camera on the wrist reports places as seen from itself. The arm needs them as seen from its base. Between the two lie the hand's pose and the way from hand to camera. That second one never changes, because the camera is screwed on. This setup is called **eye in hand**.

**Two steps, from the inside out**

```text
in the hand's frame:   h = offset + p            p: what the camera reports
in the base frame:     b = hand + R(wrist) · h
```

Everything on the hand turns with the hand. So the offset is added **before** the turn, and not after it.

```python
import math
offset, p, wrist = (0.08, 0.0), (0.0, 0.0), math.radians(90)
h = (offset[0] + p[0], offset[1] + p[1])
print(round(math.cos(wrist) * h[0] - math.sin(wrist) * h[1], 2), round(math.sin(wrist) * h[0] + math.cos(wrist) * h[1], 2))   # 0.0 0.08
```

With the wrist at 90° the camera sits 8 cm along y, no longer along x.

**It's a chain of transforms**

This is Module 1 again: base to hand, hand to camera, camera to point. Here it is drawn flat, seen from above, and on a real arm it is the same chain with 4x4 matrices.

**Test with the wrist turned**

At angle 0 the turn does nothing, so both orders agree.
