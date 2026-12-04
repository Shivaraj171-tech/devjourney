**Blends that end moving**

When the final speed vf isn't zero, the last blend is its own parabola, q = b0 + b1 t + b2 t², and the trajectory is no longer symmetric. Two tools solve it.

The speed graph's area is the distance:

```text
V (tf - tb) + vf tb / 2 = qf - q0
```

And the final parabola's speed b1 + 2b2 t must run from V at tf - tb to vf at tf, so b2 = (vf - V)/(2tb). b1 follows from either speed condition and b0 from position continuity. If both V and tb are unknown, the area relation alone can't fix both.
