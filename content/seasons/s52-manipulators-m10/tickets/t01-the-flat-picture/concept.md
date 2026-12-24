**A picture is a shadow through a hole**

Light from a point goes straight through the lens and lands on the picture. This simple model is the **pinhole camera**. The camera has its own axes: x to the right, y down, and z straight out of the lens, so z is how far away something is.

**Twice as far, half the size**

The point, the hole and the picture make two triangles of the same shape. So what counts is x divided by z:

```text
u = cx + f · x / z        v = cy + f · y / z
```

f is the **focal length** in pixels, here 600. (cx, cy) is the middle of the picture, here (320, 240).

```python
f, cx = 600, 320
for z in (1.0, 2.0, 4.0):
    print(cx + f * 0.2 / z)
# 440.0
# 380.0
# 350.0
```

The same 20 cm to the right gives 120, 60 and 30 pixels.

**What gets lost**

A point at (0.1, 0, 1) and one at (0.2, 0, 2) land on the same pixel. A single picture doesn't say how far away things are.

**Test at two distances**

At z = 1 dividing by z changes nothing, so a test there can't see that the division is missing.
