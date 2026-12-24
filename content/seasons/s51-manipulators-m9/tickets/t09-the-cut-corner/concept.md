**The controller changes your path**

A plan is made of straight moves with corners. Stopping at every corner costs time and shakes the arm, so controllers blend. They leave the first move early and join the second one late, on a curve.

**The curve cuts the corner**

A corner is where it is because a post is inside it. The curve goes through that inside.

```text
share 0      the exact corner, with a stop
share 0.5    the curve begins halfway along one move and ends halfway along the next
```

A bigger share is smoother and cuts deeper.

**Check what the arm will drive**

The planned path is an idea. The rounded path is what the motors get. So run the check on the last version, after every step that changes the path. If it fails, use a smaller share and check again.

```python
for share in (0.5, 0.4, 0.3, 0.2, 0.1, 0.0):
    if share <= 0.2:  # stands for "the rounded path is free"
        break
print(share)   # 0.2
```

At share 0 you are back on the plan, which is known to be free. So there is always an answer, at worst a slow one.

**The same mistake in other clothes**

A path checked before the box is in the gripper. A path checked with yesterday's posts. Ask of every check whether it looked at the thing that will really happen.
