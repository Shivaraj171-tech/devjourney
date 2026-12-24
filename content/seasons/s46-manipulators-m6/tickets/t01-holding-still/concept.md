**Gravity torques: what it takes to hold still**

**A shopping bag at arm's length**

Hold a heavy bag close to your body and you can chat for ten minutes. Hold it out at arm's length and your shoulder gives up in one. The bag weighs the same. What changed is how far, sideways, the weight is from your shoulder.

Now raise that straight arm until the bag is above your head. The bag is as far from the shoulder as before, and the shoulder has a much easier time. Only the **horizontal** distance counts, because gravity pulls straight down.

**Weight times horizontal distance**

Take one link that makes an angle a with the floor. Its centre of mass is lc along the link, so it sits lc cos(a) sideways from the joint. The motor has to supply

```text
torque = m g · lc cos(a)
```

Level (a = 0) that is the full m g lc. Pointing up or hanging down (a = ±90°) it is zero. Past vertical the cosine turns negative, and the motor has to pull the other way to stop the link falling backwards.

The whole mass acts as if it sat at the centre of mass. For a uniform rod that is the middle.

**A joint carries everything beyond it**

The elbow holds up the forearm. The shoulder holds up the upper arm **and** the forearm, and the forearm's centre of mass is a long way out.

Which angle goes into the cosine? The one to the floor. Joint angles are measured from the previous link, so the forearm's angle to the floor is q1 + q2:

```text
elbow     = m2 g · lc2 cos(q1 + q2)
shoulder  = m1 g · lc1 cos(q1)  +  m2 g · ( l1 cos(q1) + lc2 cos(q1 + q2) )
```

The last bracket is the horizontal distance from the shoulder to the forearm's centre of mass: along the upper arm first, then along the forearm. Together the two torques are called **g(q)**. They depend on the pose and on nothing else.

**Four poses of the two-link arm**

Our arm has rods of 2.0 kg (0.5 m) and 1.5 kg (0.4 m). Stretched out level, upper arm raised with the forearm level, folded back over the shoulder, and hanging down:

```python
import math

def hold(q1, q2, g=9.81):
    a, b = math.radians(q1), math.radians(q1 + q2)
    elbow = 1.5 * g * 0.2 * math.cos(b)
    shoulder = 2.0 * g * 0.25 * math.cos(a) + 1.5 * g * 0.5 * math.cos(a) + elbow
    return round(shoulder, 2), round(elbow, 2)

for pose in ((0, 0), (90, -90), (30, 150), (-90, 0)):
    shoulder, elbow = hold(*pose)
    print(pose, "shoulder", shoulder, "elbow", elbow + 0.0)
# Output:
# (0, 0) shoulder 15.21 elbow 2.94
# (90, -90) shoulder 2.94 elbow 2.94
# (30, 150) shoulder 7.68 elbow -2.94
# (-90, 0) shoulder 0.0 elbow 0.0
```

In the third pose the forearm points backwards. It pulls the other way at the elbow and even helps the shoulder a little.

**The same answer from energy**

Lift a joint by a tiny angle and the weights rise a little. The work done is torque times angle, and it has to equal the potential energy gained:

```text
torque_j = change in P / change in q_j          with  P = g (m1 z1 + m2 z2)
```

So g(q) is the slope of the potential energy, one slope per joint. That makes a handy check, because it needs only the heights of the centres of mass. The chart in this ticket is made that way.

Holding still does no work, since nothing moves. The motor heats up all the same: torque takes current.

**Test a pose with the upper arm off level**

AI-written gravity code often gets the angles wrong in a way the obvious test can't see. Stretched out level, cos(q2) and cos(q1 + q2) are both 1. Raise the upper arm and level the forearm, and they are 0 and 1. Then nudge each joint and compare with the change in potential energy, in a few poses you didn't pick for being tidy.
