**Module 11 on one page: to a real robot**

**Know the arm**

```text
robot file (URDF)   T_parent_child = origin(xyz, rpy) · turn(axis, q)
left out            xyz and rpy: zeros. axis: x
check               the hand from the file = the hand from the DH table
```

**Listen to it**

```text
JointState          look up by name, never by place in the list
age                 now - stamp. Too old, or from the future: don't steer by it
```

**Speak to it**

```text
before sending      angle in range, |Δq| / Δt below the limit
JointTrajectory     names, points, time_from_start (the sum of the gaps), end at rest
action              accepted, feedback, result. Wait for the result
slower              times / s, velocities · s, accelerations · s²
```

**What broke, ticket by ticket**

An order nobody had promised. A turn before the walk. A step taken for a speed. Gaps taken for times. A yes taken for a finish. A velocity from a faster move.

None of them raised an error. Each one was a wrong guess about what a number means.

**Before the first run**

1. The hand from the file and from your own code agree.
2. The move starts where the arm reports to be.
3. The limits hold, and the path is free.
4. Low speed, empty gripper, people out of reach, a hand on the red button.

**Next, on your own computer**

The robot arms road has a page for that. It leads to 34 labs with a physics simulator, and to the makers' own guides for ROS 2.
