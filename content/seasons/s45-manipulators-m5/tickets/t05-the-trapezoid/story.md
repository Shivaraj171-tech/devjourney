**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-505: Fast across the belt, broken one slot over

The polynomials are gentle, and gentle costs time. They touch a limit for an instant and waste the rest. For empty moves I want the fastest profile there is: full acceleration, cruise at top speed, full braking. Plot the speed and you get a trapezoid.
`traj/trapezoid.py` does the long swing across the belt perfectly, 1.4 rad in 0.95 seconds. Then the arm has to move one slot over, 0.2 rad, and it bangs. The set-point jumps by 5 degrees in a single tick.
The 3D view plays the swing and then the nudge. Look at the speed chart for the second one. A 0.2 rad move has no business reaching 2 rad/s.
