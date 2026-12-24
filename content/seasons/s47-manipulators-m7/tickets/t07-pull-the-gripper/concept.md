**Task-space control: a spring on the gripper**

**A rubber band from hand to cup**

Tie a rubber band around your wrist, stretch it to a cup and relax your arm. Your hand moves to the cup. You didn't work out an angle for your shoulder or elbow. The band pulled at the hand and the joints followed.

For a robot we do the same without the band. The computer works out what the pull would be, and then makes the motors produce it.

**A force in newtons**

Two terms again, spring and damper, this time in metres:

```text
F = kp (p_goal - p) - kd v          v = J qdot
```

p comes from forward kinematics, v from the position part of the Jacobian. kp is in N/m: with 200 N/m, a gripper that is 10 cm away gets pulled with 20 N. You can feel what that means, which isn't true for "50 N m per radian".

**Which way the Jacobian goes**

Motors give torques, so F has to be turned into torques. Power decides how. What the joints put in must come out at the gripper:

```text
tauᵀ qdot = Fᵀ v = Fᵀ J qdot          for every qdot, so          tau = Jᵀ F
```

One line per joint, and each one says: this joint's torque is F times the lever arm that this joint has. Add g(q), and the arm's weight doesn't disturb the pull:

```text
tau = Jᵀ F + g(q)
```

There is no inverse in it. Near a singularity J⁻¹ explodes. Jᵀ doesn't. In a direction the arm can't move in, the torque just becomes zero.

**The power test on a two-link arm**

The flat two-link arm from Module 3 (0.5 m and 0.4 m), a pull F, and some joint speeds. The power at the gripper, against the power of both candidates:

```python
import math

def jacobian(q1, q2, l1=0.5, l2=0.4):
    s1, c1, s12, c12 = math.sin(q1), math.cos(q1), math.sin(q1 + q2), math.cos(q1 + q2)
    return [[-l1*s1 - l2*s12, -l2*s12], [l1*c1 + l2*c12, l2*c12]]

def times(A, x):
    return [sum(a * b for a, b in zip(row, x)) for row in A]

def dot(a, b):
    return round(sum(x * y for x, y in zip(a, b)), 3)

J = jacobian(0.4, 0.9)
Jt = [list(col) for col in zip(*J)]
F, qdot = [10.0, -5.0], [0.3, 0.8]
print("power at the gripper", dot(F, times(J, qdot)))
print("joints, with J transposed", dot(times(Jt, F), qdot))
print("joints, with J", dot(times(J, F), qdot))
# Output:
# power at the gripper -6.103
# joints, with J transposed -6.103
# joints, with J 2.95
```

J and Jᵀ have the same shape here, and the same numbers in other places. Python is happy with both.

**What the spring can't promise**

The gripper gets pulled straight, but it doesn't travel in a straight line. The arm's inertia is different in different directions, so it curves a little. If the path matters, plan a line and let the spring's far end move along it.

It can get stuck, too. When the arm is stretched out and the target is behind it, on the same line, F points along the arm. No joint can use that pull, so Jᵀ F is zero, and the arm stands still far from the goal. Also, nothing here looks at joint limits or at elbows bumping into shelves. With more joints than the task needs, the extra ones drift, and people add a soft spring in joint space for them.

**Count the watts**

Shapes tell you nothing when the Jacobian is square. Watts do. Take a pose with untidy angles and joint speeds, work out F · v and (tau - g) · qdot, and compare. An AI that mixes up J, Jᵀ and J⁻¹ fails this in one line, whatever the arm looks like. A simulation that "arrives" is weaker evidence: from many starts the wrong version gets there too, by a detour.
