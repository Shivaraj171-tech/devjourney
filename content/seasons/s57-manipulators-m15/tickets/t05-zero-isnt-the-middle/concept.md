**Room on both sides**

Every joint has a **stop** at each end. An arm that works close to one can't get out of the way any more. With a joint to spare you can keep some room, while the hand goes on working.

The wish: turn each joint towards the **middle of its range**.

```text
middle = (low + high) / 2        wish = pull · (middle - angle)
```

**Zero is only a mark**

Zero is where somebody put the mark when the arm was built. It may lie in the middle of the range, near a stop, or outside.

```python
for low, high in ((-170, 170), (20, 150), (-355, 5)):
    print((low + high) / 2, low <= 0 <= high)
# 0.0 True
# 85.0 False
# -175.0 True
```

A test with symmetric ranges can't tell "towards zero" from "towards the middle".

**A wish isn't a wall**

The wish keeps joints away from their stops as long as the job leaves room for it. If the job itself leads into a stop, the wish loses, because the job goes first.

So the hard limits still need their own check, which stops the arm.
