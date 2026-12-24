**A picture is a table of numbers**

`image[row][col]` is the brightness of one pixel, 0 for black and 255 for white. Rows count downwards and columns to the right. So v is the row and u is the column.

**Bright or not**

Choose a limit between the table and the box. Every pixel above it belongs to the box. This is a **threshold**. The bright pixels together form a **blob**.

**The middle is an average**

```text
u = average of the columns of all bright pixels
v = average of the rows of all bright pixels
```

```python
bright = [(4, 7), (4, 8), (5, 7), (5, 8)]  # (row, col)
print(sum(c for _, c in bright) / 4, sum(r for r, _ in bright) / 4)   # 7.5 4.5
```

The answer can lie between two pixels, and that is an advantage. Averaging over a hundred pixels gives the middle more finely than any one pixel.

**When nothing is there**

An empty table has no bright pixels, and an average of nothing divides by zero. Return None, so that the arm stays where it is.

**What a threshold can't do**

Two boxes in the picture give one middle, between them. A lamp's reflection counts as a box. Real systems split the blobs first and check each one's size. One of the projects does that.
