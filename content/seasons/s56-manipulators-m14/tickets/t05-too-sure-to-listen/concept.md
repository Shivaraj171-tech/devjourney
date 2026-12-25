**Move, then measure**

You have a value and know how unsure it is. Then two things happen again and again:

1. **Predict.** The box moves on by a step.
2. **Correct.** The camera gives a reading, and you blend it in, as in the last ticket.

This is a **Kalman filter** for a single number. It is a blend that takes its own last answer as one of the two sensors.

**Moving makes you less sure**

Every step is a bit wrong. So the doubt has to **grow** when you predict and shrink when you measure:

```text
predict    spread = √(spread² + step_spread²)
correct    spread gets smaller, by the rule of the blend
```

The two soon balance. From then on the camera always keeps the same small say.

```python
import math
s = 4.0
for _ in range(500):
    s = math.hypot(s, 0.3)
    s = s * 4.0 / math.hypot(s, 4.0)
print(round(s, 2))
# 1.08
```

Good to about 1 mm, with a camera of 4 mm.

**A filter that has gone deaf**

Leave out the growing, and the spread only ever shrinks. The camera's share goes to 0. The filter is now certain and no longer listens, while the belt slips on.

So don't believe the spread a filter reports. Compare it with the real error, on a recording where you know the truth.
