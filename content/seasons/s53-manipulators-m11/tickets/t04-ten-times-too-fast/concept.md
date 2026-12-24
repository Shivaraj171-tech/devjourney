**The last gate**

A real arm protects itself. When a move asks for too much, it stops with the brakes, and somebody has to walk over. So check every move against the limits in the robot file **before** you send it.

**Where, and how fast**

Two things per joint. The angle has to stay between `lower` and `upper`. The speed has to stay below `velocity`, in radians per **second**.

**A step isn't a speed**

Between two points the joint turns by a difference in angle. Divide by the time between them:

```text
speed = |q[k+1] - q[k]| / (t[k+1] - t[k])
```

```python
step, limit = 1.2, 3.14
for dt in (0.1, 1.0):
    print(round(step / dt, 1), step / dt <= limit)
# 12.0 False
# 1.2 True
```

The same step is far too fast in a tenth of a second and easy in a whole one.

**When is a missing division invisible?**

When the points are one second apart. Test with several time steps.

**It's an average**

Between two points the arm can be faster than the average says. For a cubic from rest to rest the peak is 1.5 times the average. So leave room, or use many points.
