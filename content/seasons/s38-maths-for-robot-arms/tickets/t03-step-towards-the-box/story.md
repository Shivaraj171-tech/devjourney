**From:** Rosa (Robotics Engineer)
**Ticket:** MTH-103: The gripper heads for the wrong spot

Rosa. `step_towards()` in `basics/vectors.py` moves the gripper part of the way to a box. Share 0 means stay, share 1 means arrive.
The gripper was at (0.4, 0.2) and the box at (0.6, 0.6). A full step should end on the box. It ended at (1.0, 0.8), off the table.
When the gripper starts from (0, 0) it works, which is how it got through the demo.
