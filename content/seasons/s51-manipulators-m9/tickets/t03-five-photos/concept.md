**A move is a line of poses**

Between pose A and pose B lie endless poses. A program can only look at some of them. If the arm moves further between two looks than a post is wide, it can jump over the post without seeing it.

**Count looks by distance, not by habit**

Five looks are plenty for a move of 5° and useless for one of 120°. So decide how far any part of the arm may travel between two looks, and work out the number from that.

**How far can the hand get?**

Turning the shoulder by a small angle moves the hand by at most 0.9 m times that angle, with the arm stretched out. The elbow only swings the forearm, 0.4 m. So this is never too small:

```text
travel <= 0.9 · |change of q1| + 0.4 · |change of q2|
```

```python
import math
travel = 0.9 * math.radians(120) + 0.4 * math.radians(30)
print(round(travel, 2), "m,", math.ceil(travel / 0.02), "steps of 2 cm")   # 2.09 m, 105 steps of 2 cm
```

**What it costs**

More looks take more time, and planners check thousands of moves. Two centimetres is a fair deal here, since the smallest thing in the cell, post plus link, is 16 cm across.

**Test the long move**

A short move is free with five looks and with fifty. A long one past a post tells the two apart.
