**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1006: The camera moved to the wrist

We screwed the camera onto the hand. Now it goes where the arm goes and can look from close up.
It sits 8 cm in front of the fingers. `to_base()` in `see/handeye.py` takes a point the camera sees and says where that is for the arm.
With the wrist straight it's perfect. Turn the wrist by 90° and the gripper lands 11 cm beside the box.
