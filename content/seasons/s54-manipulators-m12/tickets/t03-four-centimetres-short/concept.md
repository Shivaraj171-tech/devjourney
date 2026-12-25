**One rule instead of a thousand examples**

Look at the examples as points: what was seen on one axis, the step on the other. If they lie roughly on a line, two numbers can replace them all.

```text
step = a · seen + b
```

Learning to copy a person like this is called **behaviour cloning**. Real systems use a large neural network where we use a line. The idea is the same: make the error on the examples small.

**What b is for**

Rosa takes no step when the box is still 4 cm away. So the line has to be 0 at 0.04, and not at 0. A line without b always runs through zero, whatever the examples say.

With slope 0.2 and b = -0.008 the hand rests where 0.2 · x - 0.008 = 0, at x = 0.04.

**The best line**

The line with the smallest squared errors runs through the average point. Measure everything from there:

```text
a = sum((x - mx) · (y - my)) / sum((x - mx)²)
b = my - a · mx
```

```python
xs, ys = [1, 2, 3], [5, 7, 9]
mx, my = sum(xs) / 3, sum(ys) / 3
a = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
print(a, my - a * mx)
# 2.0 3.0
```
