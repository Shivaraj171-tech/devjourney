**Nobody tells you the pairs**

`fit` needs pairs. If you knew the pose, the pairs would be easy: the nearest ones. If you knew the pairs, the pose would be easy. You know neither.

So begin with a rough guess of the pose, and take turns.

**Guess, pair, fit, and again**

1. Lay the drawing out in the current pose.
2. Each seen point takes the nearest point of the drawing as its partner.
3. Fit to these pairs. The drawing moves a little closer.
4. **Look for new partners**, because now others are nearest.

This is **ICP**, iterative closest point (Besl and McKay, 1992). No round makes the average squared gap larger, so it always comes to rest.

**At rest isn't the same as right**

ICP walks downhill to the nearest resting place. From a poor guess that can be a wrong one, with the drawing turned the wrong way round. More rounds don't help then.

```python
def walk(x, valleys):
    return min(valleys, key=lambda v: abs(v - x))
print(walk(10, [0, 180]), walk(120, [0, 180]))
# 0 180
```

So look at the gap that is left over. Even a good fit keeps a small one, about half the spacing of the drawing's points.
