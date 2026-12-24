**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-508: The wrist is calm, the base is not

A straight line can be perfectly smooth for the gripper and impossible for the joints. This one passes 8 cm in front of the base axis. The wrist glides through at walking pace, and the base has to turn 154 degrees to keep up, most of it in a fraction of a second.
`traj/pace.py` is supposed to catch that: measure the joint speeds and accelerations along the move, then stretch the time until everything fits. It reports the base at 67% of its speed limit and slows the 2 second move to 4.7 seconds. The base drive tripped anyway.
The chart shows the base's speed as a share of its limit, for the planned 2 seconds and after YOUR slowdown. The second curve should just touch 1.
