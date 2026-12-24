**Straight lines in space: interpolate the pose, then solve IK**

**Two kinds of straight**

Hold your arm out and swing it from left to right using only the shoulder. The joint did the simplest thing there is, and your hand drew an arc. To move your hand along the edge of a table, shoulder and elbow have to cooperate in a much less simple way.

A robot has the same two options. **Joint space**: interpolate the angles. It is cheap, it needs no IK on the way, and the gripper follows some curve. **Task space**: interpolate the gripper's pose, and work out the angles afterwards. The gripper goes straight, and the joints do whatever that takes. Robot languages offer both. On Universal Robots arms the commands are called movej and movel.

**Position is the easy half**

A straight line from p0 to p1, driven by the same s(t) as always:

```text
p(s) = p0 + s (p1 - p0)
```

With a quintic s(t) the gripper starts gently, runs along the line and stops gently. Three numbers, blended one by one. That works because positions are vectors, and halfway between two vectors is a sensible place.

**Orientation is one turn, done in part**

Orientations are not vectors. Average two rotation matrices entry by entry and the columns get shorter than 1: the result squashes the gripper. (A real arm can't do that. The solver gets an impossible target and picks some orientation nearby.)

What takes R0 to R1 is a single turn about one axis, which Module 1 can find:

```text
R0ᵀ R1 = rot(axis, θ)            the whole turn, seen from the starting frame
R(s) = R0 rot(axis, s θ)         the first fraction s of it
```

At s = 0 that is R0. At s = 1 it is R0 R0ᵀ R1 = R1. In between it is always a rotation, and the angle grows in proportion to s. Slerp on quaternions gives the same path.

**Halfway through a 120° turn**

From no turn to 120° about z. Compare the entry-by-entry average with half of the turn, looking at the length of the first column and the angle it points at:

```python
import math

def rot_z(a):
    return [[math.cos(a), -math.sin(a)], [math.sin(a), math.cos(a)]]

R0, R1 = rot_z(0), rot_z(math.radians(120))
for s in (0.25, 0.5):
    mixed = [[(1 - s) * a + s * b for a, b in zip(r0, r1)] for r0, r1 in zip(R0, R1)]
    turned = rot_z(s * math.radians(120))
    for name, R in (("mixed", mixed), ("turned", turned)):
        print(s, name, round(math.hypot(R[0][0], R[1][0]), 3), round(math.degrees(math.atan2(R[1][0], R[0][0])), 1))
# Output:
# 0.25 mixed 0.661 19.1
# 0.25 turned 1.0 30.0
# 0.5 mixed 0.5 60.0
# 0.5 turned 1.0 60.0
```

The mix has a column of length 0.5 at the middle, and after a quarter of the way it has turned 19° where it should have turned 30°. Both arrive at 120°, so a test of the end points sees nothing.

**IK at every sample, from the last one**

Now solve IK for each pose along the line. Start every solve from the previous sample's answer. The next pose is close by, so Newton needs only a few steps, and it stays on the same branch: elbow up remains elbow up.

Take enough samples. Between them the controller interpolates joint angles, so the gripper drifts slightly off the line and comes back. Halving the spacing cuts that drift by about four.

**Look in the middle**

Interpolation bugs hide between the end points. When an AI gives you a pose interpolator, test s = 0.25 and not only 0 and 1. Check that RᵀR is the identity, and that a quarter of the way along, a quarter of the turn is done. Entry-by-entry mixing fails both. Normalised mixing, a popular shortcut, passes the first and fails the second.
