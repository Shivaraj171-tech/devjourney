**Every term of the equation, from one function**

**Weighing the cat**

The cat won't sit on the scales. So you step on holding the cat, then without it, and subtract. One instrument, two readings, and you have the number you couldn't measure directly.

Newton-Euler is the scales. It returns the sum tau = M qddot + C qdot + g, never the parts. But you decide what goes in, and with the right inputs everything except one part is zero.

**Which inputs isolate which term**

Three questions, all to the same function id(q, qdot, qddot, g):

```text
g(q)              = id(q, 0, 0, 9.81)          at rest, just holding
C qdot + g        = id(q, qdot, 0, 9.81)       the "bias": moving on, not speeding up
column j of M(q)  = id(q, 0, e_j, 0)           at rest, no gravity, joint j at 1 rad/s²
```

e_j is 1 for joint j and 0 for the rest. Multiplying a matrix by e_j picks out its column j, the trick from Module 3's Jacobians. For an arm with n joints that is n calls for M, and one for the bias.

**Gravity in every column**

Leave gravity on while asking for columns and each one comes back as M's column **plus the whole vector g(q)**:

```text
id(q, 0, e_j, 9.81) = M e_j + g(q)
```

For a stretched arm g is much larger than M's entries, so the result looks nothing like a mass matrix. It isn't symmetric. Its diagonal can be negative, if the motor has to pull the joint the negative way to hold it.

On the UR5e the shoulder's zero direction and sign make exactly that happen: minus 59.7 N m of holding torque on top of 4.3 kg m² of inertia.

**The two-link arm asks itself**

The closed-form inverse dynamics of tickets 1 to 5, at rest, used as the scales:

```python
import math

def torque(q1, q2, a1, a2, g):
    c2, level = math.cos(q2), math.cos(q1 + q2)
    m11 = 2.0 * 0.25 ** 2 + 0.5 / 12 + 1.5 * (0.25 + 0.04 + 0.2 * c2) + 0.02
    m12 = 1.5 * (0.04 + 0.1 * c2) + 0.02
    g2 = 1.5 * g * 0.2 * level
    g1 = (2.0 * 0.25 + 1.5 * 0.5) * g * math.cos(q1) + g2
    return [m11 * a1 + m12 * a2 + g1, m12 * a1 + 0.08 * a2 + g2]

for g in (0.0, 9.81):
    first, second = torque(0.3, 0.8, 1, 0, g), torque(0.3, 0.8, 0, 1, g)
    print("g =", g, [round(x, 3) for x in first], [round(x, 3) for x in second])
# Output:
# g = 0.0 [0.831, 0.185] [0.185, 0.08]
# g = 9.81 [13.88, 1.519] [13.234, 1.415]
```

With g = 0 the second entry of the first column equals the first entry of the second. With gravity on, nothing matches.

**Why keep the terms apart**

A controller that holds the arm up needs g(q) and nothing else. One that follows a fast move needs all of it. A simulator needs M on one side and the bias on the other. All three can be served by one well-tested function, for a two-joint toy and for a UR5e alike.

M is also interesting to look at. On the UR5e the inertia about the shoulder axis goes from 1.6 to 4.3 kg m² as the arm unfolds in this ticket's move. A controller tuned for the folded arm gets a different robot when it stretches out.

**Symmetry costs one line**

Whenever an AI hands you a mass matrix, compare it with its own transpose. That one line would have caught this bug on any arm in nearly any pose. Then put the pieces back together: M qddot plus the bias must equal a direct Newton-Euler call for random q, qdot and qddot. If a term leaked into another, the sum counts it twice.

Beware of arms lying flat. If all axes are vertical, gravity does nothing at the joints, and the leak is invisible.
