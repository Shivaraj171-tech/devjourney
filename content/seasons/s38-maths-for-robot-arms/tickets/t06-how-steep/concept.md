**Speed is how steep the line is**

Draw position against time. A fast joint draws a steep line, a slow one a flat line, and a joint at rest a level one. The steepness is the **slope**: how much it rises, divided by how long that took.

```text
slope = change in position / change in time
```

**On a curve, look at a short piece**

A curve is steeper in some places than in others. Zoom in far enough and any smooth curve looks straight. The slope of that tiny piece is the **derivative** at that point. When you see dq/dt in a later lesson, read it as "how fast q changes with time".

**One step back, one step ahead**

```python
def q(t):
    return t ** 2

h = 0.01
print(round((q(3 + h) - q(3 - h)) / (2 * h), 3))   # 6.0
```

From 3 - h to 3 + h is a gap of **two** steps, so divide by 2h.

**A steady move is the best test**

If a joint turns at exactly 1 rad/s, every correct method says 1. Twice that, or half, points straight at the gap.
