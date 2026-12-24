**Darts instead of squares**

Pick a random pose. Find the pose in your tree that is nearest to it. Grow a short branch from there towards the dart. If the branch is free, keep it. This is an **RRT**, a rapidly exploring random tree.

**Why it spreads out**

Most darts land in empty regions, because those are large. The nearest pose is then at the edge of the tree, so the tree grows outwards, into the unknown.

**One branch, in four steps**

```text
1  nearest:  the tree pose closest to the dart
2  steer:    from there towards the dart, at most BRANCH far
3  check:    is the whole branch free?
4  keep:     add the new pose, and remember its parent
```

Step 2 is a vector sum. Go from a towards b by at most L:

```python
import math
a, b, L = (0.0, 0.0), (3.0, 4.0), 1.0
share = min(1.0, L / math.dist(a, b))
print([round(x + share * (y - x), 2) for x, y in zip(a, b)])   # [0.6, 0.8]
```

**Now and then, aim at the goal**

One dart in ten is the goal itself. Without that the tree fills the space and arrives only by luck.

**What you get, and what you don't**

It finds a way if there is one, given enough darts. It isn't the shortest, it has kinks, and it is another one each time. A tree also can't prove that there is no way.
