**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-702: The arm hangs below its goal

PD on the upright arm now. I started it right on the goal, shoulder at 0.5 rad, and it sank and stayed at 0.32. Nothing is broken. That is what springs do when something heavy hangs on them.
What I want is the number beforehand, so I can say which gains are stiff enough. `ctrl/droop.py` should predict the pose the arm comes to rest in.
It says 0.66. That is above the goal, so in Byte's world the weight lifts the arm up.
The marker in the 3D view is your prediction. The chart shows the real shoulder angle, with a line where you say it will stop.
