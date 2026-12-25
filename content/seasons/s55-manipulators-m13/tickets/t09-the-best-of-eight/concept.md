**Several guesses**

ICP settles in the nearest valley. If you don't know the turn, start it in several places, for example every 45 degrees. Lay the middles over each other for the shift.

Most starts end in a wrong valley. That's fine. One good one is enough.

**Keep the one that fits best**

Each start gives a pose and a gap that is left over. Take the pose with the smallest gap.

```python
import math
gaps = {0: 6.1, 90: 0.0, 180: 5.8, 270: 4.9}
best = min(gaps, key=gaps.get)
print(best, gaps[best])
# 90 0.0
```

Don't take the first one that comes to rest. They all come to rest.

**Say no**

There is always a smallest gap, even for a hinge. So compare it with a **limit**. It has to be above what noise and the spacing of the points cause, and below what a wrong part gives. Measure both.

The gap only knows the points that were seen. If a third of the part shows, a different part may fit just as well. Ask also how many points there are.
