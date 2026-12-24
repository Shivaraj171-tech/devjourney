**Gravity compensation: the model carries, the springs move**

**The desk lamp that stays put**

A good desk lamp with springs in its arm stays wherever you leave it. Push it down, it stays down. Pull it over your book, it stays there. The springs are arranged so that they carry the lamp's weight in every position, and your finger only has to move it.

A robot can do the same with motors. If the computer knows the weight, it can carry it, and what is left feels as light as in space.

**One more term**

Add the holding torque to the PD law:

```text
tau = kp (q_goal - q) - kd qdot + g(q)
```

Look at rest again. The arm stands still when the total torque equals g(q), so

```text
kp (q_goal - q) + g(q) = g(q)          which leaves        q = q_goal
```

The weight cancels, and with it the sag. No stiff springs needed: soft ones arrive at the same place, only more slowly. That matters near people, since a soft arm gives way when it bumps into something.

**Weighed where it is, now**

In g(q), q is the pose the arm is in at this moment. It is not the start and not the goal. The controller runs a few hundred times a second or more, and each time it has the measured angles in its hand.

Work g out once at the start and you get a constant torque: right at the start, and wrong by g(q) - g(q_start) everywhere else. The springs have to make up the difference, and to do that they need an error. The sag is back, smaller and in a different spot for every move.

**Three ways to hold 0.2 rad**

One link (12 N m to hold it level, inertia 0.9), soft springs, moving from 1.3 rad down to 0.2:

```python
import math

def weight(q):
    return 12 * math.cos(q)

def move(hold, kp=30.0, kd=10.0):
    q, v = 1.3, 0.0
    for _ in range(8000):
        tau = kp * (0.2 - q) - kd * v + hold(q)
        v += 0.001 * (tau - weight(q)) / 0.9
        q += 0.001 * v
    return round(q, 3)

print("no compensation", move(lambda q: 0.0))
print("weight at the start", move(lambda q: weight(1.3)))
print("weight right now", move(weight))
# Output:
# no compensation -0.193
# weight at the start -0.091
# weight right now 0.2
```

Only the last one ends at 0.2. The one in the middle carries the arm as if it still pointed steeply up, where it weighs little on the joint.

**Float mode, and what it asks for**

Set kp to 0 and keep a little damping. The arm weighs nothing in your hand and stays where you let go. This is how you can teach a robot by hand: push it to the pose, press a button.

Float mode is also the strictest test there is. With springs, a wrong g gets covered up by a small error. Without them any mistake makes the arm move. An unmodelled gripper of 1 kg would be enough to make it sink.

**Try it with kp = 0**

When an AI hands you gravity compensation, landing on the goal proves little, because the version that uses the goal's weight does that too. Set kp to 0, put the arm in three or four poses that are neither start nor goal, and let it run for a second. It has to stay to the last digit in simulation. On a real arm, watch it with your hand on the stop button.
