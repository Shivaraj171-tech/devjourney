**Not all joints cost the same**

"Least motion" counts a turn of the shoulder like a turn of the wrist. For the motors that isn't true: the shoulder moves the whole arm.

So give each joint a **cost** c and make the sum of c · speed² as small as possible, while the hand still gets its speed.

**Divide by the cost**

The solution has the cost in it upside down:

```text
speeds = C⁻¹ · Jᵀ · (J · C⁻¹ · Jᵀ)⁻¹ · v
```

Multiply instead of dividing, and expensive joints get most of the work. Dear means little.

```python
levers, v = (0.5, 0.5), 1.0
for costs in ((1, 1), (4, 1)):
    w = [a / c for a, c in zip(levers, costs)]
    print([round(x * v / sum(a * b for a, b in zip(levers, w)), 2) for x in w])
# [1.0, 1.0]
# [0.4, 1.6]
```

With a cost of 4 the first joint does a quarter of what the second does.

**Hit the target, miss the point**

With the costs the wrong way round, the hand still moves exactly as asked. A test that only looks at the hand passes.

So test the point of the whole thing as well: does the dear joint turn less? Is there any other solution that costs less?
