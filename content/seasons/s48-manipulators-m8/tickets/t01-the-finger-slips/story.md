**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-801: Planner lifts cartons by touching their tops

For seven modules the box was glued to the gripper. This is the module where we find out what holds it.
It starts with one finger on one surface. `grasp/cone.py` has to say which forces that finger can give without slipping. Last night the planner sent the arm to lift a carton by pressing one fingertip on its lid and pulling up. The rule had said yes.
It is wrong sideways as well. On the bench, a finger that pushes down with 10 N drags the carton with up to 6 N, in any direction. Our rule allows 6 N forwards and 8.5 N diagonally. The carton doesn't know which way our x axis points.
In the 3D view the arrow is the largest sideways force your rule accepts, going round all directions. The ring is what the bench measured.
