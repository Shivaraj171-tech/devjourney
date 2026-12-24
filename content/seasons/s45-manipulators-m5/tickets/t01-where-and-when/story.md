**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-501: The arm that doesn't stop at the box

Module 4 gave Grabby the joint angles for every box. Getting there is a separate problem. Send the goal angles straight to the motors and every joint lunges at once, so a controller sends a stream of in-between angles, one per tick. That stream is a trajectory.
Byte wrote the first version in `traj/timing.py`. The 2 second test move looked fine until I kept the controller running. Half a second after the move should have been over, the arm was still going, straight past the box.
The speeds it reports are wrong too. The base turned 1.5 rad in 2 seconds and the log says 1.5 rad/s.
The 3D view keeps watching for half a second after the move ends. The arrow is the wrist's velocity, computed from the joint speeds YOUR code reports.
