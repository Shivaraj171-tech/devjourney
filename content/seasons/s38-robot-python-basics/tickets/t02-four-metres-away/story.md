**From:** Rosa (Robotics Engineer)
**Ticket:** RPB-102: Every distance is 10 times too big

Grabby has a distance sensor on its gripper. I put a box 400 mm away, about the length of my forearm, and the log said **4.0 m**. That is further than the whole bench.

Every reading is off by the same amount, so Grabby thinks every box is out of reach and refuses to move.

The sensor reports whole **millimetres**. The arm code works in **metres**, and `mm_to_m` in `grabby/sensors.py` turns one into the other. Can you find out why the conversion is wrong?
