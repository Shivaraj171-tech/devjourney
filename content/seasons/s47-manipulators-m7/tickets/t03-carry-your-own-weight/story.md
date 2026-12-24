**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-703: It should float, and it drops

We already know what the arm weighs in any pose. That was the first ticket of Module 6. So why should the springs carry it? `ctrl/gravity_comp.py` adds the holding torque, and the springs only do the moving.
It nearly works. Moves end 0.15 rad off at the shoulder, and it depends on where the move began.
What bothers me more is float mode. With kp = 0 I should be able to push the arm anywhere by hand and let go. I left it stretched out level and it swung 1.7 rad within a second.
Please get both right. The chart shows the shoulder's error, which has to end on the line.
