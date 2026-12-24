**A matrix is a machine for points**

It takes a point in and gives a new point out. Each **row** makes one part of the answer.

```text
[a, b]   [x]   [a x + b y]     row 1 with (x, y): the new across
[c, d] · [y] = [c x + d y]     row 2 with (x, y): the new up
```

Each line is a dot product of a row with the point.

**The columns show where the axes go**

Put in (1, 0) and out comes the first column. Put in (0, 1) and out comes the second. So you can read what a matrix does without any sums.

```python
M = [[0, -1], [1, 0]]
x, y = 1, 0
print(M[0][0] * x + M[0][1] * y, M[1][0] * x + M[1][1] * y)   # 0 1
```

This one sends "across" to "up". It is a quarter turn to the left.

**`M[row][column]`**

In Python the first index picks the row. Swap the two and you use the matrix flipped over its diagonal. A pure stretch, [[2, 0], [0, 3]], looks the same flipped, so it can't catch the mistake. Test a matrix that isn't symmetric.
