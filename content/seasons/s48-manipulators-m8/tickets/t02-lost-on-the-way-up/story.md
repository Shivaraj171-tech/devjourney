**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-802: Boxes stay behind when the arm is in a hurry

Two fingers now, one on each side of a half-kilo box. `grasp/squeeze.py` works out how hard to press so that friction carries it.
Slow lifts are fine. Then somebody asked for half a metre in 0.6 seconds, and the gripper came up empty. The box was still at the bottom, looking unimpressed.
We press with 6.1 N per finger, plus a few percent of reserve. That is right for a box that hangs still.
Please don't just double everything. The next product is a carton of eggs. The chart shows the height of the gripper and of the box.
