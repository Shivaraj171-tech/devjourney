**Cubic polynomials: four conditions, four numbers**

**Pinning down both ends**

Push a child on a swing and you care about two things at each moment: where the swing is and how fast it is going. A joint is the same. To hand a move over cleanly you have to say, at both ends, the position and the speed. That is four numbers.

A cubic polynomial has exactly four coefficients, so it is the simplest curve that can meet four conditions:

```text
x(t) = a0 + a1 t + a2 t² + a3 t³
v(t) = a1 + 2 a2 t + 3 a3 t²
```

**Two are free, two take a little algebra**

At t = 0 everything with a t in it vanishes, so a0 = x0 and a1 = v0. The other two come from t = T. With D = x1 - x0:

```text
a2 T² +   a3 T³ = D - v0 T            (arrive at x1)
2 a2 T + 3 a3 T² = v1 - v0            (arrive at speed v1)
```

Take 3 times the first minus T times the second, and a3 drops out. Take T times the second minus 2 times the first, and a2 drops out:

```text
a2 = ( 3 D - (2 v0 + v1) T) / T²
a3 = (-2 D + (v0 + v1) T) / T³
```

Set v0 = v1 = 0 and you get the rest-to-rest cubic: 3D/T² and -2D/T³. With D = 1 and τ = t/T that is the timing s = 3τ² - 2τ³.

**Rolling start, full stop**

From 0 to 1 in 2 seconds, already moving at 0.5 when it starts and stopping at the end:

```python
def cubic(x0, x1, v0, v1, T):
    D = x1 - x0
    return [x0, v0, (3 * D - (2 * v0 + v1) * T) / T ** 2, (-2 * D + (v0 + v1) * T) / T ** 3]

def at(a, t):
    return a[0] + a[1] * t + a[2] * t ** 2 + a[3] * t ** 3, a[1] + 2 * a[2] * t + 3 * a[3] * t ** 2

good = cubic(0, 1, 0.5, 0, 2)
rest = [0, 0.5, 3 / 4, -2 / 8]
print(good, at(good, 2))
print(rest, at(rest, 2))
# Output:
# [0, 0.5, 0.25, -0.125] (1.0, 0.0)
# [0, 0.5, 0.75, -0.25] (2.0, 0.5)
```

The second line keeps the start speed but uses the rest-to-rest a2 and a3. It sails to 2.0 and is still moving at 0.5.

**Through a waypoint without stopping**

Two cubics, one per leg. The first ends at the waypoint with speed v; the second starts there with the same v. Position and speed then agree on both sides of the join, so the motor feels no step in speed.

Which v? You choose. If a joint keeps going the same way on both legs, something like the average speed of the two legs works well. If it turns round at the waypoint, 0 is the natural choice. In this ticket the base sweeps through at 1 rad/s while the shoulder and elbow, which turn round there, get 0.

The acceleration may still step at the join, because a cubic has no coefficients left to control it. The next ticket fixes that.

**Test an end speed that isn't zero**

AI-written cubic code is usually the rest-to-rest version, because that is the version in most examples. It passes every test that starts and stops. So test it with v0 and v1 both different from zero, and different from each other, then evaluate position AND speed at both ends. Four numbers in, the same four numbers out.
