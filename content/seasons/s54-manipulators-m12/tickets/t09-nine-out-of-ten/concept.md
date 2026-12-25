**Nine out of ten**

Throw a fair coin ten times, and seven heads or more come up in about one try out of six. Ten runs of a robot are ten throws as well. The score you see is the true rate plus luck.

**A range instead of a number**

So report a range the true rate probably lies in. A good formula for few runs is **Wilson's**, with rate p, n runs and z = 1.96:

```text
grow   = 1 + z²/n
middle = (p + z²/(2n)) / grow
half   = z · sqrt(p(1-p)/n + z²/(4n²)) / grow
```

```python
import math
p, n, z = 0.9, 10, 1.96
grow = 1 + z * z / n
middle = (p + z * z / (2 * n)) / grow
half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / grow
print(round(middle - half, 2), round(middle + half, 2))
# 0.6 0.98
```

Built this way, the range holds the true rate in about 95 of 100 tests.

**Which copy is better?**

If the two ranges don't touch, one copy is better. If they overlap, say so and do more runs. This rule is strict: a finer test may find a difference a little earlier.

Four times as many runs make the range about half as wide. And both copies need the same starts, on the same day, or you compare the light in the room.
