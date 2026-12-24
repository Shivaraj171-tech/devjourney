**Steady-state error: why a spring stops short**

**The kitchen scale**

Put an apple on a spring scale and the pan sinks a little, then stops. It has to sink. A spring that isn't stretched or squeezed gives no force, so it can only carry the apple once it has given way.

A PD joint has the same problem. On the goal the error is zero, so the torque is zero. An arm with zero torque doesn't stay where it is.

**Where the spring wins**

It sinks until the error is big enough for the spring to carry the weight. At rest qdot = 0, so the damper is out of the picture:

```text
kp (q_goal - q) = g(q)          so        q = q_goal - g(q) / kp
```

What is left, q_goal - q, is the **steady-state error**. It is not a matter of waiting longer. The arm has arrived, in the wrong place.

The damper changes how it gets there, and has no say in where it ends.

**q on both sides**

The unknown pose sits on both sides: the error depends on the gravity torque, which depends on the pose, which depends on the error. You can't just read it off.

Guess, and improve. Start with q = q_goal, work out q_goal - g(q) / kp, and put the result back in. Each round changes the answer less, and when it stops changing, both sides agree. This is a **fixed-point iteration**. It settles as long as gravity changes slowly compared with the spring: a small nudge of q must move g(q) / kp by less than the nudge.

**One link, round by round**

A single link with kp = 40 N m/rad, asked to stay at 0.5 rad. Level, it takes 12 N m to hold:

```python
import math

kp, goal = 40.0, 0.5
q = goal
for n in range(4):
    print(n, round(q, 4), "spring", round(kp * (goal - q), 2), "weight", round(12 * math.cos(q), 2))
    q = goal - 12 * math.cos(q) / kp
for _ in range(50):
    q = goal - 12 * math.cos(q) / kp
print("end", round(q, 4), "spring", round(kp * (goal - q), 2), "weight", round(12 * math.cos(q), 2))
# Output:
# 0 0.5 spring 0.0 weight 10.53
# 1 0.2367 spring 10.53 weight 11.67
# 2 0.2084 spring 11.67 weight 11.74
# 3 0.2065 spring 11.74 weight 11.75
# end 0.2064 spring 11.75 weight 11.75
```

The first round gets most of the way. By the third, spring and weight agree to about 0.01 N m.

**Stiffer helps, and never finishes**

Double kp and the error roughly halves. For our arm the shoulder sags by 0.177 rad with kp = 80, and by 0.084 with 160. Halving it again takes 320. The error gets small and is never zero.

There is a price as well. A stiff spring makes a small mistake into a big torque, it hits harder when something is in the way, and it needs a faster control loop, as you'll see at the end of this module. The next ticket has a better idea.

**Balance the books**

A predicted pose from an AI looks fine as a number. Two checks sort it out. Which side of the goal is it on? Gravity can only make the arm sag. Then put the pose back into the balance: spring torque on one side, gravity torque **in that same pose** on the other. If they differ, the arm wouldn't stay there. This works for any arm and needs no simulation.
