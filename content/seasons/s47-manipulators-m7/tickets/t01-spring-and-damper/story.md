**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-701: The base swings past its mark

Module 6 told us what the arm does with a torque. Now somebody has to pick the torque, and pick a new one every few milliseconds.
I started with the easiest joint. The base turns about a vertical axis, so gravity stays out of it. I asked `ctrl/gains.py` for 10 rad/s and a damping ratio of 0.7, which should swing past the goal by about 5%.
It went past by 31%. I asked for 1.0, where nothing should overshoot at all, and still got 16%. It behaves as if I'd asked for half the damping.
The target in the 3D view is where the wrist should stop. The chart shows the base angle, with a line at the goal.
