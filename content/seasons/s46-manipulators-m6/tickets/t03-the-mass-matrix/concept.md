**The mass matrix, from kinetic energy**

**Push one joint, feel it in the other**

Let your forearm dangle loose and jerk your upper arm forward. The forearm swings, though no muscle in your elbow did anything. Turning one joint pushes on the next one.

So "how hard is joint 1 to accelerate" has no single answer. It depends on what joint 2 does at the same time. For two joints you need four numbers: how each joint's acceleration is felt at each motor. Put in a table, that is the **mass matrix** M(q):

```text
[ tau1 ]   [ M11  M12 ] [ qddot1 ]
[ tau2 ] = [ M21  M22 ] [ qddot2 ]          (at rest, without gravity)
```

**Every link has two kinds of motion**

There is a way to get all four numbers at once: write down the kinetic energy. A link's centre of mass moves with velocity v, and the link turns at speed w:

```text
K = sum over the links of   1/2 m |v|²  +  1/2 I w²
```

Both v and w come from the joint speeds by a Jacobian: v = Jv(q) qdot and w = Jw qdot. For the centre of mass you build Jv exactly as Module 3 did for the gripper, with lc2 where l2 was.

For the turning speed, measured from the floor: the upper arm turns at qd1, so Jw1 = [1, 0]. The forearm is carried by the upper arm and turns on top of that, at qd1 + qd2, so Jw2 = [1, 1].

**From energy to matrix**

Put v = Jv qdot into |v|² = vᵀ v and the joint speeds come out on both sides:

```text
|v|² = qdotᵀ (Jvᵀ Jv) qdot            w² = qdotᵀ (Jwᵀ Jw) qdot

K = 1/2 qdotᵀ M(q) qdot      with      M(q) = sum of   m Jvᵀ Jv  +  I Jwᵀ Jw
```

Multiplied out for our arm, with c2 = cos(q2):

```text
M11 = m1 lc1² + I1 + m2 (l1² + lc2² + 2 l1 lc2 c2) + I2
M12 = M21 = m2 (lc2² + l1 lc2 c2) + I2
M22 = m2 lc2² + I2
```

M11 is ticket 2's inertia with the elbow locked. M22 is the forearm about the elbow.

**The coupling, in numbers**

M for the stretched and the bent arm. Then the torques for "shoulder at 1 rad/s², elbow not accelerating":

```python
import math

def M(q2, m1=2.0, m2=1.5, l1=0.5, l2=0.4):
    lc1, lc2, c2 = l1 / 2, l2 / 2, math.cos(q2)
    I1, I2 = m1 * l1 ** 2 / 12, m2 * l2 ** 2 / 12
    m12 = m2 * (lc2 ** 2 + l1 * lc2 * c2) + I2
    m11 = m1 * lc1 ** 2 + I1 + m2 * (l1 ** 2 + lc2 ** 2 + 2 * l1 * lc2 * c2) + I2
    return [[m11, m12], [m12, m2 * lc2 ** 2 + I2]]

for q2 in (0.0, math.pi / 2, 2.6):
    A = M(q2)
    print(round(q2, 2), [[round(x, 3) for x in row] for row in A], "torques", round(A[0][0], 3), round(A[1][0], 3))
# Output:
# 0.0 [[0.922, 0.23], [0.23, 0.08]] torques 0.922 0.23
# 1.57 [[0.622, 0.08], [0.08, 0.08]] torques 0.622 0.08
# 2.6 [[0.365, -0.049], [-0.049, 0.08]] torques 0.365 -0.049
```

The elbow motor has to push although the elbow doesn't accelerate. Without that push the forearm would lag behind. Folded far back, at 2.6 rad, the sign of the coupling flips.

**Three facts that hold for every arm**

**Symmetric.** M12 = M21, always. Jᵀ J is symmetric, and so is any sum of such pieces. The shoulder feels the elbow exactly as much as the elbow feels the shoulder.

**Positive.** The kinetic energy of a moving arm is above 0, so qdotᵀ M qdot > 0 for every motion. One consequence: M can always be inverted, unlike a Jacobian. Ticket 8 needs that.

**Changes with the pose.** M depends on q2 here. A constant M is only an approximation, and as the arm folds the coupling term changes too.

**Compare with the motion itself**

To check a mass matrix an AI wrote, don't read the formula. Pick a pose and joint speeds, move the arm a tiny step, and measure how fast each centre of mass went. That gives the kinetic energy without any matrix. Use at least one case where only the shoulder turns and one where both do. The bug in this ticket passes when only the elbow moves.
