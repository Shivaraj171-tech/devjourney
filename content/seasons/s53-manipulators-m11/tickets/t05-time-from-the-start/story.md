**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1105: The controller says no

To move the arm you send it a `JointTrajectory`, a list of points, each with a time. `to_message()` in `real/message.py` builds it.
For a move with two points it works. With three or more the controller refuses, or the times jump back and forth.
I looked at one of the messages. Four points, and three of them are due at 1.0 seconds.
