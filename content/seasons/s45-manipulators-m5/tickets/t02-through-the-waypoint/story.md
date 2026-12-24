**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-502: Over the tote wall without stopping

There's a tote wall between the pick and the belt, so the arm goes up and over: start, a waypoint above the wall, goal. If it stops at the waypoint we lose half a second per box. It should swing through at 1 rad/s on the base and keep going.
A cubic polynomial per joint and per leg does that. It has four coefficients, enough to fix where the joint is and how fast it's moving at both ends. `traj/cubic.py` works for moves that start and end at rest. With any other speed at either end, the arm arrives somewhere else, and at the waypoint the base's speed snaps from 0 to 1 rad/s.
In the 3D view the trail should pass smoothly through the waypoint. The chart shows the base joint: its speed should have no steps.
