**Same path, more time**

A move that works in the simulator can still surprise you on the floor. So run it slowly first. Slowing down keeps the path and stretches the clock. At 25 % every time is divided by 0.25:

```text
time_from_start / s        s = 0.25: four times as long
positions                  unchanged
velocities · s             the arm really is slower
accelerations · s²         if you send them
```

**Why the velocity changes too**

Velocity is angle per time. If the same angle takes four times as long, the arm turns at a quarter of the speed.

```python
q, t, v, s = 0.6, 2.0, 0.3, 0.25
print(q / t, q / (t / s), v * s)
# 0.3 0.075 0.075
```

**What an old velocity does**

The controller draws a smooth curve that leaves each point at the velocity you ask for. If that velocity is four times too large, the curve shoots past the point and has to come back.

**The first run**

Hands away from the arm, one person at the red button, nothing in the gripper. Slow first, then faster. While people stand close, 25 cm per second is the usual top speed for the hand when a robot is run by hand. Your cell's own safety rules come before anything a lesson says.
