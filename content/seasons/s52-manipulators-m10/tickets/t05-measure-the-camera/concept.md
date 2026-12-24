**Measure it, don't look it up**

Two cameras of the same type differ by a few percent. So you measure: hold a board with known dots in front of the lens and compare. This is **calibration**.

**Each dot gives one small equation**

```text
u - cx = f · (x / z)        b = f · a
```

One dot would be enough if clicks were perfect. They aren't, so take many dots and find the f that misses them all as little as possible.

**The best f**

Add up the squared misses, (b - f a)². The best f is where that sum has slope zero, and there

```text
f = sum of a · b / sum of a · a
```

Dots far from the middle have a large a and count more. That is fair, because the same half pixel matters less there.

```python
a = [0.1, 0.2, 0.4]
b = [62, 125, 247]
print(round(sum(x * y for x, y in zip(a, b)) / sum(x * x for x in a), 1))   # 619.0
```

**How good is it?**

Send every dot through the camera with your f and measure the distance to its pixel. The square root of the average square is the **reprojection error**. Below one pixel is common for a careful calibration. A large one says that something else is wrong, such as a swapped dot.

**Use the whole picture**

Dots in the middle only say little about f. Spread them to the corners.
