**Computed torque: ask for an acceleration, get it**

**The passenger who sees the road**

Follow a car by looking only at the gap. When it speeds up, nothing happens at first. The gap has to grow before you react, so you are always behind. Now suppose the other driver tells you over the phone: "I'm speeding up now." You press the pedal at the same moment and the gap stays as it is. You still watch it, for the small things.

Reacting to the gap is **feedback**. Acting on what you know in advance is **feedforward**. A robot that follows its own plan has every reason to use both, since it wrote the plan.

**Choose the acceleration first**

The controller works in two steps. First decide what acceleration we would like:

```text
a = qddot_plan + kd (qdot_plan - qdot) + kp (q_plan - q)
```

The plan's own acceleration, plus a correction if we are off. Then inverse dynamics turns it into torques:

```text
tau = M(q) a + C(q, qdot) qdot + g(q)
```

Put tau into the arm's equation of motion. C, g and M are the same on both sides, and what remains is **qddot = a**. The arm does what we asked. All the ugly parts, coupling, Coriolis, gravity, have been cancelled by the model. This is **computed-torque control**, also called inverse dynamics control.

**The error lives by itself**

With e = q_plan - q, the line qddot = a becomes

```text
e'' + kd e' + kp e = 0
```

for every joint, separately, in every pose. No inertia in it, no coupling. So kp = wn² and kd = 2 wn give critically damped errors, the same for the heavy shoulder and the light elbow. Compare that with the first ticket, where J was in both gains.

Leave out qddot_plan, and the right side is no longer 0. It is qddot_plan. The plan's acceleration keeps feeding the error, and a rough estimate for its size is qddot_plan / kp.

**With the plan's acceleration, and without**

One joint follows a smooth 1 second move of 1 rad, starting 0.1 rad off its plan. The model is exact, so the joint does the acceleration we ask for:

```python
def plan(t):
    s = min(1.0, t)
    return 10*s**3 - 15*s**4 + 6*s**5, 30*s**2 - 60*s**3 + 30*s**4, 60*s - 180*s**2 + 120*s**3

def follow(feedforward, wn=10.0, dt=0.001):
    q, v, out = -0.1, 0.0, []
    for k in range(1001):
        p, pv, pa = plan(k * dt)
        if k % 250 == 0:
            out.append(round(p - q, 3))
        a = wn ** 2 * (p - q) + 2 * wn * (pv - v) + (pa if feedforward else 0.0)
        v += dt * a
        q += dt * v
    return out

print("t = 0, 0.25, 0.5, 0.75, 1.0")
print("with the plan's acceleration", follow(True))
print("without it", follow(False))
# Output:
# t = 0, 0.25, 0.5, 0.75, 1.0
# with the plan's acceleration [0.1, 0.028, 0.004, 0.001, 0.0]
# without it [0.1, 0.059, 0.04, -0.015, -0.04]
```

The first error dies out and stays away. The second one never leaves as long as the plan speeds up or brakes.

**What the model has to be good at**

The cancelling is only as good as the model. If the real arm is 10% heavier than the file says, a tenth of every term is left over, and kp and kd have to deal with that. That is why the correction stays in, even when the plan looks perfect.

It costs something too. The whole of inverse dynamics runs at every tick, hundreds of times a second. For six joints that is Newton-Euler's job, and for a computer it is little work today.

And torque limits still count. A plan that asks for more than the motors have can't be followed by any controller. Module 5 and Module 6 are there to check that beforehand.

**Start on the plan and stay there**

The cleanest test of a tracking controller written by an AI needs no gains at all. Start exactly on the plan, with an exact model. Then the correction is zero all the way, and the arm has to stay on the plan to simulation accuracy. If it doesn't, a piece of the feedforward is missing.

The second test: start ONE joint off its plan. Its error must die out as the formula says, and the others must not notice.
