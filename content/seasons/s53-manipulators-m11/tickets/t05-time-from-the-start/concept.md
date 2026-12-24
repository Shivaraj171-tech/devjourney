**A whole move in one message**

Your program doesn't steer the motors. It sends the whole move at once, and a **controller** near the arm carries it out, hundreds of ticks a second. It fills in the angles between your points by itself.

```text
joint_names    which joints, in which order
points         positions, velocities, time_from_start
```

**Counted from the start**

`time_from_start` is the time since the start of the whole move. It isn't the time since the point before.

```python
gaps = [1.0, 0.5, 1.0]       # seconds from each point to the next
t, times = 0.0, [0.0]
for g in gaps:
    t += g
    times.append(t)
print(times)
# [0.0, 1.0, 1.5, 2.5]
```

**It has to grow**

Each point must come later than the one before. Two points due at the same time would mean two poses at once. The usual ROS controller refuses such a message.

**End at rest**

The last point's velocity should be zero. By default the same controller rejects a move that ends while the arm still turns, because what should happen next?

**Two points hide it**

With a single gap both ways of counting give the same number. Test with four points and gaps that differ.
