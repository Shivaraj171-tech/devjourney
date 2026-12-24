**From:** Rosa (Robotics Engineer)
**Ticket:** MTH-106: The joint is twice as fast as it is

Rosa. `speed_at()` in `basics/slope.py` works out a joint's speed from its position log. It looks one reading back and one reading ahead.
The shoulder turned at a steady 1 rad/s for the test. The speedometer said 2.
Byte says the difference is right, and I agree. Look at what it gets divided by.
