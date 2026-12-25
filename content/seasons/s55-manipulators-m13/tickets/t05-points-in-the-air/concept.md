**Half box, half table**

A pixel covers a small patch, not a point. On the rim of a box, half of the patch is box and half is table. Some cameras then answer with something in between, a place in the empty air. These are called **flying pixels**.

Usually they sit along edges, just where the fingers want to go.

**Lonely, not far away**

A real surface gives many points side by side. A flying pixel has few neighbours. So count for each point how many **others** are within reach, and keep it only if there are enough.

How far a point is from the middle of the cloud says nothing. A screw at the edge of the table is far out and real.

```python
xs = [0, 1, 2, 3, 7, 20, 21, 22]
print([x for x in xs if sum(abs(x - y) <= 2 for y in xs) - 1 >= 2])
# [0, 1, 2, 3, 20, 21, 22]
```

The 7 goes. The group around 21 stays. The minus one takes away the point itself.

**How near is near**

The reach has to fit the spacing of the points. At twice the distance the points lie twice as far apart, and a fixed reach finds fewer neighbours. That's one more reason to thin the cloud with a grid first.

Each point here is compared with every other one. For large clouds, libraries sort the points into a tree and only look nearby.
