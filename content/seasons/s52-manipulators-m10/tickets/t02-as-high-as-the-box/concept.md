**One pixel, many places**

A pixel stands for a whole line of sight. To get one point out of it you need one more fact. Here it's the height, because the camera looks straight down and we know what stands on the table.

**Turn the formula around**

```text
x = (u - cx) · z / f        y = (v - cy) · z / f
```

z is the distance from the lens to **the thing you see**. For a sheet on the table that is the camera's height. For the top of a box it is less.

```python
f, cx, u = 600, 320, 500
for z in (1.2, 1.0):
    print(round((u - cx) * z / f, 2))
# 0.36
# 0.3
```

The same pixel means 36 cm on the table and 30 cm on top of a 20 cm box.

**Why the error points outwards**

With a z that is too large, every x and y is too large by the same factor. In the middle of the picture that factor hits zero and nothing goes wrong. At the edge it hurts most. This is called **parallax**.

**Test at the edge, with a tall box**

A flat part passes with the wrong z, and so does a tall box right below the camera.
