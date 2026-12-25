**Speeds forget where you are**

The program works out joint speeds, holds them for 20 ms, and looks again. In those 20 ms the arm turns on a little curve while the plan bends elsewhere. The difference is tiny, and it stays.

After a thousand steps a thousand tiny differences have come together. Nobody corrects them, because only speeds are compared and never places.

**Pull it back**

Ask for the planned speed **plus** something that points back to the plan:

```text
speed = planned speed + pull · (planned place - hand)
```

With a pull of 5 per second, an error of 1 cm gives 5 cm/s towards the plan. What is off shrinks to about a third within 0.2 s.

```python
off, dt = 10.0, 0.02
for _ in range(10):
    off -= 5.0 * off * dt
print(round(off, 2))
# 3.49
```

**How strong is too strong**

Each step takes off the share pull · dt. At a share of 1 the error is gone in one step. Above 2 it grows, and the hand jumps from side to side.

A real arm doesn't follow at once, so stay far below 1. This is the pull towards the path from Module 7, now with a joint to spare.
