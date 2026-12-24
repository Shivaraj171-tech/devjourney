**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-805: Wedges shoot out of the gripper

New customer, wedges of cheese in plastic. One side stands straight, the other leans in by 35 degrees. The gripper closes, and the wedge pops out downwards like a wet bar of soap.
`grasp/antipodal.py` picks the two contact points. It has 17 candidates on each side and chooses the pair with the best angles. What it chose is dead level: perfect for finger 1 on the straight side, and hopeless for finger 2.
Swap the names of the two fingers, and it suddenly gives another answer for the same grasp. That can't be right either.
The chart shows how far the squeeze leans at the worse finger, for lines with different tilt. The dashed line is what friction allows.
