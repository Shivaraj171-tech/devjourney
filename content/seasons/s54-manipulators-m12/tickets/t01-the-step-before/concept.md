**A recording is a list of examples**

You can write a rule for every box, or you can show the arm what to do. Someone leads the hand to the box while the arm records. That is a **demonstration**.

A program can't learn from a film. It needs examples. Each one says: **this is what was seen, and this is what was done.**

**The step that comes after**

A step answers what was seen just before it. So the example for moment k holds the view at k and the step from k to k + 1.

```text
seen[k] = box - hand[k]
step[k] = hand[k+1] - hand[k]
```

```python
hand = [0, 2, 4, 5, 5]
print([b - a for a, b in zip(hand, hand[1:])])
# [2, 2, 1, 0]
```

Five places give four steps. The last place has no step after it.

**When it is one moment off**

Pair the view with the step **before** it, and the copy does what was right a moment ago. While the hand moves evenly, you don't notice: all steps are alike.

It shows where the speed changes. At the box, the step before was still a full one, so the copy walks on.
