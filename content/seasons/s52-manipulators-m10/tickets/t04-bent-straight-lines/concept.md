**Real lenses bend**

The pinhole model has straight lines only. A wide lens draws them curved, more so near the edge. This is **lens distortion**.

**The formula, in the easy direction**

Work with a = x / z and b = y / z, before the focal length. With r² = a² + b²:

```text
bent = straight · (1 + k1 · r²)
```

With a negative k1 the edges are pulled inwards.

**The other way has no short formula**

We have the bent point and want the straight one. But r² belongs to the straight point, which we don't know yet. So guess and improve:

```text
start:   straight = bent
repeat:  straight = bent / (1 + k1 · r²)      with r² from the last guess
```

Each round uses a better r² than the one before.

```python
k1, bent = -0.25, 0.5
s = bent
for _ in range(4):
    s = bent / (1 + k1 * s * s)
    print(round(s, 4))
# 0.5333
# 0.5383
# 0.539
# 0.5391
```

One round gets most of the way. In the corner "most" is still centimetres.

**Check by going back**

Bend your answer again. If you get the pixel you started from, it's right. That test needs no lens and no ruler.
