**Two lists side by side with `zip`, positions with `enumerate`**

A robot keeps parallel lists: the plan for each tick and what the encoder read at each tick. `zip` walks them together and hands you one value from each list per pass.

```python
plan = [0.0, 5.0, 10.0]
read = [0.0, 6.0, 9.0]
for target, actual in zip(plan, read):
    print(actual - target)   # 0.0, then 1.0, then -1.0
```

`enumerate` hands you a counter along with each value, so you know where in the list you are without keeping your own `i`.

```python
for tick, angle in enumerate(read):
    print(tick, angle)       # 0 0.0, then 1 6.0, then 2 9.0
```

The counter starts at 0, the same as list indexes, so `read[tick]` is always `angle`. `enumerate(read, start=1)` counts from 1 instead. That suits a numbered list for people ("box 1 of 3"), but the numbers no longer match the indexes.

**`zip` stops at the shorter list**

If the encoder dropped its last reading, `zip(plan, read)` simply stops early. No error, one pair fewer. That is often what you want, but check the lengths when a count comes out short.

**Order matters in a subtraction**

`actual - target` and `target - actual` have the same size and opposite signs. Pick one, write it in the docstring, and test a case where the joint is ahead.

**Checking Byte's report code**

Feed it a list where you know the answer: a single spike, at a known tick, in a known direction. If the report doesn't name that tick and that sign, it is wrong.
