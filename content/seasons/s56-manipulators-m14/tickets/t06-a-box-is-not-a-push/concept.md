**Compare with what you expect**

A motor needs torque to hold the arm, to carry the box and to speed up. All of that is normal. A person who gets in the way adds something **on top**.

Module 6 gave you the arm's own equation. It says what the torque should be. What is left over comes from outside:

```text
from outside = measured - expected
```

This rest is called the **residual**.

**Where the limit goes**

The limit has to be above what noise and small errors of the model cause, and below what a person should ever feel. Measure the first: run the job a hundred times alone and look at the largest rest.

```python
rest = [0.4, -1.1, 0.9, 2.0, -1.7]
limit = 3 * max(abs(r) for r in rest)
print(limit, limit / 0.7)
# 6.0 8.571428571428571
```

6 Nm at 0.7 m from the joint is a push of about 9 N.

**Three in a row**

A single wild reading shouldn't stop the arm. So ask for three moments in a row above the limit. At 500 readings per second that costs 4 ms.

And the model has to know the load. If it thinks the hand is empty, the box itself looks like somebody leaning on the arm.
