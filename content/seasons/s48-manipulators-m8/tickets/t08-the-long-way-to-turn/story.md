**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-808: Wrist winds up its cable

Back to the real arm. The camera reports a cube and its yaw, and `grasp/approach.py` turns that into a gripper pose: straight down, fingers along the sides.
Every grasp fits. But for some cubes the wrist makes a huge turn first. With the wrist at 90 degrees and a cube at 170, it turns by 80, though 10 the other way would do. A cube at 250 gets 160. At 360 it's 270, with the cable wrapped around the forearm.
A cube looks the same after every quarter turn. So there is always a side within 45 degrees, whichever way the cube lies.
The chart shows the wrist's turn for every yaw of the cube, with a line at 45.
