**Stepping through time without inventing energy**

**Walking by compass with your eyes shut**

You walk round a hill, always along the slope. Look at the compass, close your eyes, walk ten steps in that direction, open them, look again. On a curved path each leg takes you slightly to the outside, because the direction was only right at its beginning. After a full round you are further out than where you started.

A simulator walks like that. It knows the acceleration at this instant, holds it for a small time dt, and then looks again. That is **numerical integration**. The errors per step are tiny. What matters is whether they cancel or pile up.

**Two versions of the same idea**

The simplest step is **explicit Euler**. Both updates use the old state:

```text
q_new    = q    + dt qdot
qdot_new = qdot + dt qddot(q, qdot)
```

**Semi-implicit Euler** changes one thing. It updates the speed first and moves with the new one:

```text
qdot_new = qdot + dt qddot(q, qdot)
q_new    = q    + dt qdot_new
```

The cost is the same, one evaluation of the dynamics per step. Both have an error of the same order: halve dt and it roughly halves. The difference shows when things go round and round, or back and forth.

**A swing in ten lines**

A mass on a spring, with qddot = -q. Its energy (q² + v²)/2 should stay at 0.5:

```python
def run(new_speed_first, dt, seconds=20):
    q, v = 1.0, 0.0
    worst = 0.0
    for _ in range(round(seconds / dt)):
        a = -q
        if new_speed_first:
            v = v + dt * a
            q = q + dt * v
        else:
            q, v = q + dt * v, v + dt * a
        worst = max(worst, abs((q * q + v * v) / 2 - 0.5))
    return round((q * q + v * v) / 2, 3), round(worst, 3)

for dt in (0.1, 0.05, 0.01):
    print(dt, "explicit", run(False, dt), "new speed first", run(True, dt))
# Output:
# 0.1 explicit (3.658, 3.158) new speed first (0.484, 0.026)
# 0.05 explicit (1.357, 0.857) new speed first (0.491, 0.013)
# 0.01 explicit (0.611, 0.111) new speed first (0.498, 0.003)
```

Each pair is the energy at the end and the worst error on the way. Explicit Euler only ever gains. The other version wobbles round the right value.

**Where the extra energy comes from**

For the spring you can do it exactly. One explicit step gives

```text
q_new² + v_new² = (q + dt v)² + (v - dt q)² = (1 + dt²) (q² + v²)
```

The cross terms cancel and a factor 1 + dt² is left. It's tiny, it's always above 1, and it applies at every step. So the swing grows for any dt, however small. A smaller step only makes it slower.

With the new speed in the position update, the step keeps a slightly bent version of the energy exactly, so the real energy can't run away. For an arm, whose M changes with the pose, that is no longer a guarantee. In ordinary swings it works very well. From a wild, high-energy start the energy can still drift, so check it.

**When one look per step isn't enough**

If you need real accuracy, look more than once per step. The classical **Runge-Kutta method (RK4)** evaluates the dynamics four times per step and averages the results cleverly. Halve dt and its error shrinks 16 times, where Euler's halves. It costs four evaluations, so it pays off when you want many correct digits.

Physics engines mostly choose something close to semi-implicit Euler, because it is cheap, doesn't blow up in normal use, and gets along with contacts. The names differ, so look up what "Euler" means in the engine you use.

**Run it long, with the motors off**

Byte's change passed its test, because the test swung the arm for one second and compared two step sizes. A steady leak needs time to show. When an AI touches an integrator, let the system run unpowered for many swings and plot the energy. A flat line with a small wobble is fine. A line that only ever goes up is a bug, whatever the pictures look like. And check that no pendulum returns higher than it started.
