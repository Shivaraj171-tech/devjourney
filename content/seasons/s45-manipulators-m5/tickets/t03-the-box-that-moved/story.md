**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-503: Clunk when the plan changes

The camera now updates the box position while the arm is already on its way. When a box slides, the controller drops the old plan and starts a new one from wherever the arm is, at whatever speed and acceleration it has at that moment. A cubic can't match the acceleration, so `traj/quintic.py` uses a fifth-degree polynomial. Six conditions, six coefficients, one 6 by 6 linear system.
Normal moves are perfect. Every time the plan changes mid-move there is a clunk you can hear from the packing table. The motor current jumps at the moment of the switch.
In the 3D view the arm heads for the old box, then swings over to the new one. The chart shows the base's acceleration across the change.
