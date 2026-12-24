**The trapezoidal speed profile**

**Drive it like a drag race with a stop line**

You have to cover a distance in the least time, starting and ending at rest, with a limited engine, limited brakes and a speed limit. Nobody needs a formula for this one. Floor it until you hit the speed limit, hold it there, then brake as hard and as late as you can.

Plot the speed against time and you get a trapezoid: a ramp up, a flat top, a ramp down. Nothing within the same limits is faster, because at every moment you are using all of one limit. The cubic and the quintic only touch theirs.

**Distance is the area under the speed curve**

The ramp up takes ta = vmax / amax and covers a triangle of area vmax ta / 2. The ramp down covers the same. Slide one triangle onto the other and the trapezoid becomes a rectangle of height vmax and width T - ta:

```text
D = vmax (T - ta)          so          T = D / vmax + vmax / amax
```

The first term is the time at full speed the whole way. The second is what starting and stopping costs, and it is the same for every long move.

**When there's no room to cruise**

Reaching vmax and braking again uses a distance of 2 · vmax ta / 2 = vmax² / amax. If the move is shorter than that, the flat top disappears and the plot is a triangle: speed up for half the distance, brake for the other half.

```text
D/2 = amax ta² / 2       so       ta = sqrt(D / amax),   v_peak = amax ta = sqrt(D amax),   T = 2 ta
```

Forget this case and the trapezoid formulas still return numbers. They give T < 2 ta, a cruise phase of negative length. The arm is told to accelerate for longer than the first half of the move, and the position jumps when the braking formula takes over.

**A swing and a nudge**

With vmax = 2 rad/s and amax = 8 rad/s² the switch-over distance is 0.5 rad. A 1.4 rad swing, exactly 0.5, and a 0.2 rad nudge:

```python
import math

def profile(D, vmax=2.0, amax=8.0):
    if D < vmax ** 2 / amax:
        ta = math.sqrt(D / amax)
        return 2 * ta, ta, amax * ta
    ta = vmax / amax
    return D / vmax + ta, ta, vmax

for D in (1.4, 0.5, 0.2):
    T, ta, v = profile(D)
    print(D, "T", round(T, 3), "ta", round(ta, 3), "peak", round(v, 3), "cruise", round(abs(T - 2 * ta), 3))
# Output:
# 1.4 T 0.95 ta 0.25 peak 2.0 cruise 0.45
# 0.5 T 0.5 ta 0.25 peak 2.0 cruise 0.0
# 0.2 T 0.316 ta 0.158 peak 1.265 cruise 0.0
```

The nudge peaks at 1.26 rad/s. At 0.5 rad the cruise has shrunk to nothing and both formulas agree.

**Fast has a price**

The acceleration jumps at every corner of the trapezoid: 0 to amax, amax to 0, 0 to -amax, and back to 0. Those are the clunks ticket 3 got rid of. For an empty gripper that is usually acceptable. For a full cup of something it isn't.

A controller can round the corners by limiting the **jerk**, the rate of change of acceleration, which gives an S-shaped speed curve. It takes a little longer than the trapezoid and is a lot kinder to gearboxes.

**Ask for a tiny move**

AI-written trapezoid code often covers only the long case, and it looks finished: three phases, neat formulas, a correct plot for the example. Ask it for a very small move. Then sample the position finely and look for the biggest step between neighbours. It should never be more than vmax times the tick. While you're there, try a negative distance and a distance of zero.
