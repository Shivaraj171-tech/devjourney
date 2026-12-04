**From:** Rosa (Robotics Engineer)

Grabby's wrist reports its orientation as three Euler angles, and the motor driver reports how fast each angle is changing. The safety monitor needs the actual spin of the gripper, ω, to check it isn't swinging a box too fast. Adding the three rates together gives the wrong number, and that's exactly the trap this exam question sets.
