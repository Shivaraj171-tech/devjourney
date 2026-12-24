**Coriolis and centrifugal torques**

**The bucket and the skater**

Swing a bucket of water round in a circle at a steady speed. The bucket pulls outwards the whole time, and your hand has to pull it in. That is the **centrifugal** effect: speed squared, one joint.

A skater spinning with arms out pulls them in and spins faster, with nobody pushing. If the skater wanted to keep the same speed, the ice would have to brake them. That is the **Coriolis** effect: it needs two motions at once, the spin and the arms moving in or out.

A robot arm does both all the time.

**Where the torques come from**

Turn the shoulder at constant speed qd1 while the elbow stretches. The inertia about the shoulder grows, so the angular momentum M11 qd1 grows, and that takes torque:

```text
d/dt (M11 qd1) = (dM11/dt) qd1
```

M11 contains 2 m2 l1 lc2 cos(q2). Its rate of change is 2 h qd2, with

```text
h = - m2 l1 lc2 sin(q2)
```

So the shoulder needs **2 h qd1 qd2**. There is the 2: it comes from the 2 in the law of cosines. The elbow's own motion adds h qd2² through M12.

**Packed into a matrix**

Lagrange's equations give both joints at once. For our arm:

```text
shoulder:   h (2 qd1 qd2 + qd2²)
elbow:     -h qd1²
```

The elbow's term is the bucket: with the elbow bent, sin(q2) > 0, h is negative, and the motor supplies a positive torque to stop the forearm flying out straight.

It is usual to write these as a matrix times qdot. The recipe with **Christoffel symbols** (half the sum of three derivatives of M) gives

```text
C = [[ h qd2,   h (qd1 + qd2) ],
     [ -h qd1,  0             ]]
```

Multiply it out and both lines above come back.

**One joint, then two**

Elbow bent at 90°, so h = -0.15. The correct C next to the one with the missing qd1:

```python
h = -1.5 * 0.5 * 0.2 * 1.0   # -m2 l1 lc2 sin(90 deg)

def times(C, v):
    return [round(sum(c * x for c, x in zip(row, v)), 3) + 0.0 for row in C]

for qd1, qd2 in ((2, 0), (0, 2), (2, 2)):
    good = [[h * qd2, h * (qd1 + qd2)], [-h * qd1, 0]]
    bad = [[h * qd2, h * qd2], [-h * qd1, 0]]
    print((qd1, qd2), "good", times(good, (qd1, qd2)), "missing", times(bad, (qd1, qd2)))
# Output:
# (2, 0) good [0.0, 0.6] missing [0.0, 0.6]
# (0, 2) good [-0.6, 0.0] missing [-0.6, 0.0]
# (2, 2) good [-1.8, 0.6] missing [-1.2, 0.6]
```

With one joint moving the two agree. With both moving the shoulder is short by h qd1 qd2, here a third of the whole.

**Torques that do no work**

Take the kinetic energy 1/2 qdotᵀ M qdot and ask how these torques change it. They don't. The energy they seem to put in is exactly the energy the changing M accounts for. In matrix form:

```text
N = Mdot - 2C     is skew-symmetric:   zeros on the diagonal,  N21 = -N12
```

A skew matrix gives qdotᵀ N qdot = 0 for every qdot. Controllers in the next module use this to prove that they settle.

It is a property of **this** C. Shuffle terms between the entries and C qdot can stay the same while N is no longer skew. So check the matrix as well as the torque.

**Move both joints, then check the matrix**

An AI's Coriolis term is easy to test in the wrong way. One joint at a time never touches the cross terms. Move both, with different speeds, and one of them negative. Then compute Mdot by nudging the pose along qdot and look at Mdot - 2C: zeros on the diagonal, opposite signs across it. Those two checks together leave little room for a mistake.
