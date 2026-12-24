**A robot talks in messages**

Many robots run **ROS**, a set of programs that send each other small messages. The arm's driver sends one called `JointState` over and over:

```text
stamp      when it was measured
name       ["elbow_joint", "shoulder_lift_joint", ...]
position   [1.57, -1.20, ...]        radians, in the order of name
```

**The names carry the order**

The numbers follow the names in the same message, and nothing else. Some drivers go from base to hand. Others sort by the alphabet, so the elbow comes first. A gripper can add a joint of its own.

**Look up by name**

```python
name = ["elbow_joint", "shoulder_lift_joint", "shoulder_pan_joint"]
position = [1.57, -1.2, 0.3]
angle = dict(zip(name, position))
print([angle[j] for j in ("shoulder_pan_joint", "shoulder_lift_joint", "elbow_joint")])
# [0.3, -1.2, 1.57]
```

**Why it hides**

In a simulator the order may happen to fit. Then the same code meets a real driver, and all the numbers are fine and in the wrong place. No error appears.
