**Lyapunov: an energy that can only go down**

**A marble in a bowl of honey**

Drop a marble into a bowl of honey. You can't say exactly how it will roll, and you don't need to. You know where it ends up: at the bottom. It has some energy, the honey takes a bit away whenever it moves, nothing adds any, and only the bottom has none left.

That argument never mentions the path. It holds for every start and every bowl with one lowest point. Aleksandr Lyapunov turned this kind of argument into a method for differential equations, and control engineers use it every day.

**The arm's own bowl**

For PD with gravity compensation the energy is

```text
V = 1/2 qdotᵀ M(q) qdot  +  1/2 sum of kp (q_goal - q)²
```

The first part is the moving arm. The second is what is stored in the virtual springs. V is never negative, and it is 0 in one state only: at rest on the goal.

Where does the half in the spring come from? Stretching a spring by x takes a force that grows from 0 to k x. The average is k x / 2, times the distance x.

**Only the dampers are left**

How fast does V change? The power that goes into the arm is qdotᵀ times the torque that is left after gravity, and that is qdotᵀ (kp e - kd qdot). The springs give out qdotᵀ kp e at the same moment. Add the two:

```text
dV/dt = qdotᵀ (kp e - kd qdot) - qdotᵀ kp e = - sum of kd qdot²
```

The spring's gain and loss cancel exactly. What is left is never positive: V can't climb.

One detail is hidden in "the power that goes into the arm". The mass matrix changes as the arm moves, and the Coriolis torques are there too. They cancel each other, because Ṁ - 2C is skew-symmetric. That was the odd fact at the end of the Coriolis ticket.

**Where the joules go**

One joint, J = 0.5, on its way to the goal from 1 rad away. V, the damper's work so far, and a version of V that forgot the half:

```python
kp, kd, J, dt = 30.0, 3.0, 0.5, 0.0001
e, v, lost = 1.0, 0.0, 0.0          # e = goal - q
for k in range(8001):
    if k % 1600 == 0:
        kinetic = 0.5 * J * v * v
        V, wrong = kinetic + 0.5 * kp * e * e, kinetic + kp * e * e
        print(round(k * dt, 2), "V", round(V, 2), "taken", round(lost, 2), "sum", round(V + lost, 2), "| no half", round(wrong, 2))
    v += dt * (kp * e - kd * v) / J
    e -= dt * v
    lost += dt * kd * v * v
# Output:
# 0.0 V 15.0 taken 0.0 sum 15.0 | no half 30.0
# 0.16 V 9.24 taken 5.76 sum 15.0 | no half 12.89
# 0.32 V 1.73 taken 13.27 sum 15.0 | no half 1.98
# 0.48 V 1.06 taken 13.94 sum 15.0 | no half 2.03
# 0.64 V 0.47 taken 14.53 sum 15.0 | no half 0.57
# 0.8 V 0.09 taken 14.91 sum 15.0 | no half 0.14
```

V plus what the damper took stays at 15 J. The version without the half goes down and then up again, between 0.32 and 0.48 s. A monitor would call that an intruder.

**Why it can't get stuck**

dV/dt is zero whenever the arm stands still, also in the wrong place. Could it stop there? No: at rest away from the goal the springs still pull, so the arm starts moving again and V drops further. The only place where it can stay at rest is the goal. This last step of the argument has a name too, LaSalle's principle.

The proof also tells you what it needs: exact gravity, kp and kd above zero, a fixed goal. Drop one and the promise is gone. With a wrong mass in the model the arm still settles for ordinary gains, just not on the goal.

**Two tests, one of them hostile**

A monitor written by an AI has to be tested from both sides. Run a healthy move: no alarm, from start to finish. Then push the arm on purpose and see that the alarm comes, soon after the push. A monitor that never fires passes the first test, and one that always fires passes the second.

And check the formula against physics: the change of V over one tick must be the damper power times the tick. A wrong factor can't hide from that.
