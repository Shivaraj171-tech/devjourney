**From a box to a gripper pose**

**Picking up a dice**

Pick a dice off the table. You don't look for "the front" first and turn your hand around to it. Any two opposite sides will do, and your hand takes the pair that's closest to how it is held already.

That is two steps in one. First, which hand poses fit the object? Then, which of them is cheapest from here?

**Straight down, turned by a yaw**

The gripper's z axis points out of the hand. For a grasp from above it has to point along -z of the world. Start with a half turn about x, which flips y and z. Then turn about the world's vertical by the yaw:

```text
R = Rz(yaw) · Rx(180°)
```

Rz stands on the left, because it turns about the fixed vertical axis. The fingers of our gripper close along its y axis, so for a yaw of 0 they close along the world's y.

Together with the position p this gives a 4x4 pose, and Module 4 finds the joint angles for it.

**The object's symmetry**

A cube with the yaw b looks the same at b + 90°, b + 180° and b + 270°. All of them are good grasps. In general: for each symmetry of the object there is another grasp, for free. A square box from above has four, a longish one has two, and a bottle from above has infinitely many.

Two warnings. The gripper has a symmetry of its own, but it may have a camera or a cable on one side. And a printed label can make two sides different that look the same to the code.

**Which turn is the shortest?**

The turn from the wrist's yaw w to a candidate c isn't c - w. It is c - w **up to full turns**. 440° - 90° = 350° sounds like a lot, and it is the same as -10°. So bring each difference into the range from -180° to 180° first, and then compare their sizes.

With four sides, 90° apart, one of the wrapped turns is never more than 45°. If your code gives more than that, it isn't wrapping.

**Five cubes, two ways to choose**

The wrist at 90°. The turn chosen by plain differences, and by wrapped ones:

```python
def wrap(d):
    return (d + 180) % 360 - 180

wrist = 90
for box in (100, 135, 170, 250, 360):
    candidates = [box + 90 * k for k in range(4)]
    plain = min((c - wrist for c in candidates), key=abs)
    wrapped = min((wrap(c - wrist) for c in candidates), key=abs)
    print("cube at", box, "| plain", plain, "| wrapped", wrapped)
# Output:
# cube at 100 | plain 10 | wrapped 10
# cube at 135 | plain 45 | wrapped 45
# cube at 170 | plain 80 | wrapped -10
# cube at 250 | plain 160 | wrapped -20
# cube at 360 | plain 270 | wrapped 0
```

Up to 135° both agree, since the best candidate is then less than half a turn away. That's why the bug passes a quick test with a cube that lies nearly straight.

**Count the turns, too**

The shortest turn each time is a good habit, and it isn't the whole story. After a hundred cubes the wrist may have crept round by a full turn, always the short way. Real wrist joints have limits, ±360° on this arm, and the cable has its own opinion.

So `grasp_yaw` returns an angle near the wrist's current one, even if that lies beyond 180°. It doesn't lose count. The planner can then check the joint's limits and take the second-best side when the best one would run into them.

When an AI writes code with angles, test it at the seams: just below and above 180°, at 360°, and with a start that has already gone round once.
