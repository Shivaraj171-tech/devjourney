**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-605: Slowed the move down, still tripped the shoulder

Now put the pieces together: pose, speed, acceleration in, torque out. With that we can check a move against the motors before running it.
The half-second lift from the belt to the shelf needs a peak of 42 N m at the shoulder. The motor has 20. So `slow_down` in `dyn/inverse2.py` works out how much slower the same path has to run. It said 1.45 times. We ran it at that speed and the shoulder still asked for almost 28.
Its estimate treats all of the torque as if it came from moving. Some of it comes from being heavy, and that part doesn't care how long we take.
The dashed line in the chart is the motor's limit. The slowed move should come right up to it and no further.
