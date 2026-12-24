**Trajectories: a path and a timing**

**The route on the map, the timetable on the wall**

A bus route and a bus timetable are two documents. The route says which streets; the timetable says when the bus is where. Change the timetable and the bus still drives the same streets.

Robot moves split the same way. The **path** is the set of poses the arm passes through. The **timing** says how far along the path it is at each moment. Put together they are a **trajectory**: a pose for every time t. Keeping the two apart means you can fix the geometry once (this path misses the shelf) and then choose how fast to run it.

**One number for how far along**

Use a number s that runs from 0 at the start to 1 at the goal. The simplest path is a straight line in joint space:

```text
q(s) = q0 + s (q1 - q0)
```

At s = 0 that is q0, at s = 1 it is q1, at s = 0.5 every joint is halfway. Every joint uses the same s, so they all start and finish together.

The timing is a function s(t). The simplest one climbs at a constant rate and takes T seconds: s = t / T. Outside the move it has to stay put: s = 0 before t = 0, and s = 1 after t = T.

**Joint speed is ds/dt times the distance**

The motors also want the joint speeds. By the chain rule, with a path that is a straight line in joint space:

```text
dq/dt = (dq/ds) (ds/dt) = (q1 - q0) ds/dt          and for s = t / T:   ds/dt = 1 / T
```

A joint that turns 1.5 rad in 2 s does 0.75 rad/s. In 4 s it does half that. The units show it: s has none, so ds/dt is "per second", and it has to shrink when T grows.

Before and after the move ds/dt = 0. The arm is standing still, and the speed you report must say so.

**One base turn, two durations**

The base turns from -0.6 to 0.9 rad. Compare the speed from the chain rule with the speed measured from the positions:

```python
def move(t, T, q0=-0.6, q1=0.9):
    s = min(1.0, max(0.0, t / T))
    rate = 1 / T if 0 <= t <= T else 0.0
    return q0 + s * (q1 - q0), rate * (q1 - q0)

h = 1e-6
for T in (2.0, 4.0):
    measured = (move(1 + h, T)[0] - move(1 - h, T)[0]) / (2 * h)
    print(T, round(move(1, T)[1], 3), round(measured, 3), move(5, T))
# Output:
# 2.0 0.75 0.75 (0.9, 0.0)
# 4.0 0.375 0.375 (0.9, 0.0)
```

Formula and measurement agree, and at t = 5 s both moves are at the goal with speed 0.

**The start this timing can't do**

With s = t / T the speed goes from 0 to full in no time at all, and back to 0 just as abruptly at the end. Speed that jumps means an infinite acceleration, and a motor has a finite torque. A real arm lags behind, then shakes when it catches up. The next two tickets build timings that start gently.

The other trap is the end of the move. A controller doesn't stop calling your function at t = T. It asks for a set-point every few milliseconds, for as long as it is switched on.

**Two calls that catch a bad timing**

When an AI writes you a trajectory function, call it twice more than it expects. Once at t = 1.5 T: the arm must be at the goal, with speed zero. Once in the middle with T doubled: the reported speed must halve. A rate that forgets 1/T gives the right answer for a 1 second move, which is exactly the move people test with.
