**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1408: Stop, go, stop, go

The arm stops when somebody is closer than 1.20 m, and goes on when they are further away. Sam stood at the edge of the table for ten seconds, reading. Didn't move.
The arm started and stopped more than thirty times. It sounded like a sewing machine. The belt on joint 2 is a consumable, but not that kind.
The rule is `moving()` in `near/pace.py`. The scanner is good to about 2 cm. That isn't the problem, or is it?
