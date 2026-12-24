**Look while you move**

Every picture shows how far the box is from where it should be in the picture. Turn that gap into a speed, move a little, and look again. This is **visual servoing**.

**The box moves the other way**

The camera looks straight down and moves right. In the picture everything slides left. For a camera at height z above the box:

```text
change of u per second = - f · vx / z
```

**So steer towards the box**

We want the gap u - cx to shrink by the share k per second. Put that into the line above and solve for vx:

```text
vx = k · (u - cx) · z / f
```

Box on the right, go right. With the sign turned round the gap grows, and the faster it grows the faster the arm runs.

```python
gap, k, dt = 100.0, 2.0, 0.1
for _ in range(5):
    gap -= k * gap * dt
print(round(gap, 1))   # 32.8
```

**Small errors heal**

Suppose f is 5 % off. Going there in one jump leaves you 5 % beside it. Steering by the picture only makes the approach a bit slower or faster, because the gap in the picture is zero only when you are really there.

**Not too eager**

A picture is always a little old. If k is too large the arm corrects a gap that is already gone, and it swings. Keep k small against the camera's picture rate.
