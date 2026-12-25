**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1401: Calm in the report, nervous on the arm

Force sensor on Arm 1. Nothing touches it, and it still jumps by 2 N.
`smooth()` in `near/smooth.py` averages nine readings. In yesterday's report the line is calm. On the running arm, the same function jumps almost half as much again.
Same readings. Same function. I printed both and laid them side by side. They don't match.
