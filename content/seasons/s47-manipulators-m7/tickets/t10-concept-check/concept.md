**Module 7 on one page: control**

**Which controller for which job**

Every controller in this module is a spring and a damper. They differ in where the spring is attached and in how much the model helps.

```text
job                              controller                      needs
hold a pose                      PD + gravity compensation       g(q)
the same, with unknown weight    + integral, with windup guard   g(q)
follow a plan                    computed torque                 M, C, g and the plan
bring the gripper to a point     task-space spring               J and g(q)
touch a surface                  impedance                       J, g(q), the surface's axes
```

Further down in the list is not better. For a pose that has to be held, PD with gravity compensation is enough, it comes with a proof, and it forgives a poor mass matrix.

**The formulas in one place**

```text
PD:             tau = kp e - kd qdot                  e = q_goal - q
gains:          kp = J wn²     kd = 2 zeta wn J       overshoot = exp(-pi zeta / sqrt(1 - zeta²))
sag:            kp (q_goal - q) = g(q)                solve by repeating q = q_goal - g(q) / kp
compensation:   tau = kp e - kd qdot + g(q)           g at the pose right now
energy:         V = 1/2 qdotᵀ M qdot + 1/2 sum kp e²  dV/dt = - sum kd qdot²
integral:       + ki · sum of e dt                    wait while the motor is at its limit
computed:       tau = M (qddot_plan + kd e' + kp e) + C qdot + g          kp = wn², kd = 2 wn
task space:     F = kp (p_goal - p) - kd v            tau = Jᵀ F + g(q)
impedance:      K = R diag(k_along, k_into) Rᵀ        push = K · (how far behind the surface we aim)
ticks:          kd dt / J well below 1, for every joint
```

**The same goal, four times**

One link that needs 12 N m when level, inertia 0.9, asked to go from 1.2 rad to 0.3. First alone, then with 3 N m more weight than the model knows:

```python
import math

def go(comp, ki, extra, kp=60.0, kd=15.0):
    q, v, total = 1.2, 0.0, 0.0
    for _ in range(10000):
        e = 0.3 - q
        total += e * 0.001
        tau = kp * e - kd * v + ki * total + (12 * math.cos(q) if comp else 0.0)
        v += 0.001 * (tau - (12 + extra) * math.cos(q)) / 0.9
        q += 0.001 * v
    return round(0.3 - q, 3) + 0.0

for name, comp, ki in (("PD", False, 0), ("PD + g", True, 0), ("PD + g + I", True, 60)):
    print(name, "| short by", go(comp, ki, 0), "| with extra weight", go(comp, ki, 3))
# Output:
# PD | short by 0.199 | with extra weight 0.25
# PD + g | short by 0.0 | with extra weight 0.048
# PD + g + I | short by 0.0 | with extra weight 0.0
```

Each line removes one kind of ignorance. The spring knows nothing, the model knows the arm, and the sum learns the rest.

**What broke, ticket by ticket**

A damper at half strength. A weight that lifted. A weight looked up once and then trusted for the whole move. An energy without its half. A sum that kept adding while the motor had nothing more to give. A plan's acceleration that nobody passed on. A Jacobian the wrong way round. A stiffness in the table's axes on a sloping lid. And one set of gains for a heavy and a light joint.

Most of them still brought the arm somewhere near its goal. That is the trouble with feedback: it hides mistakes. The arm looks a bit lazy, or a bit nervous, and people turn up the gains.

**Five checks for any controller an AI writes**

They need a simulator, and you wrote one. First, start on the goal at rest: does it stay there? Second, set kp to 0: does it float? Third, start on the plan with an exact model: does it stay on the plan without any help from the gains? Fourth, make it hit its torque limits: what does it do when it comes back from there? Fifth, run it at the real tick, and work out kd dt / J for the lightest joint. Between them they catch most of the bugs in this module. A damper at half strength slips through, so measure an overshoot as well. For anything with a Jacobian or a tilted surface, add the power test and a push along each axis.
