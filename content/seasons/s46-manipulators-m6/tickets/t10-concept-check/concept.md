**Module 6 on one page: dynamics**

**One equation, read two ways**

Everything in this module is one line:

```text
tau = M(q) qddot + C(q, qdot) qdot + g(q)
```

**Inverse dynamics** reads it from right to left: the motion is known, the torques are wanted. Planners use it to see whether the motors can manage a move. **Forward dynamics** reads it the other way: torques known, acceleration wanted. Simulators use it, step after step.

The three terms answer three questions. What does it cost to speed up? What does it cost to be moving at all? What does it cost to be held up? Each depends on the pose, and only the last one is still there when the arm stands still.

**The formulas in one place**

```text
gravity:      torque = weight x horizontal distance,   g(q) = slope of the potential energy
inertia:      I_axis = I_com + m d²
mass matrix:  M = sum of m Jvᵀ Jv + I Jwᵀ Jw           symmetric, never singular
velocity:     h = -m2 l1 lc2 sin(q2)
              C qdot = ( h (2 qd1 qd2 + qd2²),  -h qd1² )      Mdot - 2C is skew
slower by k:  tau_slow = g + (tau - g) / k²
out:          a_point = a + alpha x r + w x (w x r),   start with a_base = +g upwards
in:           n = N + r_com x F + n_next + r_next x f_next,    tau = z · n
one column:   M e_j = Newton-Euler at rest, qddot = e_j, gravity off
forward:      solve M qddot = tau - (C qdot + g)
one step:     qdot += dt qddot,  then  q += dt qdot
```

The first five lines are for the two-link arm or for one joint. The rest work for any arm.

**The whole module in one drop**

Let the two-link arm go from level, motors off. The first instant uses gravity, the mass matrix and a coupled solve:

```python
g = 9.81
m11, m12, m22 = 0.921667, 0.23, 0.08
g1, g2 = (2.0 * 0.25 + 1.5 * 0.7) * g, 1.5 * 0.2 * g
det = m11 * m22 - m12 * m12
a1 = (-m22 * g1 + m12 * g2) / det
a2 = (m12 * g1 - m11 * g2) / det
print("holding", round(g1, 2), round(g2, 2))
print("released", round(a1, 2), round(a2, 2))
print("tip acceleration", round(0.5 * a1 + 0.4 * (a1 + a2), 2), "m/s², free fall is", -g)
# Output:
# holding 15.21 2.94
# released -25.9 37.67
# tip acceleration -8.24 m/s², free fall is -9.81
```

The shoulder drops, the elbow opens the other way, and the tip starts down a little more slowly than a dropped stone. Every number there comes from a ticket in this module.

**What broke, ticket by ticket**

The elbow's own angle used where the angle to the floor belonged, and a shoulder that forgot the forearm. An inertia that never changed. A forearm that wasn't turning, on paper. A Coriolis term counted once. Gravity scaled down along with the speed. A force without its lever arm. Gravity in the columns of the mass matrix. Joints that didn't feel each other. And a tidy integrator that made energy.

Notice how many of them were right in the simplest pose, or with one joint moving. Stretched out level, at rest, one joint at a time: that's where wrong dynamics looks right.

**Four checks for any dynamics an AI writes**

They need no robot and no reference data. First, at rest: do the torques match the slope of the potential energy? Second, the mass matrix: is it symmetric, and does its kinetic energy match the speeds of the links? Third, there and back: does forward dynamics undo inverse dynamics, with every joint moving? Fourth, motors off for a long time: does the energy stay where it was? Use untidy poses. A pose with zeros in it hides things.
