**PD control: a spring to pull, a damper to brake**

**The door that closes itself**

Many heavy doors have a closer: a spring that pulls them shut and an oil-filled cylinder that slows them down. Take the oil out and the door slams, or swings through and back again if it can. Put in thick oil and it takes half a minute to close.

A robot joint can be made to feel the same way. There is no spring in it. The computer reads the angle and the speed, works out the torque a spring and a damper would give, and asks the motor for that.

**Two gains**

The rule is called **PD control**, for proportional and derivative:

```text
tau = kp (q_goal - q) - kd qdot
```

**kp** is the spring: twice the error, twice the torque. Its unit is N m per radian. **kd** is the damper: it always pushes against the motion, harder when the joint is faster. Its unit is N m per rad/s.

At the goal and at rest both terms are zero. On the goal but still moving, only the damper works, and it brakes.

**Speed and damping, chosen by hand**

Put the torque into J qddot = tau. With the error e = q - q_goal:

```text
J qddot + kd qdot + kp e = 0
  qddot + 2 zeta wn qdot + wn² e = 0        the standard form
```

The second line is the same equation divided by J, with two new names. **wn**, the natural frequency in rad/s, says how fast the joint answers. **zeta**, the damping ratio, says how it arrives. Below 1 it overshoots. At 1 it gets there without overshoot, as fast as that is possible. Above 1 it crawls.

Match the terms, and the gains fall out:

```text
kp = J wn²          kd = 2 zeta wn J
```

**Four swings of one joint**

How far a joint overshoots depends on zeta alone: exp(-pi zeta / sqrt(1 - zeta²)), as a share of the step. Here a joint with J = 0.5 makes a step of 1 rad, once with the right kd and once with half of it:

```python
import math

def swing(kp, kd, J=0.5, dt=0.001):
    q, v, top = 0.0, 0.0, 0.0
    for _ in range(3000):
        v += dt * (kp * (1.0 - q) - kd * v) / J
        q += dt * v
        top = max(top, q)
    return top - 1.0

wn = 10
for zeta in (0.3, 0.7):
    formula = math.exp(-math.pi * zeta / math.sqrt(1 - zeta ** 2))
    kp, kd = 0.5 * wn ** 2, 2 * zeta * wn * 0.5
    print("zeta", zeta, "formula", round(formula, 2), "full kd", round(swing(kp, kd), 2), "half kd", round(swing(kp, kd / 2), 2))
# Output:
# zeta 0.3 formula 0.37 full kd 0.37 half kd 0.62
# zeta 0.7 formula 0.05 full kd 0.05 half kd 0.31
```

Half the damping turns a neat 5% into 31%.

**The gains belong to a pose**

J is in both gains. For the base of our three-joint arm it is 0.48 kg m² with the arm stretched out and 0.10 with the arm folded. The same gains on both give two very different joints: kp and kd that suit the long arm make the folded one twice as fast as you asked for.

So the honest question is "what wn and zeta do I want?", and the gains come from that and the inertia. Whoever types kp = 50 because it worked last time has skipped the question.

**Measure the overshoot**

A missing 2 is an easy thing for an AI to write, and the code looks fine: the joint still arrives. So don't read the formula, measure it. Make one step, take the highest point, and compare the overshoot with the formula for the zeta you asked for. Then ask for zeta = 1. Any overshoot at all means that the damping isn't what it claims to be.
