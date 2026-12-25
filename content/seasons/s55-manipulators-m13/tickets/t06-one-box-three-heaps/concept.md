**From points to things**

In Module 10 pixels that shared a side made a blob. That fails when two boxes touch in the picture and one is higher. With points you can ask in space: two points belong together if they are at most a **gap** apart. The result is a set of heaps, or **clusters**.

**A chain of neighbours**

Points at the two ends of a long box are 30 cm apart. They still belong together, because a chain of small steps leads from one end to the other.

So don't ask only who is near the **first** point. Ask it for every point that joins, until nobody new comes.

```python
xs, heap = [0, 1, 2, 3, 4, 9], [0]
for x in heap:
    heap += [y for y in xs if abs(x - y) <= 1 and y not in heap]
print(heap)
# [0, 1, 2, 3, 4]
```

The list grows while the loop walks through it. Appending to a list in this way is allowed in Python. Removing from it would skip elements.

**Choosing the gap**

The gap has to be larger than the spacing of the points and smaller than the space between the parts. If nothing lies between these two, no gap works. Then you need more points or another idea.
